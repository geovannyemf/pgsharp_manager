import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { Raid } from '../models/state.model';

const RAID_LEVELS = [
  { val: 1, label: 'T1' }, { val: 3, label: 'T3' }, { val: 5, label: 'T5' },
  { val: 6, label: 'Mega' }, { val: 51, label: 'T1+' }, { val: 52, label: 'T2+' },
  { val: 53, label: 'T3+' }, { val: 55, label: 'T5+' }, { val: 56, label: 'Mega+' },
];

const T5_VALS = new Set([5, 55]);
const MEGA_VALS = new Set([6, 56]);
const T3_VALS = new Set([3, 53]);
const T1_VALS = new Set([1, 51]);

function raidDotClass(levels: number[]): string {
  if (!levels?.length) return 'mix';
  if (levels.some(l => MEGA_VALS.has(l))) return 'mega';
  if (levels.some(l => T5_VALS.has(l))) return 't5';
  if (levels.every(l => T3_VALS.has(l))) return 't3';
  if (levels.every(l => T1_VALS.has(l))) return 't1';
  return 'mix';
}

function raidDotLabel(levels: number[], raidLevels: { val: number; label: string }[]): string {
  if (!levels?.length) return 'MIX';
  if (levels.length === 1) return raidLevels.find(l => l.val === levels[0])?.label ?? '?';
  const cls = raidDotClass(levels);
  if (cls === 'mega') return 'MEGA';
  if (cls === 't5') return 'T5';
  if (cls === 't3') return 'T3';
  if (cls === 't1') return 'T1';
  return 'MIX';
}

@Component({
  selector: 'app-raids',
  imports: [FormsModule, ModalComponent],
  styles: [`
    .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:4px 12px; border-radius:6px; border:1px solid var(--border2); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .12s; white-space:nowrap; }
    .tb-action-btn:hover { border-color:var(--border2); color:var(--text); background:var(--surface3); }
    .tb-action-btn svg { width:10px; height:10px; opacity:.6; flex-shrink:0; }
    .tb-action-btn:hover svg { opacity:1; }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">Feeds de Raids</div>
      <div class="page-sub">Filtros de raids por nivel.</div>
    </div>

    @if (!isMobile()) {
      <!-- STAT ROW desktop -->
      <div class="stat-row">
        <div class="stat"><div class="stat-val">{{ state.raids().length }}</div><div class="stat-lbl">Raids</div></div>
        <div class="stat"><div class="stat-val">{{ countBoost() }}</div><div class="stat-lbl">Con boost</div></div>
        <div class="stat"><div class="stat-val">{{ countEx() }}</div><div class="stat-lbl">Ex Gym</div></div>
      </div>

      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar raid...">
          </div>
          <button class="btn btn-accent" (click)="openModal()">+ Nuevo raid</button>
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Import
          </button>
          <button class="tb-action-btn" [disabled]="state.raids().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Export
          </button>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="empty-icon">&#9876;</div><div>Sin raids configurados</div></div>
        } @else {
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Nombre</th><th>Niveles</th><th>Boost</th><th>Ex Gym</th><th>Distancia</th><th></th></tr></thead>
            <tbody>
              @for (r of filtered(); track r._i) {
                <tr>
                  <td><strong>{{ r.name }}</strong></td>
                  <td>
                    @for (l of r.levels; track l) {
                      <span class="tag tag-blue" style="margin:1px">{{ labelFor(l) }}</span>
                    }
                  </td>
                  <td>@if (r.boost) {<span class="tag tag-green">Si</span>} @else {<span class="tag tag-gray">No</span>}</td>
                  <td>@if (r.ex) {<span class="tag tag-orange">Si</span>} @else {<span class="tag tag-gray">No</span>}</td>
                  <td>{{ r.distance || 'Libre' }}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-sm" (click)="openModal(r._i)">&#9998;</button>
                      <button class="btn btn-sm btn-danger" (click)="deleteRaid(r._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      </div>
    } @else {
      <!-- MOBILE -->
      <div class="m-stat-row">
        <div class="m-stat"><div class="m-stat-val">{{ state.raids().length }}</div><div class="m-stat-lbl">Raids</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countBoost() }}</div><div class="m-stat-lbl">Con boost</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countEx() }}</div><div class="m-stat-lbl">Ex Gym</div></div>
      </div>
      <div class="search-wrap">
        <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
        <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar raid...">
      </div>
      <div class="m-action-bar" style="margin-top:8px">
        <button class="btn btn-accent" (click)="openModal()">+ Nuevo raid</button>
        <button class="tb-action-btn" (click)="openPaste()">
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
          Import
        </button>
        <button class="tb-action-btn" [disabled]="state.raids().length === 0" (click)="doExport()">
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
          Export
        </button>
      </div>
      @if (filtered().length === 0) {
        <div class="empty"><div class="empty-icon">&#9876;</div><div>Sin raids configurados</div></div>
      } @else {
        <div class="raids-list">
          @for (r of filtered(); track r._i) {
            <div class="raid-item">
              <div class="raid-lvl-dot" [class]="dotClass(r.levels)">{{ dotLabel(r.levels) }}</div>
              <div class="raid-info">
                <div class="raid-name">{{ r.name }}</div>
                <div class="raid-meta">
                  @for (l of r.levels; track l) {
                    <span class="tag tag-blue">{{ labelFor(l) }}</span>
                  }
                  @if (r.boost) {<span class="tag tag-green">Boost</span>} @else {<span class="tag tag-gray">No boost</span>}
                  @if (r.ex) {<span class="tag tag-orange">Ex Gym</span>}
                  <span class="tag tag-gray">{{ r.distance ? r.distance + ' km' : 'Libre' }}</span>
                </div>
              </div>
              <div class="raid-actions">
                <button class="btn btn-sm" (click)="openModal(r._i)">&#9998;</button>
                <button class="btn btn-sm btn-danger" (click)="deleteRaid(r._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
              </div>
            </div>
          }
        </div>
      }
    }

    <app-modal [open]="modalOpen()" title="Filtro de Raid" (closed)="modalOpen.set(false)">
      <div class="form-row form-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="form.name" placeholder="Tier 5 Legendarios"></div>
        <div><label>Distancia (km, 0 = ilimitada)</label><input type="number" [(ngModel)]="form.distance" min="0"></div>
      </div>
      <div>
        <label style="margin-bottom:8px">Niveles de raid</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          @for (lvl of raidLevels; track lvl.val) {
            <button class="btn btn-sm" [class.btn-accent]="isLevelSelected(lvl.val)" (click)="toggleLevel(lvl.val)">
              {{ lvl.label }}
            </button>
          }
        </div>
      </div>
      <div class="form-row form-2" style="margin-top:12px">
        <div>
          <label>Boost</label>
          <select [(ngModel)]="form.boost">
            <option [value]="0">No importa</option><option [value]="1">Solo potenciados</option>
          </select>
        </div>
        <div>
          <label>Ex Gym</label>
          <select [(ngModel)]="form.ex">
            <option [value]="0">No importa</option><option [value]="1">Solo Ex Gym</option>
          </select>
        </div>
      </div>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="saveRaid()">Guardar</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <app-modal [open]="pasteOpen()" title="Pegar raids JSON" (closed)="pasteOpen.set(false)">
      <label>Pega tu JSON aqui (array)</label>
      <textarea [(ngModel)]="pasteText" rows="10" placeholder="[...]" style="font-family:var(--mono);font-size:12px;margin-top:6px"></textarea>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="doPaste(false)">Reemplazar</button>
        <button class="btn" (click)="doPaste(true)">Agregar a existentes</button>
        <button class="btn" (click)="pasteOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>
  `,
})
export class RaidsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  readonly raidLevels = RAID_LEVELS;
  searchQ = signal('');
  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  selectedLevels: number[] = [];
  form = { name: '', distance: 0, boost: 0, ex: 0 };

  readonly filtered = computed(() => {
    const q = this.searchQ().toLowerCase();
    return this.state.raids()
      .map((r, i) => ({ ...r, _i: i }))
      .filter(r => !q || r.name.toLowerCase().includes(q));
  });

  countBoost() { return this.state.raids().filter(r => r.boost).length; }
  countEx() { return this.state.raids().filter(r => r.ex).length; }
  dotClass(levels: number[]) { return raidDotClass(levels); }
  dotLabel(levels: number[]) { return raidDotLabel(levels, RAID_LEVELS); }
  labelFor(val: number) { return RAID_LEVELS.find(l => l.val === val)?.label ?? String(val); }

  isLevelSelected(val: number) { return this.selectedLevels.includes(val); }
  toggleLevel(val: number) {
    const idx = this.selectedLevels.indexOf(val);
    if (idx >= 0) this.selectedLevels.splice(idx, 1);
    else this.selectedLevels.push(val);
  }

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const r = this.state.raids()[idx];
      this.form = { name: r.name, distance: r.distance, boost: r.boost, ex: r.ex };
      this.selectedLevels = [...(r.levels || [])];
    } else {
      this.form = { name: '', distance: 0, boost: 0, ex: 0 };
      this.selectedLevels = [];
    }
    this.modalOpen.set(true);
  }

  saveRaid() {
    if (!this.form.name) { this.notif.show('Pon un nombre', false); return; }
    const raid: Raid = {
      name: this.form.name, levels: [...this.selectedLevels],
      boost: +this.form.boost, ex: +this.form.ex, team: 0,
      distance: +this.form.distance || 0, priority: 0, sortValue: 0, sortDirection: 1,
    };
    const idx = this.editIdx();
    if (idx < 0) this.state.addRaid(raid);
    else this.state.updateRaid(idx, raid);
    this.modalOpen.set(false);
    this.notif.show('Raid guardado');
  }

  deleteRaid(i: number) {
    if (!confirm('Eliminar raid?')) return;
    this.state.deleteRaid(i);
    this.notif.show('Raid eliminado');
  }

  doExport() {
    const data = this.state.raids();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'raids.json';
    a.click();
    this.notif.show(data.length + ' raids exportados');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.state.setRaids(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

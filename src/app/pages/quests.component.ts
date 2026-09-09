import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { Quest } from '../models/state.model';

@Component({
  selector: 'app-quests',
  imports: [FormsModule, ModalComponent],
  styles: [`
    .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:4px 12px; border-radius:6px; border:1px solid var(--border2); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .12s; white-space:nowrap; }
    .tb-action-btn:hover { border-color:var(--border2); color:var(--text); background:var(--surface3); }
    .tb-action-btn svg { width:10px; height:10px; opacity:.6; flex-shrink:0; }
    .tb-action-btn:hover svg { opacity:1; }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">Misiones (Quests)</div>
      <div class="page-sub">Recompensas de misiones de PokeStop. r_i = ID del Pokemon recompensa.</div>
    </div>

    @if (!isMobile()) {
      <!-- STAT ROW desktop -->
      <div class="stat-row">
        <div class="stat"><div class="stat-val">{{ state.quests().length }}</div><div class="stat-lbl">Misiones</div></div>
        <div class="stat"><div class="stat-val">{{ countWithDist() }}</div><div class="stat-lbl">Con distancia</div></div>
        <div class="stat"><div class="stat-val">{{ countHighPrio() }}</div><div class="stat-lbl">Alta prioridad</div></div>
      </div>

      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar mision...">
          </div>
          <button class="btn btn-accent" (click)="openModal()">+ Nueva mision</button>
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Import
          </button>
          <button class="tb-action-btn" [disabled]="state.quests().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Export
          </button>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="empty-icon">&#128203;</div><div>Sin misiones configuradas</div></div>
        } @else {
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Nombre</th><th>Pokemon ID</th><th>Distancia (km)</th><th>Prioridad</th><th></th></tr></thead>
            <tbody>
              @for (q of filtered(); track q._i) {
                <tr>
                  <td><strong>{{ q.name }}</strong></td>
                  <td><span class="tag tag-blue">#{{ q.r_i }}</span></td>
                  <td>{{ q.distance || 'Libre' }}</td>
                  <td>{{ q.priority || 0 }}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-sm" (click)="openModal(q._i)">&#9998;</button>
                      <button class="btn btn-sm btn-danger" (click)="deleteQuest(q._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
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
        <div class="m-stat"><div class="m-stat-val">{{ state.quests().length }}</div><div class="m-stat-lbl">Misiones</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countWithDist() }}</div><div class="m-stat-lbl">Con dist</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countHighPrio() }}</div><div class="m-stat-lbl">Alta prio</div></div>
      </div>
      <div class="search-wrap" style="margin-top:8px">
        <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
        <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar mision...">
      </div>
      <div class="m-action-bar" style="margin-top:8px">
        <button class="btn btn-accent" (click)="openModal()">+ Nueva mision</button>
        <button class="tb-action-btn" (click)="openPaste()">
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
          Import
        </button>
        <button class="tb-action-btn" [disabled]="state.quests().length === 0" (click)="doExport()">
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
          Export
        </button>
      </div>
      @if (filtered().length === 0) {
        <div class="empty"><div class="empty-icon">&#128203;</div><div>Sin misiones configuradas</div></div>
      } @else {
        <div class="quests-list">
          @for (q of filtered(); track q._i) {
            <div class="quest-item">
              <div class="quest-pkmn-badge">#{{ q.r_i }}</div>
              <div class="quest-info">
                <div class="quest-name">{{ q.name }}</div>
                <div class="quest-meta">
                  <span class="tag tag-gray">{{ q.distance ? q.distance + ' km' : 'Libre' }}</span>
                  <span class="quest-meta-lbl">Prio {{ q.priority || 0 }}</span>
                </div>
              </div>
              <div class="quest-actions">
                <button class="btn btn-sm" (click)="openModal(q._i)">&#9998;</button>
                <button class="btn btn-sm btn-danger" (click)="deleteQuest(q._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
              </div>
            </div>
          }
        </div>
      }
    }

    <app-modal [open]="modalOpen()" title="Filtro de Mision" (closed)="modalOpen.set(false)">
      <div class="form-row form-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="form.name" placeholder="Dratini 10 km"></div>
        <div><label>Pokemon ID (recompensa)</label><input type="number" [(ngModel)]="form.r_i" min="1" placeholder="147"></div>
      </div>
      <div class="form-row form-2">
        <div><label>Distancia (km)</label><input type="number" [(ngModel)]="form.distance" min="0"></div>
        <div><label>Prioridad</label><input type="number" [(ngModel)]="form.priority" min="0"></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="saveQuest()">Guardar</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <app-modal [open]="pasteOpen()" title="Pegar misiones JSON" (closed)="pasteOpen.set(false)">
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
export class QuestsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  searchQ = signal('');
  form = { name: '', r_i: 0, distance: 10, priority: 0 };

  readonly filtered = computed(() => {
    const q = this.searchQ().toLowerCase();
    return this.state.quests()
      .map((item, i) => ({ ...item, _i: i }))
      .filter(item => !q || item.name.toLowerCase().includes(q));
  });

  countWithDist() { return this.state.quests().filter(q => q.distance > 0).length; }
  countHighPrio() { return this.state.quests().filter(q => (q.priority || 0) >= 1).length; }

  doExport() {
    const json = JSON.stringify(this.state.quests(), null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = 'quests.json';
    a.click();
  }

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const q = this.state.quests()[idx];
      this.form = { name: q.name, r_i: q.r_i, distance: q.distance, priority: q.priority };
    } else {
      this.form = { name: '', r_i: 0, distance: 10, priority: 0 };
    }
    this.modalOpen.set(true);
  }

  saveQuest() {
    if (!this.form.name || !this.form.r_i) { this.notif.show('Completa nombre y Pokemon ID', false); return; }
    const quest: Quest = {
      r_type: 12, r_i: +this.form.r_i, r_i2: 10, name: this.form.name,
      distance: +this.form.distance || 0, priority: +this.form.priority || 0,
    };
    const idx = this.editIdx();
    if (idx < 0) this.state.addQuest(quest);
    else this.state.updateQuest(idx, quest);
    this.modalOpen.set(false);
    this.notif.show('Mision guardada');
  }

  deleteQuest(i: number) {
    if (!confirm('Eliminar mision?')) return;
    this.state.deleteQuest(i);
    this.notif.show('Mision eliminada');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.state.setQuests(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

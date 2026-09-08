import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { Fav } from '../models/state.model';

function favRegionClass(tz: string): string {
  if (!tz) return '';
  if (tz.startsWith('Asia/')) return 'reg-as';
  if (tz.startsWith('Australia/') || tz.startsWith('Pacific/')) return 'reg-oc';
  if (tz.startsWith('Europe/')) return 'reg-eu';
  const la = ['America/Sao_Paulo','America/Argentina','America/Santiago','America/Bogota','America/Lima'];
  if (la.some(p => tz.startsWith(p))) return 'reg-la';
  if (tz.startsWith('America/')) return 'reg-na';
  return '';
}

const TIMEZONES = [
  'America/Mexico_City','America/New_York','America/Los_Angeles','America/Chicago',
  'America/Sao_Paulo','America/Argentina/Buenos_Aires','America/Santiago','America/Bogota',
  'America/Lima','America/Anchorage','Pacific/Honolulu','Europe/London','Europe/Madrid',
  'Europe/Paris','Europe/Berlin','Europe/Rome','Europe/Moscow','Asia/Tokyo','Asia/Shanghai',
  'Asia/Seoul','Asia/Singapore','Asia/Bangkok','Asia/Dubai','Asia/Kolkata',
  'Australia/Sydney','Pacific/Auckland','Africa/Cairo',
];

@Component({
  selector: 'app-favs',
  imports: [FormsModule, ModalComponent],
  styles: [`
    .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:4px 12px; border-radius:6px; border:1px solid var(--border2); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .12s; white-space:nowrap; }
    .tb-action-btn:hover { border-color:var(--border2); color:var(--text); background:var(--surface3); }
    .tb-action-btn svg { width:10px; height:10px; opacity:.6; flex-shrink:0; }
    .tb-action-btn:hover svg { opacity:1; }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">Puntos Favoritos</div>
      <div class="page-sub">Tus ubicaciones guardadas en PGSharp.</div>
    </div>

    @if (!isMobile()) {
      <div class="stat-row">
        <div class="stat"><div class="stat-val">{{ state.favs().length }}</div><div class="stat-lbl">Total puntos</div></div>
        <div class="stat"><div class="stat-val">{{ state.favZones() }}</div><div class="stat-lbl">Zonas horarias</div></div>
        <div class="stat"><div class="stat-val">{{ state.favRegions() }}</div><div class="stat-lbl">Regiones</div></div>
      </div>

      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar ciudad...">
          </div>
          <button class="btn btn-accent" (click)="openModal()">+ Agregar punto</button>
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Import
          </button>
          <button class="tb-action-btn" [disabled]="state.favs().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Export
          </button>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="empty-icon">&#128205;</div><div>No hay puntos. Agrega uno o carga un .dat</div></div>
        } @else {
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>#</th><th>Nombre</th><th>Latitud</th><th>Longitud</th><th>Zona horaria</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (fav of filtered(); track fav._i) {
                <tr>
                  <td style="color:var(--muted);font-family:var(--mono);font-size:11px">{{ fav._i + 1 }}</td>
                  <td><strong>{{ fav.name }}</strong></td>
                  <td style="font-family:var(--mono);font-size:12px;color:var(--accent2)">{{ fav.lat }}</td>
                  <td style="font-family:var(--mono);font-size:12px;color:var(--accent2)">{{ fav.lng }}</td>
                  <td><span class="tag tag-gray">{{ fav.tz }}</span></td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-sm" (click)="openModal(fav._i)">&#9998;</button>
                      <button class="btn btn-sm btn-danger" (click)="deleteFav(fav._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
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
        <div class="m-stat"><div class="m-stat-val">{{ state.favs().length }}</div><div class="m-stat-lbl">Total</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ state.favZones() }}</div><div class="m-stat-lbl">Zonas</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ state.favRegions() }}</div><div class="m-stat-lbl">Regiones</div></div>
      </div>
      <div class="search-wrap">
        <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
        <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar ciudad...">
      </div>
      <div class="m-action-bar" style="margin-top:8px">
        <button class="btn btn-accent" (click)="openModal()">+ Agregar punto</button>
        <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Import
          </button>
          <button class="tb-action-btn" [disabled]="state.favs().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Export
          </button>
      </div>
      @if (filtered().length === 0) {
        <div class="empty"><div class="empty-icon">&#128205;</div><div>No hay puntos. Agrega uno o carga un .dat</div></div>
      } @else {
        <div class="fav-list">
          @for (fav of filtered(); track fav._i) {
            <div class="fav-card" [class]="regionClass(fav.tz)">
              <span class="fav-num">{{ fav._i + 1 }}</span>
              <div class="fav-info">
                <div class="fav-name">{{ fav.name }}</div>
                <div class="fav-coords">{{ fav.lat }}, {{ fav.lng }}</div>
                <div class="fav-tz"><span class="tag tag-gray">{{ fav.tz }}</span></div>
              </div>
              <div class="fav-actions">
                <button class="btn btn-sm" (click)="openModal(fav._i)">&#9998;</button>
                <button class="btn btn-sm btn-danger" (click)="deleteFav(fav._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
              </div>
            </div>
          }
        </div>
      }
    }

    <!-- Modal editar/crear -->
    <app-modal [open]="modalOpen()" [title]="editIdx() < 0 ? 'Nuevo punto favorito' : 'Editar punto'" (closed)="modalOpen.set(false)">
      <div class="form-row form-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="form.name" placeholder="ej: CDMX Chapultepec"></div>
        <div>
          <label>Zona horaria</label>
          <select [(ngModel)]="form.tz">
            @for (tz of tzList; track tz) { <option [value]="tz">{{ tz }}</option> }
          </select>
        </div>
      </div>
      <div class="form-row form-2">
        <div><label>Latitud</label><input type="number" [(ngModel)]="form.lat" step="any" placeholder="19.4269"></div>
        <div><label>Longitud</label><input type="number" [(ngModel)]="form.lng" step="any" placeholder="-99.1927"></div>
      </div>
      <div style="background:var(--bg);border-radius:8px;padding:10px;margin-bottom:12px;font-size:12px;color:var(--muted)">
        Coords desde Google Maps: clic derecho > "Que hay aqui?" > copiar lat,lng
      </div>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="saveFav()">Guardar</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <!-- Modal pegar -->
    <app-modal [open]="pasteOpen()" title="Pegar favoritos JSON" (closed)="pasteOpen.set(false)">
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
export class FavsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  readonly tzList = TIMEZONES;
  searchQ = signal('');

  regionClass(tz: string) { return favRegionClass(tz); }
  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  form = { name: '', lat: 0, lng: 0, tz: 'America/Mexico_City' };

  readonly filtered = computed(() => {
    const q = this.searchQ().toLowerCase();
    return this.state.favs()
      .map((f, i) => ({ ...f, _i: i }))
      .filter(f => f.name.toLowerCase().includes(q));
  });

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const f = this.state.favs()[idx];
      this.form = { name: f.name, lat: f.lat, lng: f.lng, tz: f.tz };
    } else {
      this.form = { name: '', lat: 0, lng: 0, tz: 'America/Mexico_City' };
    }
    this.modalOpen.set(true);
  }

  saveFav() {
    if (!this.form.name || isNaN(this.form.lat) || isNaN(this.form.lng)) {
      this.notif.show('Completa todos los campos', false); return;
    }
    const fav: Fav = { name: this.form.name, lat: +this.form.lat, lng: +this.form.lng, tz: this.form.tz };
    const idx = this.editIdx();
    if (idx < 0) this.state.addFav(fav);
    else this.state.updateFav(idx, fav);
    this.modalOpen.set(false);
    this.notif.show(idx < 0 ? 'Punto agregado' : 'Punto actualizado');
  }

  deleteFav(i: number) {
    if (!confirm('Eliminar ' + this.state.favs()[i].name + '?')) return;
    this.state.deleteFav(i);
    this.notif.show('Punto eliminado');
  }

  doExport() {
    const data = this.state.favs();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'favoritos.json';
    a.click();
    this.notif.show(data.length + ' puntos exportados');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array [ ... ]', false); return; }
    this.state.setFavs(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

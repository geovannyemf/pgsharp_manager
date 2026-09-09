import { Component, inject, signal, computed, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { PokemonPickerComponent } from '../shared/pokemon-picker.component';
import { Feed } from '../models/state.model';


@Component({
  selector: 'app-feeds',
  imports: [FormsModule, NgClass, ModalComponent, PokemonPickerComponent],
  styles: [`
    .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:4px 12px; border-radius:6px; border:1px solid var(--border); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .12s; white-space:nowrap; }
    .tb-action-btn:hover { border-color:var(--border); color:var(--text); background:var(--surface2); }
    .tb-action-btn svg { width:10px; height:10px; opacity:.6; flex-shrink:0; }
    .tb-action-btn:hover svg { opacity:1; }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">Feeds de Pokemon</div>
      <div class="page-sub">Filtros de aparicion — igual que "New Filter" en PGSharp.</div>
    </div>

    @if (!isMobile()) {
      <div class="stat-row">
        <div class="stat"><div class="stat-val">{{ state.feeds().length }}</div><div class="stat-lbl">Total filtros</div></div>
        <div class="stat"><div class="stat-val">{{ state.feedNotif() }}</div><div class="stat-lbl">Con notificacion</div></div>
        <div class="stat"><div class="stat-val">{{ state.feedUnlim() }}</div><div class="stat-lbl">Distancia libre</div></div>
      </div>

      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px;align-items:center">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
            <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar filtro...">
          </div>
          @if (selected().size > 0) {
            <button class="btn btn-danger btn-sm" (click)="deleteSelected()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              Eliminar ({{ selected().size }})
            </button>
          }
          <button class="btn btn-accent" (click)="openModal()">+ Nuevo filtro</button>
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Importar
          </button>
          <button class="tb-action-btn" [disabled]="state.feeds().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Exportar
          </button>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="empty-icon">&#128064;</div><div>Sin filtros configurados</div></div>
        } @else {
          <div class="tbl-wrap"><table class="tbl">
            <thead>
              <tr>
                <th style="width:36px">
                  <span class="sel-icon" [class.sel-active]="allSelected()" (click)="toggleAll()" title="Seleccionar todos">&#10006;</span>
                </th>
                <th>Nombre</th><th>Nivel</th><th>IV%</th><th>ATK/DEF/STA</th>
                <th>Pokemon</th><th>Distancia</th><th>Notif</th><th></th>
              </tr>
            </thead>
            <tbody>
              @for (f of filtered(); track f._i) {
                <tr [class.row-selected]="selected().has(f._i)">
                  <td>
                    <span class="sel-icon" [class.sel-active]="selected().has(f._i)" (click)="toggleSelect(f._i)" title="Seleccionar">&#10006;</span>
                  </td>
                  <td><strong>{{ f.name }}</strong></td>
                  <td><span class="tag tag-blue">{{ f.level }}&rarr;{{ f.lvmax >= 36 ? '35+' : f.lvmax }}</span></td>
                  <td><span class="tag" [class.tag-green]="f.minIV >= 100" [class.tag-gray]="f.minIV < 100">{{ f.minIV }}-{{ f.maxIV }}%</span></td>
                  <td style="font-family:var(--mono);font-size:11px;color:var(--muted)">{{ f.minatk }}-{{ f.maxatk }} / {{ f.mindef }}-{{ f.maxdef }} / {{ f.minsta }}-{{ f.maxsta }}</td>
                  <td>
                    @if (f.pokemons?.length) {
                      <span class="tag tag-orange">{{ f.pokemons!.length }} pkm</span>
                    } @else {
                      <span class="tag tag-gray">Todos</span>
                    }
                  </td>
                  <td>{{ f.distance ? f.distance + ' km' : '' }}@if (!f.distance) {<span class="tag tag-green">Libre</span>}</td>
                  <td>@if (f.notif) {<span class="tag tag-green">&#10003;</span>} @else {<span class="tag tag-gray">&#10007;</span>}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-sm" (click)="openModal(f._i)">&#9998;</button>
                      <button class="btn btn-sm btn-danger" (click)="deleteFeed(f._i)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button>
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
      @if (selectMode()) {
        <!-- Barra contextual seleccion -->
        <div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);margin-bottom:8px">
          <button class="btn btn-sm" (click)="exitSelectMode()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <span style="flex:1;font-size:13px;font-weight:600">{{ selected().size }} seleccionados</span>
          <button class="tb-action-btn" (click)="toggleAll()">{{ allSelected() ? 'Ninguno' : 'Todos' }}</button>
          <button class="btn btn-sm btn-danger" (click)="deleteSelected()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      } @else {
        <div class="m-stat-row">
          <div class="m-stat"><div class="m-stat-val">{{ state.feeds().length }}</div><div class="m-stat-lbl">Total</div></div>
          <div class="m-stat"><div class="m-stat-val">{{ state.feedNotif() }}</div><div class="m-stat-lbl">Notif</div></div>
          <div class="m-stat"><div class="m-stat-val">{{ state.feedUnlim() }}</div><div class="m-stat-lbl">Libre</div></div>
        </div>
        <div class="search-wrap">
          <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
          <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar filtro...">
        </div>
        <div class="m-action-bar" style="margin-top:8px">
          <button class="btn btn-accent" (click)="openModal()">+ Nuevo filtro</button>
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Importar
          </button>
          <button class="tb-action-btn" [disabled]="state.feeds().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Exportar
          </button>
        </div>
      }
      @if (filtered().length === 0) {
        <div class="empty"><div class="empty-icon">&#128064;</div><div>Sin filtros configurados</div></div>
      } @else {
        @if (!selectMode()) {
          <div class="feeds-section-header">
            <span class="fsh-label">Feeds Pokemon</span>
            <span class="fsh-count">{{ filtered().length }} feeds</span>
          </div>
        }
        <div class="feeds-list">
          @for (f of filtered(); track f._i) {
            <div class="feed-item" [class.row-selected]="selected().has(f._i)" [class.feed-expanded]="expanded().has(f._i)"
              (click)="tapItem(f._i)"
              (mousedown)="startLongPress(f._i)" (touchstart)="startLongPress(f._i)"
              (mouseup)="cancelLongPress()" (touchend)="cancelLongPress()" (mouseleave)="cancelLongPress()">
              <!-- dot o check -->
              @if (selectMode()) {
                <div style="flex-shrink:0;width:20px;height:20px;border-radius:50%;border:2px solid var(--border2);display:flex;align-items:center;justify-content:center" [style.background]="selected().has(f._i) ? 'var(--accent)' : 'var(--surface2)'">
                  @if (selected().has(f._i)) {
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  }
                </div>
              } @else {
                <div class="feed-league-dot" [ngClass]="leagueDotClass(f.name)"></div>
              }
              <!-- info siempre visible -->
              <div class="feed-info" style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:4px;margin-bottom:5px">
                  <span class="feed-name" style="flex:1;min-width:0">{{ f.name }}</span>
                  @if (!selectMode()) {
                    <svg style="flex-shrink:0;opacity:.35;transition:transform .2s;margin-left:2px" [style.transform]="expanded().has(f._i) ? 'rotate(180deg)' : 'none'" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                  }
                </div>
                <!-- chips fila -->
                <div style="display:flex;flex-wrap:wrap;gap:4px">
                  <!-- IV -->
                  <span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-family:var(--mono);background:var(--surface2);border:1px solid var(--border);border-radius:4px;padding:2px 6px;color:var(--muted)">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    {{ f.minIV }}-{{ f.maxIV }}%
                  </span>
                  <!-- Nivel -->
                  <span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-family:var(--mono);background:var(--surface2);border:1px solid var(--border);border-radius:4px;padding:2px 6px;color:var(--muted)">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                    Nv {{ f.level }}-{{ f.lvmax >= 36 ? '35+' : f.lvmax }}
                  </span>
                  <!-- Distancia -->
                  <span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-family:var(--mono);background:var(--surface2);border:1px solid var(--border);border-radius:4px;padding:2px 6px;color:var(--muted)">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                    {{ f.distance ? f.distance + ' km' : 'Libre' }}
                  </span>
                  <!-- Notif SVG inline -->
                  @if (f.notif) {
                    <span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-family:var(--mono);background:rgba(0,229,160,.1);border:1px solid rgba(0,229,160,.25);border-radius:4px;padding:2px 6px;color:var(--accent)">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
                      Notif
                    </span>
                  }
                  <!-- Pokemon count -->
                  @if (f.pokemons?.length) {
                    <span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-family:var(--mono);background:rgba(0,229,160,.1);border:1px solid rgba(0,229,160,.25);border-radius:4px;padding:2px 6px;color:var(--accent)">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
                      {{ f.pokemons!.length }} pkm
                    </span>
                  }
                </div>
              </div>
            </div>
            <!-- detalle expandido -->
            @if (expanded().has(f._i) && !selectMode()) {
              <div style="background:var(--surface);border-bottom:1px solid var(--border);padding:10px 14px 12px 52px" (click)="$event.stopPropagation()">
                <div style="font-size:9px;font-family:var(--mono);text-transform:uppercase;letter-spacing:.8px;color:var(--muted);opacity:.5;margin-bottom:6px">Stats minimos</div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:12px">
                  @for (stat of [{l:'ATK',mn:f.minatk,mx:f.maxatk},{l:'DEF',mn:f.mindef,mx:f.maxdef},{l:'STA',mn:f.minsta,mx:f.maxsta}]; track stat.l) {
                    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:6px;padding:5px 8px;text-align:center">
                      <div style="font-size:9px;color:var(--muted);opacity:.6;font-family:var(--mono);letter-spacing:.5px">{{ stat.l }}</div>
                      <div style="font-size:11px;font-family:var(--mono);font-weight:600;color:var(--text)">{{ stat.mn }}-{{ stat.mx }}</div>
                    </div>
                  }
                </div>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-sm" style="flex:1" (click)="openModal(f._i)">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Editar
                  </button>
                  <button class="btn btn-sm btn-danger" (click)="deleteFeed(f._i)">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                  </button>
                </div>
              </div>
            }
          }
        </div>
      }
    }

    <!-- Modal crear/editar feed -->
    <app-modal [open]="modalOpen()" [title]="editIdx() < 0 ? 'Nuevo filtro de Pokemon' : 'Editar filtro'" (closed)="modalOpen.set(false)">
      <div class="form-row">
        <div><label>Nombre del filtro</label><input type="text" [(ngModel)]="form.name" placeholder="ej: Riolu 100IV PvP"></div>
      </div>
      <div style="margin-bottom:12px">
        <label>Pokemon a buscar (vacío = todos)</label>
        <app-pokemon-picker #pokemonPicker></app-pokemon-picker>
      </div>
      <hr class="sep">
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px;font-family:var(--mono);text-transform:uppercase;letter-spacing:1px">Nivel</div>
      <div class="form-row form-2">
        <div>
          <label>Nivel minimo</label>
          <div class="range-row">
            <input type="range" min="1" max="50" [(ngModel)]="form.level">
            <span class="range-val">{{ form.level }}</span>
          </div>
        </div>
        <div>
          <label>Nivel maximo</label>
          <div class="range-row">
            <input type="range" min="1" max="51" [(ngModel)]="form.lvmax">
            <span class="range-val">{{ form.lvmax >= 36 ? '35+' : form.lvmax }}</span>
          </div>
        </div>
      </div>
      <hr class="sep">
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px;font-family:var(--mono);text-transform:uppercase;letter-spacing:1px">IV</div>
      <div class="form-row form-2">
        <div><label>IV minimo %</label><input type="number" [(ngModel)]="form.minIV" min="0" max="100"></div>
        <div><label>IV maximo %</label><input type="number" [(ngModel)]="form.maxIV" min="0" max="100"></div>
      </div>
      <div class="form-row form-3">
        <div>
          <label>ATK min / max</label>
          <div style="display:flex;gap:6px">
            <input type="number" [(ngModel)]="form.minatk" min="0" max="15">
            <input type="number" [(ngModel)]="form.maxatk" min="0" max="15">
          </div>
        </div>
        <div>
          <label>DEF min / max</label>
          <div style="display:flex;gap:6px">
            <input type="number" [(ngModel)]="form.mindef" min="0" max="15">
            <input type="number" [(ngModel)]="form.maxdef" min="0" max="15">
          </div>
        </div>
        <div>
          <label>STA min / max</label>
          <div style="display:flex;gap:6px">
            <input type="number" [(ngModel)]="form.minsta" min="0" max="15">
            <input type="number" [(ngModel)]="form.maxsta" min="0" max="15">
          </div>
        </div>
      </div>
      <hr class="sep">
      <div class="form-row form-3">
        <div>
          <label>Genero</label>
          <select [(ngModel)]="form.gender">
            <option [value]="0">Todos</option><option [value]="1">Macho</option>
            <option [value]="2">Hembra</option><option [value]="3">Sin genero</option>
          </select>
        </div>
        <div>
          <label>Forma</label>
          <select [(ngModel)]="form.form">
            <option [value]="0">Todas</option><option [value]="1">Normal</option>
            <option [value]="2">Alolan</option><option [value]="3">Galarian</option><option [value]="4">Hisuian</option>
          </select>
        </div>
        <div>
          <label>Tamano</label>
          <select [(ngModel)]="form.size">
            <option [value]="0">Todos</option><option [value]="1">XXS</option>
            <option [value]="2">XS</option><option [value]="3">XL</option><option [value]="4">XXL</option>
          </select>
        </div>
      </div>
      <hr class="sep">
      <div class="form-row form-2">
        <div><label>Distancia (km, 0 = ilimitada)</label><input type="number" [(ngModel)]="form.distance" min="0"></div>
        <div>
          <label>Prioridad</label>
          <select [(ngModel)]="form.priority">
            <option [value]="0">TIME (por tiempo)</option>
            <option [value]="1">Por distancia</option>
          </select>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
        <div class="toggle-wrap">
          <label class="toggle"><input type="checkbox" [(ngModel)]="form.shiny"><span class="slider"></span></label>
          <span style="font-size:13px">Mostrar shiny</span>
        </div>
        <div class="toggle-wrap">
          <label class="toggle"><input type="checkbox" [(ngModel)]="form.notif"><span class="slider"></span></label>
          <span style="font-size:13px">Notificaciones</span>
        </div>
        <div class="toggle-wrap">
          <label class="toggle"><input type="checkbox" [(ngModel)]="form.onlyShiny"><span class="slider"></span></label>
          <span style="font-size:13px">Solo shiny</span>
        </div>
      </div>
      <div class="btn-row" style="margin-top:16px">
        <button class="btn btn-accent" (click)="saveFeed()">Guardar filtro</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <!-- Modal pegar -->
    <app-modal [open]="pasteOpen()" title="Pegar feeds JSON" (closed)="pasteOpen.set(false)">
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
export class FeedsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);
  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  leagueDotClass(name: string): string {
    const u = name.toUpperCase();
    if (u.includes('UL') || u.includes('ULTRA')) return 'fld-ul';
    if (u.includes('ML') || u.includes('MASTER')) return 'fld-ml';
    return 'fld-gl';
  }

  @ViewChild('pokemonPicker') pokemonPicker!: PokemonPickerComponent;

  searchQ = signal('');
  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  selected = signal<Set<number>>(new Set());
  selectMode = signal(false);
  expanded = signal<Set<number>>(new Set());
  private longPressTimer: any = null;
  private longPressFired = false;

  toggleExpand(i: number) {
    const s = new Set(this.expanded());
    s.has(i) ? s.delete(i) : s.add(i);
    this.expanded.set(s);
  }

  startLongPress(i: number) {
    this.longPressFired = false;
    this.longPressTimer = setTimeout(() => {
      this.longPressFired = true;
      this.selectMode.set(true);
      const s = new Set(this.selected());
      s.add(i);
      this.selected.set(s);
    }, 500);
  }

  cancelLongPress() {
    if (this.longPressTimer) { clearTimeout(this.longPressTimer); this.longPressTimer = null; }
  }

  tapItem(i: number) {
    if (this.longPressFired) { this.longPressFired = false; return; }
    if (this.selectMode()) {
      this.toggleSelect(i);
      if (this.selected().size === 0) this.selectMode.set(false);
    } else {
      this.toggleExpand(i);
    }
  }

  exitSelectMode() {
    this.selectMode.set(false);
    this.selected.set(new Set());
  }

  form = this.defaultForm();

  readonly filtered = computed(() => {
    const q = this.searchQ().toLowerCase();
    return this.state.feeds()
      .map((f, i) => ({ ...f, _i: i }))
      .filter(f => (f.name || '').toLowerCase().includes(q));
  });

  readonly allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every(f => this.selected().has(f._i));
  });

  toggleSelect(i: number) {
    const s = new Set(this.selected());
    s.has(i) ? s.delete(i) : s.add(i);
    this.selected.set(s);
  }

  toggleAll() {
    if (this.allSelected()) {
      this.selected.set(new Set());
    } else {
      this.selected.set(new Set(this.filtered().map(f => f._i)));
    }
  }

  deleteSelected() {
    const ids = [...this.selected()];
    if (!ids.length) return;
    const snapshot = this.state.feeds().filter((_, i) => ids.includes(i));
    const sorted = ids.sort((a, b) => b - a);
    sorted.forEach(i => this.state.deleteFeed(i));
    this.selected.set(new Set());
    this.notif.showDelete(
      { name: `${ids.length} filtro(s)`, league: '' },
      () => { snapshot.forEach(f => this.state.addFeed(f)); }
    );
  }

  private defaultForm() {
    return {
      name: '', level: 1, lvmax: 36,
      minIV: 0, maxIV: 100,
      minatk: 0, maxatk: 15, mindef: 0, maxdef: 15, minsta: 0, maxsta: 15,
      gender: 0, form: 0, size: 0, distance: 0, priority: 0,
      shiny: true, notif: true, onlyShiny: false,
    };
  }

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const f = this.state.feeds()[idx];
      this.form = {
        name: f.name || '',
        level: f.level ?? 1,
        lvmax: f.lvmax ?? 36,
        minIV: f.minIV ?? 0,
        maxIV: f.maxIV ?? 100,
        minatk: f.minatk ?? 0, maxatk: f.maxatk ?? 15,
        mindef: f.mindef ?? 0, maxdef: f.maxdef ?? 15,
        minsta: f.minsta ?? 0, maxsta: f.maxsta ?? 15,
        gender: f.gender ?? 0, form: f.form ?? 0, size: f.size ?? 0,
        distance: f.distance ?? 0, priority: f.priority ?? 0,
        shiny: f.shiny !== false, notif: f.notif !== false, onlyShiny: !!f.onlyShiny,
      };
    } else {
      this.form = this.defaultForm();
    }
    this.modalOpen.set(true);
    // Set picker's selected Pokemon IDs after modal opens
    setTimeout(() => {
      if (this.pokemonPicker) {
        const pokemons = idx >= 0 ? (this.state.feeds()[idx].pokemons || []) : [];
        this.pokemonPicker.selected.set([...pokemons]);
      }
    }, 0);
  }

  saveFeed() {
    if (!this.form.name) { this.notif.show('Pon un nombre', false); return; }
    const pokemons = this.pokemonPicker ? this.pokemonPicker.selected() : [];
    const feed: Feed = {
      name: this.form.name, checkAll: pokemons.length === 0,
      level: +this.form.level, lvmax: +this.form.lvmax,
      minIV: +this.form.minIV, maxIV: +this.form.maxIV,
      onlyShiny: this.form.onlyShiny, attrMode: 0,
      minatk: +this.form.minatk, maxatk: +this.form.maxatk,
      mindef: +this.form.mindef, maxdef: +this.form.maxdef,
      minsta: +this.form.minsta, maxsta: +this.form.maxsta,
      gender: +this.form.gender, form: +this.form.form, size: +this.form.size,
      notif: this.form.notif, distance: +this.form.distance || 0,
      priority: +this.form.priority || 0, shiny: this.form.shiny,
      sortValue: 0, sortDirection: 1,
    };
    if (pokemons.length) feed.pokemons = pokemons;
    const idx = this.editIdx();
    if (idx < 0) this.state.addFeed(feed);
    else this.state.updateFeed(idx, feed);
    this.modalOpen.set(false);
    this.notif.show(idx < 0 ? 'Filtro creado' : 'Filtro actualizado');
  }

  deleteFeed(i: number) {
    const f = this.state.feeds()[i];
    this.state.deleteFeed(i);
    this.selected.set(new Set());
    this.notif.showDelete(
      { name: f.name || 'Filtro', league: '' },
      () => { this.state.addFeed(f); }
    );
  }

  doExport() {
    const data = this.state.feeds();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'feeds.json';
    a.click();
    this.notif.show(data.length + ' feeds exportados');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.state.setFeeds(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

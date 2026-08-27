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
  template: `
    <div class="page-header">
      <div class="page-title">Feeds de Pokemon</div>
      <div class="page-sub">Filtros de aparicion — igual que "New Filter" en PGSharp.</div>
    </div>

    <div class="stat-row">
      <div class="stat"><div class="stat-val">{{ state.feeds().length }}</div><div class="stat-lbl">Total filtros</div></div>
      <div class="stat"><div class="stat-val">{{ state.feedNotif() }}</div><div class="stat-lbl">Con notificacion</div></div>
      <div class="stat"><div class="stat-val">{{ state.feedUnlim() }}</div><div class="stat-lbl">Distancia libre</div></div>
    </div>

    <div class="card">
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <div class="search-wrap" style="flex:1">
          <span class="search-icon">&#128269;</span>
          <input type="text" [(ngModel)]="searchQ" placeholder="Buscar filtro...">
        </div>
        @if (selected().size > 0) {
          <button class="btn btn-danger" (click)="deleteSelected()">&#128465; Eliminar ({{ selected().size }})</button>
        }
        <button class="btn btn-accent" (click)="openModal()">+ Nuevo filtro</button>
        <button class="btn" (click)="openPaste()">&#128196; Pegar JSON</button>
      </div>

      @if (filtered().length === 0) {
        <div class="empty"><div class="empty-icon">&#128064;</div><div>Sin filtros configurados</div></div>
      } @else if (isMobile()) {
        <div class="feeds-section-header">
          <span class="fsh-label">Feeds Pokemon</span>
          <span class="fsh-count">{{ filtered().length }} feeds</span>
        </div>
        <div class="feeds-list">
          @for (f of filtered(); track f._i) {
            <div class="feed-item" [class.row-selected]="selected().has(f._i)">
              <div class="feed-league-dot" [ngClass]="leagueDotClass(f.name)"></div>
              <div class="feed-info">
                <span class="feed-name">{{ f.name }}</span>
                <span class="feed-meta">
                  IV {{ f.minIV }}-{{ f.maxIV }}% &middot;
                  {{ f.distance ? f.distance + ' km' : 'Libre' }}
                  @if (f.notif) { &middot; &#128276; }
                </span>
              </div>
              @if (f.pokemons?.length) {
                <span class="feed-count">{{ f.pokemons!.length }}</span>
              }
              <div style="display:flex;gap:4px;flex-shrink:0">
                <button class="btn btn-sm" (click)="openModal(f._i)">&#9998;</button>
                <button class="btn btn-sm btn-danger" (click)="deleteFeed(f._i)">&#128465;</button>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="tbl-wrap"><table class="tbl">
          <thead>
            <tr>
              <th style="width:36px">
                <span class="sel-icon" [class.sel-active]="allSelected()" (click)="toggleAll()" title="Seleccionar todos">&#10006;</span>
              </th>
              <th>Nombre</th><th class="feeds-col-hide">Nivel</th><th class="feeds-col-hide">IV%</th><th class="feeds-col-hide">ATK/DEF/STA</th>
              <th class="feeds-col-hide">Pokemon</th><th>Distancia</th><th class="feeds-col-hide">Notif</th><th></th>
            </tr>
          </thead>
          <tbody>
            @for (f of filtered(); track f._i) {
              <tr [class.row-selected]="selected().has(f._i)">
                <td>
                  <span class="sel-icon" [class.sel-active]="selected().has(f._i)" (click)="toggleSelect(f._i)" title="Seleccionar">&#10006;</span>
                </td>
                <td><strong>{{ f.name }}</strong></td>
                <td class="feeds-col-hide"><span class="tag tag-blue">{{ f.level }}&rarr;{{ f.lvmax >= 36 ? '35+' : f.lvmax }}</span></td>
                <td class="feeds-col-hide"><span class="tag" [class.tag-green]="f.minIV >= 100" [class.tag-gray]="f.minIV < 100">{{ f.minIV }}-{{ f.maxIV }}%</span></td>
                <td class="feeds-col-hide" style="font-family:var(--mono);font-size:11px;color:var(--muted)">{{ f.minatk }}-{{ f.maxatk }} / {{ f.mindef }}-{{ f.maxdef }} / {{ f.minsta }}-{{ f.maxsta }}</td>
                <td class="feeds-col-hide">
                  @if (f.pokemons?.length) {
                    <span class="tag tag-orange">{{ f.pokemons!.length }} pkm</span>
                  } @else {
                    <span class="tag tag-gray">Todos</span>
                  }
                </td>
                <td>{{ f.distance ? f.distance + ' km' : '' }}@if (!f.distance) {<span class="tag tag-green">Libre</span>}</td>
                <td class="feeds-col-hide">@if (f.notif) {<span class="tag tag-green">&#10003;</span>} @else {<span class="tag tag-gray">&#10007;</span>}</td>
                <td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-sm" (click)="openModal(f._i)">&#9998;</button>
                    <button class="btn btn-sm btn-danger" (click)="deleteFeed(f._i)">&#128465;</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table></div>
      }
    </div>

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

  searchQ = '';
  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  selected = signal<Set<number>>(new Set());

  form = this.defaultForm();

  readonly filtered = computed(() => {
    const q = this.searchQ.toLowerCase();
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
    if (!confirm(`Eliminar ${ids.length} filtro(s)?`)) return;
    const sorted = ids.sort((a, b) => b - a);
    sorted.forEach(i => this.state.deleteFeed(i));
    this.selected.set(new Set());
    this.notif.show(`${ids.length} filtro(s) eliminados`);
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
    if (!confirm('Eliminar filtro?')) return;
    this.state.deleteFeed(i);
    this.selected.set(new Set());
    this.notif.show('Filtro eliminado');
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

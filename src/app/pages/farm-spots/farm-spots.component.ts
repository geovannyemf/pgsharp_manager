import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from '../../services/state.service';
import { FarmSpotsService } from '../../services/farm-spots.service';
import { NotifService } from '../../services/notif.service';
import { FarmSpot, FarmSpotMeta, SpotType } from '../../models/farm-spot.model';

type SortField = 'name' | 'tz' | 'country' | 'stops' | 'gyms' | 'spawn';
type HeaderSort = 'name' | 'tz';

const emptyMeta = (): FarmSpotMeta => ({
  stops: 0, gyms: 0, spawnRate: 3, community: 3,
  country: '', peakHours: '', types: []
});

@Component({
  selector: 'app-farm-spots',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './farm-spots.component.html',
  styleUrl: './farm-spots.component.css',
})
export class FarmSpotsComponent implements OnInit {
  readonly state = inject(StateService);
  readonly svc = inject(FarmSpotsService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  readonly search = signal('');
  readonly sortBy = signal<SortField>('name');
  readonly sortDir = signal<'asc' | 'desc'>('asc');
  readonly selected = signal<Set<number>>(new Set());
  readonly showModal = signal(false);
  readonly showImport = signal(false);
  readonly showConfirmReplace = signal(false);
  readonly editIdx = signal<number | null>(null);
  readonly importJson = signal('');

  // expand state: allExpanded = true por default; expandedRows guarda excepciones
  readonly allExpanded = signal(true);
  readonly expandedRows = signal<Set<number>>(new Set());

  form = {
    name: '', lat: 0, lng: 0, tz: 'America/Mexico_City', peakHours: '',
    meta: emptyMeta()
  };

  readonly filtered = computed(() => {
    const q = this.search().toLowerCase();
    const base = this.state.farmSpots().map((sp, i) => ({ sp, i })).filter(({ sp }) =>
      !q || sp.name.toLowerCase().includes(q) || sp.meta.country.toLowerCase().includes(q)
    );
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...base].sort((a, b) => {
      switch (this.sortBy()) {
        case 'name':    return dir * a.sp.name.localeCompare(b.sp.name);
        case 'tz':     return dir * (this.svc.absoluteTime(a.sp.tz) - this.svc.absoluteTime(b.sp.tz));
        case 'country': {
          const ai = a.sp.source === 'imported', bi = b.sp.source === 'imported';
          if (ai !== bi) return ai ? 1 : -1;
          const ac = a.sp.meta.country, bc = b.sp.meta.country;
          if (!ac && bc) return 1; if (ac && !bc) return -1; if (!ac && !bc) return 0;
          return dir * ac.localeCompare(bc);
        }
        case 'stops': {
          const ai = a.sp.source === 'imported', bi = b.sp.source === 'imported';
          if (ai !== bi) return ai ? 1 : -1;
          return dir * (a.sp.meta.stops - b.sp.meta.stops);
        }
        case 'gyms': {
          const ai = a.sp.source === 'imported', bi = b.sp.source === 'imported';
          if (ai !== bi) return ai ? 1 : -1;
          return dir * (a.sp.meta.gyms - b.sp.meta.gyms);
        }
        case 'spawn': {
          const ai = a.sp.source === 'imported', bi = b.sp.source === 'imported';
          if (ai !== bi) return ai ? 1 : -1;
          return dir * (a.sp.meta.spawnRate - b.sp.meta.spawnRate);
        }
        default: return 0;
      }
    });
  });

  readonly imported = computed(() => this.filtered().filter(x => x.sp.source === 'imported'));
  readonly curated = computed(() => this.filtered().filter(x => x.sp.source === 'curated'));
  readonly custom = computed(() => this.filtered().filter(x => x.sp.source === 'custom'));

  isFirstOfSource(idx: number): boolean {
    const rows = this.filtered();
    return idx === 0 || rows[idx].sp.source !== rows[idx - 1].sp.source;
  }

  sectionLabel(source: string): string {
    if (source === 'imported') return '\u{1F4C4} Favoritos del .dat — importados de PGSharp';
    if (source === 'curated') return '⭐ Recomendados';
    return '+ Mis spots — agregados manualmente';
  }

  sectionClass(source: string): string {
    return source === 'imported' ? 'section-label section-imported' : 'section-label';
  }

  readonly totalSpots = computed(() => this.state.farmSpots().length);
  readonly totalCountries = computed(() => new Set(this.state.farmSpots().map(s => s.meta.country)).size);
  readonly totalImported = computed(() => this.state.farmSpots().filter(s => s.source === 'imported').length);
  readonly totalCurated = computed(() => this.state.farmSpots().filter(s => s.source === 'curated').length);
  readonly totalCustom = computed(() => this.state.farmSpots().filter(s => s.source === 'custom').length);

  readonly selCount = computed(() => this.selected().size);

  readonly sortChips: { label: string; value: SortField }[] = [
    { label: 'Pais', value: 'country' },
    { label: 'Stops', value: 'stops' },
    { label: 'Gyms', value: 'gyms' },
    { label: 'Spawn', value: 'spawn' },
  ];

  sectionItems(source: string) { return this.filtered().filter(x => x.sp.source === source); }

  ngOnInit() { this.svc.loadCurated(); }

  localTime(tz: string) { return this.svc.localTime(tz); }
  localDateTime(tz: string) { return this.svc.localDateTime(tz); }

  setSort(by: SortField) {
    if (this.sortBy() === by) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(by);
      this.sortDir.set('asc');
    }
  }

  headerSortDir(col: HeaderSort): 'asc' | 'desc' | null {
    return this.sortBy() === col ? this.sortDir() : null;
  }

  dots(n: number) { return Array.from({ length: 5 }, (_, i) => i < n); }

  // --- expand/collapse ---
  isExpanded(i: number): boolean {
    return this.allExpanded() ? !this.expandedRows().has(i) : this.expandedRows().has(i);
  }

  toggleRow(i: number) {
    const s = new Set(this.expandedRows());
    s.has(i) ? s.delete(i) : s.add(i);
    this.expandedRows.set(s);
  }

  toggleAllExpanded() {
    this.allExpanded.set(!this.allExpanded());
    this.expandedRows.set(new Set());
  }

  // --- star / selection ---
  // Estrella = selector bulk + isFav. Persiste en StateService.
  toggleStar(i: number) {
    const sp = this.state.farmSpots()[i];
    const newFav = !sp.isFav;
    this.state.updateFarmSpot(i, { ...sp, isFav: newFav });
    const s = new Set(this.selected());
    newFav ? s.add(i) : s.delete(i);
    this.selected.set(s);
  }

  toggleAllStars() {
    const visible = this.filtered().map(x => x.i);
    const allMarked = visible.length > 0 && visible.every(i => this.selected().has(i));
    const newFav = !allMarked;
    visible.forEach(i => {
      const sp = this.state.farmSpots()[i];
      if (sp.isFav !== newFav) this.state.updateFarmSpot(i, { ...sp, isFav: newFav });
    });
    this.selected.set(newFav ? new Set(visible) : new Set());
  }

  allStarred(): boolean {
    const f = this.filtered();
    return f.length > 0 && f.every(x => this.selected().has(x.i));
  }

  // --- bulk actions ---
  private resolveSelected(): FarmSpot[] {
    return [...this.selected()]
      .map(i => this.state.farmSpots()[i])
      .filter((sp): sp is FarmSpot => sp != null);
  }

  bulkAddToFavs() {
    const spots = this.resolveSelected();
    this.state.addFarmSpotsToFavs(spots);
    this.notif.show(`${spots.length} spot(s) agregados a Favoritos`);
    this.selected.set(new Set());
  }

  bulkReplaceFavs() {
    const spots = this.resolveSelected();
    this.state.replaceFavsFromSpots(spots);
    this.notif.show(`Favoritos reemplazados con ${spots.length} spot(s)`);
    this.selected.set(new Set());
    this.showConfirmReplace.set(false);
  }

  bulkDelete() {
    const idxs = [...this.selected()].sort((a, b) => b - a);
    idxs.forEach(i => this.state.deleteFarmSpot(i));
    this.selected.set(new Set());
    this.notif.show(`${idxs.length} spot(s) eliminados`);
  }

  // --- modal ---
  openAdd() {
    this.editIdx.set(null);
    this.form = { name: '', lat: 0, lng: 0, tz: 'America/Mexico_City', peakHours: '', meta: emptyMeta() };
    this.showModal.set(true);
  }

  openEdit(idx: number) {
    const sp = this.state.farmSpots()[idx];
    this.editIdx.set(idx);
    this.form = {
      name: sp.name, lat: sp.lat, lng: sp.lng, tz: sp.tz, peakHours: sp.meta.peakHours,
      meta: { ...sp.meta, types: [...sp.meta.types] }
    };
    this.showModal.set(true);
  }

  saveModal() {
    const spot: FarmSpot = {
      name: this.form.name,
      lat: +this.form.lat,
      lng: +this.form.lng,
      tz: this.form.tz,
      isFav: false,
      source: 'custom',
      meta: { ...this.form.meta, peakHours: this.form.peakHours },
    };
    const idx = this.editIdx();
    if (idx !== null) {
      spot.source = this.state.farmSpots()[idx].source;
      spot.isFav = this.state.farmSpots()[idx].isFav;
      this.state.updateFarmSpot(idx, spot);
      this.notif.show('Spot actualizado');
    } else {
      this.state.addFarmSpot(spot);
      this.notif.show('Spot agregado');
    }
    this.showModal.set(false);
  }

  deleteSpot(idx: number) {
    this.state.deleteFarmSpot(idx);
    const s = new Set(this.selected());
    s.delete(idx);
    this.selected.set(s);
    this.notif.show('Spot eliminado');
  }

  doImport() {
    const r = this.svc.importJson(this.importJson());
    if (r.ok) {
      this.notif.show(`${r.count} spot(s) importados`);
      this.importJson.set('');
      this.showImport.set(false);
    } else {
      this.notif.show(r.error ?? 'Error al importar', false);
    }
  }

  toggleType(type: SpotType) {
    const t = this.form.meta.types;
    const i = t.indexOf(type);
    i === -1 ? t.push(type) : t.splice(i, 1);
  }

  hasType(type: SpotType) { return this.form.meta.types.includes(type); }
  emptySet() { return new Set<number>(); }
}

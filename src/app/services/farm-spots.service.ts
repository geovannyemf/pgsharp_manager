import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FarmSpot } from '../models/farm-spot.model';
import { StateService } from './state.service';

@Injectable({ providedIn: 'root' })
export class FarmSpotsService {
  private readonly http = inject(HttpClient);
  private readonly state = inject(StateService);

  loadCurated() {
    this.http.get<FarmSpot[]>('/farm-spots.json').subscribe(curated => {
      const existing = this.state.farmSpots();
      const custom = existing.filter(fs => fs.source === 'custom');
      const favs = this.state.favs();
      // Re-derive imported spots from favs (not persisted in localStorage)
      const emptyMeta = (): import('../models/farm-spot.model').FarmSpotMeta => ({
        stops: 0, gyms: 0, spawnRate: 0, community: 0, country: '', peakHours: '', types: []
      });
      const imported = favs.map(f => ({
        name: f.name, lat: f.lat, lng: f.lng, tz: f.tz,
        isFav: true, source: 'imported' as const, meta: emptyMeta(),
      }));
      const merged = curated.map(sp => ({
        ...sp,
        isFav: favs.some(f => f.name === sp.name && f.lat === sp.lat && f.lng === sp.lng),
      }));
      const syncedCustom = custom.map(sp => ({
        ...sp,
        isFav: favs.some(f => f.name === sp.name && f.lat === sp.lat && f.lng === sp.lng),
      }));
      this.state.setFarmSpots([...imported, ...merged, ...syncedCustom]);
    });
  }

  syncIsFav() {
    const favs = this.state.favs();
    const synced = this.state.farmSpots().map(sp => ({
      ...sp,
      isFav: favs.some(f => f.name === sp.name && f.lat === sp.lat && f.lng === sp.lng),
    }));
    this.state.setFarmSpots(synced);
  }

  importFavsAsSpots() {
    const favs = this.state.favs();
    if (!favs.length) return;
    const emptyMeta = (): import('../models/farm-spot.model').FarmSpotMeta => ({
      stops: 0, gyms: 0, spawnRate: 0, community: 0, country: '', peakHours: '', types: []
    });
    const existing = this.state.farmSpots().filter(fs => fs.source !== 'imported');
    const imported = favs.map(f => ({
      name: f.name, lat: f.lat, lng: f.lng, tz: f.tz,
      isFav: true, source: 'imported' as const, meta: emptyMeta(),
    }));
    this.state.setFarmSpots([...existing, ...imported]);
  }

  importJson(json: string): { ok: boolean; count: number; error?: string } {
    try {
      const parsed = JSON.parse(json);
      const arr: FarmSpot[] = Array.isArray(parsed) ? parsed : [parsed];
      const valid = arr.filter(s => s.name && typeof s.lat === 'number' && typeof s.lng === 'number');
      if (!valid.length) return { ok: false, count: 0, error: 'No se encontraron spots validos' };
      const toAdd = valid.map(s => ({ ...s, source: 'custom' as const, isFav: false }));
      const existing = this.state.farmSpots();
      this.state.setFarmSpots([...existing, ...toAdd]);
      return { ok: true, count: toAdd.length };
    } catch {
      return { ok: false, count: 0, error: 'JSON invalido' };
    }
  }

  absoluteTime(tz: string): number {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(now);
      const get = (t: string) => +parts.find(p => p.type === t)!.value;
      return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    } catch { return 0; }
  }

  localTime(tz: string): string {
    try {
      return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date());
    } catch {
      return '--:--';
    }
  }

  localDateTime(tz: string): string {
    try {
      const now = new Date();
      const date = new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: '2-digit', month: 'short', timeZone: tz }).format(now);
      const time = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(now);
      return `${date} · ${time}`;
    } catch {
      return '--:--';
    }
  }
}

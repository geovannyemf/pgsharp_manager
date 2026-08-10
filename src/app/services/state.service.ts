import { Injectable, signal, computed } from '@angular/core';
import { AppState, Fav, Feed, Raid, Quest } from '../models/state.model';
import { FarmSpot } from '../models/farm-spot.model';

@Injectable({ providedIn: 'root' })
export class StateService {
  private _state = signal<AppState>({
    favs: [],
    feeds: [],
    raids: [],
    quests: [],
    farmSpots: [],
    rawDat: null,
  });

  readonly favs = computed(() => this._state().favs);
  readonly feeds = computed(() => this._state().feeds);
  readonly raids = computed(() => this._state().raids);
  readonly quests = computed(() => this._state().quests);
  readonly farmSpots = computed(() => this._state().farmSpots);
  readonly rawDat = computed(() => this._state().rawDat);

  readonly favZones = computed(() => new Set(this._state().favs.map(f => f.tz)).size);
  readonly favRegions = computed(() => new Set(this._state().favs.map(f => (f.tz || '').split('/')[0])).size);
  readonly feedNotif = computed(() => this._state().feeds.filter(f => f.notif).length);
  readonly feedUnlim = computed(() => this._state().feeds.filter(f => !f.distance).length);

  constructor() { this.loadLocal(); }

  addFav(fav: Fav) { this._state.update(s => ({ ...s, favs: [...s.favs, fav] })); this.saveLocal(); }
  updateFav(idx: number, fav: Fav) {
    this._state.update(s => { const favs = [...s.favs]; favs[idx] = fav; return { ...s, favs }; });
    this.saveLocal();
  }
  deleteFav(idx: number) { this._state.update(s => ({ ...s, favs: s.favs.filter((_, i) => i !== idx) })); this.saveLocal(); }
  setFavs(favs: Fav[], append = false) {
    this._state.update(s => ({ ...s, favs: append ? [...s.favs, ...favs] : favs }));
    this.saveLocal();
  }

  addFeed(feed: Feed) { this._state.update(s => ({ ...s, feeds: [...s.feeds, feed] })); this.saveLocal(); }
  updateFeed(idx: number, feed: Feed) {
    this._state.update(s => { const feeds = [...s.feeds]; feeds[idx] = feed; return { ...s, feeds }; });
    this.saveLocal();
  }
  deleteFeed(idx: number) { this._state.update(s => ({ ...s, feeds: s.feeds.filter((_, i) => i !== idx) })); this.saveLocal(); }
  setFeeds(feeds: Feed[], append = false) {
    this._state.update(s => ({ ...s, feeds: append ? [...s.feeds, ...feeds] : feeds }));
    this.saveLocal();
  }

  addRaid(raid: Raid) { this._state.update(s => ({ ...s, raids: [...s.raids, raid] })); this.saveLocal(); }
  updateRaid(idx: number, raid: Raid) {
    this._state.update(s => { const raids = [...s.raids]; raids[idx] = raid; return { ...s, raids }; });
    this.saveLocal();
  }
  deleteRaid(idx: number) { this._state.update(s => ({ ...s, raids: s.raids.filter((_, i) => i !== idx) })); this.saveLocal(); }
  setRaids(raids: Raid[], append = false) {
    this._state.update(s => ({ ...s, raids: append ? [...s.raids, ...raids] : raids }));
    this.saveLocal();
  }

  addQuest(quest: Quest) { this._state.update(s => ({ ...s, quests: [...s.quests, quest] })); this.saveLocal(); }
  updateQuest(idx: number, quest: Quest) {
    this._state.update(s => { const quests = [...s.quests]; quests[idx] = quest; return { ...s, quests }; });
    this.saveLocal();
  }
  deleteQuest(idx: number) { this._state.update(s => ({ ...s, quests: s.quests.filter((_, i) => i !== idx) })); this.saveLocal(); }
  setQuests(quests: Quest[], append = false) {
    this._state.update(s => ({ ...s, quests: append ? [...s.quests, ...quests] : quests }));
    this.saveLocal();
  }

  setFarmSpots(spots: FarmSpot[]) { this._state.update(s => ({ ...s, farmSpots: spots })); this.saveLocal(); }
  addFarmSpot(spot: FarmSpot) { this._state.update(s => ({ ...s, farmSpots: [...s.farmSpots, spot] })); this.saveLocal(); }
  updateFarmSpot(idx: number, spot: FarmSpot) {
    this._state.update(s => { const farmSpots = [...s.farmSpots]; farmSpots[idx] = spot; return { ...s, farmSpots }; });
    this.saveLocal();
  }
  deleteFarmSpot(idx: number) { this._state.update(s => ({ ...s, farmSpots: s.farmSpots.filter((_, i) => i !== idx) })); this.saveLocal(); }

  addFarmSpotsToFavs(spots: FarmSpot[]) {
    const existing = this._state().favs;
    const toAdd = spots.filter(sp =>
      !existing.some(f => f.name === sp.name && f.lat === sp.lat && f.lng === sp.lng)
    ).map(sp => ({ name: sp.name, lat: sp.lat, lng: sp.lng, tz: sp.tz }));
    if (toAdd.length) this.setFavs([...existing, ...toAdd]);
    this._state.update(s => ({
      ...s,
      farmSpots: s.farmSpots.map(fs =>
        spots.some(sp => sp.name === fs.name && sp.lat === fs.lat && sp.lng === fs.lng)
          ? { ...fs, isFav: true }
          : fs
      )
    }));
    this.saveLocal();
  }

  replaceFavsFromSpots(spots: FarmSpot[]) {
    const newFavs = spots.map(sp => ({ name: sp.name, lat: sp.lat, lng: sp.lng, tz: sp.tz }));
    this._state.update(s => ({
      ...s,
      favs: newFavs,
      farmSpots: s.farmSpots.map(fs => ({
        ...fs,
        isFav: newFavs.some(f => f.name === fs.name && f.lat === fs.lat && f.lng === fs.lng),
      })),
    }));
    this.saveLocal();
  }

  // FIX-2: Persistir rawDat en localStorage
  setRawDat(dat: Uint8Array) {
    this._state.update(s => ({ ...s, rawDat: dat }));
    this.saveLocal();
  }

  // FIX-2: Guardar rawDat como Base64 en localStorage
  saveLocal() {
    try {
      const s = this._state();
      const data: any = { favs: s.favs, feeds: s.feeds, raids: s.raids, quests: s.quests, farmSpots: s.farmSpots.filter(fs => fs.source === 'custom') };

      if (s.rawDat) {
        let binary = '';
        const chunk = 65536;
        for (let i = 0; i < s.rawDat.length; i += chunk) {
          binary += String.fromCharCode(...s.rawDat.slice(i, i + chunk));
        }
        data.rawDat = btoa(binary);
      }

      localStorage.setItem('pgsharp_mgr', JSON.stringify(data));
    } catch {}
  }

  // FIX-2: Cargar rawDat desde Base64
  loadLocal() {
    try {
      const raw = localStorage.getItem('pgsharp_mgr');
      if (raw) {
        const p = JSON.parse(raw);
        let rawDat: Uint8Array | null = null;

        if (p.rawDat) {
          try {
            const binaryString = atob(p.rawDat);
            rawDat = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              rawDat[i] = binaryString.charCodeAt(i);
            }
          } catch {
            rawDat = null;
          }
        }

        this._state.update(s => ({ ...s, favs: p.favs || [], feeds: p.feeds || [], raids: p.raids || [], quests: p.quests || [], farmSpots: p.farmSpots || [], rawDat }));
      }
    } catch {
      localStorage.removeItem('pgsharp_mgr');
    }
  }

  getRawJson(): string {
    const s = this._state();
    return JSON.stringify({ hlfavor: s.favs, hlfeeds: s.feeds, hlfeedsraid: s.raids, hlfeedsquest: s.quests }, null, 2);
  }

  parseDat(data: Uint8Array) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data);
    // Sort longest-first so 'hlfeedsraid' is found before 'hlfeeds'
    const sections: { key: string; field: keyof AppState }[] = [
      { key: 'hlfeedsquest', field: 'quests' },
      { key: 'hlfeedsraid', field: 'raids' },
      { key: 'hlfavor', field: 'favs' },
      { key: 'hlfeeds', field: 'feeds' },
    ];
    const updates: Partial<AppState> = {};
    const foundRanges: [number, number][] = [];

    for (const { key, field } of sections) {
      const idx = this.findKeyIndex(text, key, foundRanges);
      if (idx === -1) continue;
      const after = text.slice(idx + key.length);
      const jsonStart = this.findJsonStart(after);
      if (jsonStart === -1) continue;
      const js = after.slice(jsonStart);
      try {
        const end = this.findJsonEnd(js, js[0]);
        if (end !== -1) {
          (updates as any)[field] = JSON.parse(js.slice(0, end + 1));
          foundRanges.push([idx, idx + key.length + jsonStart + end + 1]);
        }
      } catch {}
    }
    this._state.update(s => ({ ...s, rawDat: data, ...updates }));
    this.saveLocal();
  }

  // FIX-4: Reemplazar de atrás hacia adelante para no afectar offsets
  // FIX-7: Actualizar 2 bytes de longitud (big-endian) en estructura Java serialization
  exportDat(): Uint8Array | null {
    const rawDat = this._state().rawDat;
    if (!rawDat) return null;

    const enc = new TextEncoder();
    const s = this._state();

    // Longest first to avoid prefix collision on re-decode
    const sections = [
      { key: 'hlfeedsquest', data: s.quests },
      { key: 'hlfeedsraid', data: s.raids },
      { key: 'hlfavor', data: s.favs },
      { key: 'hlfeeds', data: s.feeds },
    ];

    // PASO 1: Encontrar TODAS las secciones en el buffer ORIGINAL
    const replacements: Array<{
      idx: number;
      oldStart: number;
      oldEnd: number;
      newJsonBytes: Uint8Array;
      lengthBytePos: number; // Posición de los 2 bytes de longitud big-endian
    }> = [];
    const foundRanges: [number, number][] = [];

    for (const { key, data } of sections) {
      const keyBytes = enc.encode(key);
      const idx = this.findKeyIndexInBytesWithExclusion(rawDat, keyBytes, foundRanges);

      if (idx === -1) continue;

      // Encontrar el inicio del JSON
      const after = rawDat.slice(idx + keyBytes.length);
      let jsonStartOffset = -1;

      for (let i = 0; i < Math.min(50, after.length); i++) {
        if (after[i] === 91 || after[i] === 123) { // '[' = 91, '{' = 123
          jsonStartOffset = i;
          break;
        }
      }

      if (jsonStartOffset === -1) continue;

      const jsonByteStart = idx + keyBytes.length + jsonStartOffset;

      // Encontrar el final del JSON
      const jsonBytes = rawDat.slice(jsonByteStart);
      const openChar = jsonBytes[0];
      const closeChar = openChar === 91 ? 93 : 125; // ']' = 93, '}' = 125

      let depth = 0, inStr = false, escaped = false;
      let jsonEnd = -1;

      for (let i = 0; i < jsonBytes.length; i++) {
        const b = jsonBytes[i];

        if (escaped) { escaped = false; continue; }
        if (b === 92 && inStr) { escaped = true; continue; } // '\' = 92
        if (b === 34) { inStr = !inStr; continue; } // '"' = 34
        if (inStr) continue;

        if (b === openChar) depth++;
        else if (b === closeChar) {
          depth--;
          if (depth === 0) {
            jsonEnd = i;
            break;
          }
        }
      }

      if (jsonEnd === -1) continue;

      const newJsonBytes = enc.encode(JSON.stringify(data));
      const oldEnd = jsonByteStart + jsonEnd + 1;

      // FIX-7: Los 2 bytes de longitud están en posición: idx + keyBytes.length + 1, +2
      // Estructura: [0x74] [len_hi] [len_lo] [JSON]
      const lengthBytePos = idx + keyBytes.length + 1;

      replacements.push({
        idx: jsonByteStart,
        oldStart: jsonByteStart,
        oldEnd,
        newJsonBytes,
        lengthBytePos
      });
      // Track this range to avoid overlapping findings
      foundRanges.push([idx, oldEnd]);
    }

    // PASO 2: Aplicar reemplazos de atrás hacia adelante
    // Ordenar por índice descendente
    replacements.sort((a, b) => b.oldStart - a.oldStart);

    let buf = new Uint8Array(rawDat);

    for (let i = 0; i < replacements.length; i++) {
      const rep = replacements[i];
      const newSize = rep.newJsonBytes.length;

      // FIX-8: No sumar offset acumulado — en orden descendente, cada reemplazo
      // usa posiciones correctas del buffer actual. El offset solo afecta reemplazos
      // DESPUÉS en el buffer original, pero vamos de atrás hacia adelante.
      const lengthPos = rep.lengthBytePos;
      const lengthHigh = (newSize >> 8) & 0xFF;
      const lengthLow = newSize & 0xFF;

      buf[lengthPos] = lengthHigh;
      buf[lengthPos + 1] = lengthLow;

      // Reemplazar el JSON
      const oldStart = rep.oldStart;
      const oldEnd = rep.oldEnd;

      const before = buf.slice(0, oldStart);
      const after = buf.slice(oldEnd);

      const newBuf = new Uint8Array(before.length + newSize + after.length);
      newBuf.set(before, 0);
      newBuf.set(rep.newJsonBytes, before.length);
      newBuf.set(after, before.length + newSize);

      buf = newBuf;
    }

    return buf;
  }

  // FIX-1: Colisión de prefijos prevenida por búsqueda longest-first + ocupiedRanges
  // FIX-9: El char después de la key debe ser 't' (marcador de tipo Java serialization)
  // Evita que 'hlfavor' matchee dentro de 'hlfavorRoute'
  /** Find key in text, skipping positions that overlap with already-found ranges */
  private findKeyIndex(text: string, key: string, occupiedRanges: [number, number][]): number {
    let start = 0;
    while (true) {
      const idx = text.indexOf(key, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied && text[idx + key.length] === 't') return idx;
      start = idx + 1;
    }
  }

  // FIX-6: Buscar key en bytes, evitando rangos ya encontrados
  // Evita encontrar "hlfeeds" dentro de "hlfeedsraid"
  private findKeyIndexInBytesWithExclusion(buf: Uint8Array, keyBytes: Uint8Array, occupiedRanges: [number, number][]): number {
    if (keyBytes.length === 0) return -1;

    let start = 0;
    while (true) {
      const idx = this.findKeyIndexInBytesFrom(buf, keyBytes, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied && buf[idx + keyBytes.length] === 0x74) return idx;
      start = idx + 1;
    }
  }

  private findKeyIndexInBytesFrom(buf: Uint8Array, keyBytes: Uint8Array, start: number): number {
    if (keyBytes.length === 0) return -1;

    outer: for (let i = start; i <= buf.length - keyBytes.length; i++) {
      for (let j = 0; j < keyBytes.length; j++) {
        if (buf[i + j] !== keyBytes[j]) continue outer;
      }
      return i;
    }

    return -1;
  }

  /** Find first [ or { within 50 chars (to skip binary prefix bytes after the key) */
  private findJsonStart(after: string): number {
    const window = after.slice(0, 50);
    const s1 = window.indexOf('['), s2 = window.indexOf('{');
    if (s1 === -1 && s2 === -1) return -1;
    return s1 !== -1 && (s2 === -1 || s1 < s2) ? s1 : s2;
  }

  private findJsonEnd(str: string, open: string): number {
    const close = open === '[' ? ']' : '}';
    let d = 0, inStr = false, escaped = false;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (escaped) { escaped = false; continue; }
      if (c === '\\' && inStr) { escaped = true; continue; }
      if (c === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (c === open) d++;
      else if (c === close) { d--; if (d === 0) return i; }
    }
    return -1;
  }
}

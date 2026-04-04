import { Injectable, signal, computed } from '@angular/core';
import { AppState, Fav, Feed, Raid, Quest } from '../models/state.model';

@Injectable({ providedIn: 'root' })
export class StateService {
  private _state = signal<AppState>({
    favs: [],
    feeds: [],
    raids: [],
    quests: [],
    rawDat: null,
  });

  readonly favs = computed(() => this._state().favs);
  readonly feeds = computed(() => this._state().feeds);
  readonly raids = computed(() => this._state().raids);
  readonly quests = computed(() => this._state().quests);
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

  setRawDat(dat: Uint8Array) { this._state.update(s => ({ ...s, rawDat: dat })); }

  saveLocal() {
    try {
      const s = this._state();
      localStorage.setItem('pgsharp_mgr', JSON.stringify({ favs: s.favs, feeds: s.feeds, raids: s.raids, quests: s.quests }));
    } catch {}
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem('pgsharp_mgr');
      if (raw) {
        const p = JSON.parse(raw);
        this._state.update(s => ({ ...s, favs: p.favs || [], feeds: p.feeds || [], raids: p.raids || [], quests: p.quests || [] }));
      }
    } catch {}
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

  exportDat(): Uint8Array | null {
    const rawDat = this._state().rawDat;
    if (!rawDat) return null;
    const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: false });
    let buf = new Uint8Array(rawDat);
    const s = this._state();
    // Longest first to avoid prefix collision on re-decode
    const sections = [
      { key: 'hlfeedsquest', data: s.quests }, { key: 'hlfeedsraid', data: s.raids },
      { key: 'hlfavor', data: s.favs }, { key: 'hlfeeds', data: s.feeds },
    ];
    for (const { key, data } of sections) {
      const text = dec.decode(buf);
      const idx = this.findKeyIndex(text, key, []);
      if (idx === -1) continue;
      const after = text.slice(idx + key.length);
      const jsonStart = this.findJsonStart(after);
      if (jsonStart === -1) continue;
      const js = after.slice(jsonStart);
      const end = this.findJsonEnd(js, js[0]);
      if (end === -1) continue;
      const oldBytes = enc.encode(js.slice(0, end + 1));
      const newBytes = enc.encode(JSON.stringify(data));
      const absStart = idx + key.length + jsonStart;
      const b = buf.slice(0, absStart), a = buf.slice(absStart + oldBytes.length);
      const m = new Uint8Array(b.length + newBytes.length + a.length);
      m.set(b); m.set(newBytes, b.length); m.set(a, b.length + newBytes.length);
      buf = m;
    }
    return buf;
  }

  /** Find key in text, skipping positions that overlap with already-found ranges */
  private findKeyIndex(text: string, key: string, occupiedRanges: [number, number][]): number {
    let start = 0;
    while (true) {
      const idx = text.indexOf(key, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied) return idx;
      start = idx + 1;
    }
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

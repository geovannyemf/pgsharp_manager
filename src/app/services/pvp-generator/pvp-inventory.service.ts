import { Injectable, computed, signal } from '@angular/core';

export type Liga = 'GL' | 'UL' | 'ML';

export interface InventoryEntry {
  name: string;
  rank?: number | null;
  atkIV?: number | null;
  defIV?: number | null;
  hpIV?: number | null;
  level?: number | null;
  cp?: number | null;
  evolutionChain?: number[] | null;
}

const STORAGE_KEY = 'pvp_inventory';

function load(): Record<string, InventoryEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function save(data: Record<string, InventoryEntry>) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { }
}

@Injectable({ providedIn: 'root' })
export class PvpInventoryService {
  readonly inventory = signal<Record<string, InventoryEntry>>(load());

  readonly countByLiga = computed(() => {
    const inv = this.inventory();
    const GL = Object.keys(inv).filter(k => k.endsWith('_GL')).length;
    const UL = Object.keys(inv).filter(k => k.endsWith('_UL')).length;
    const ML = Object.keys(inv).filter(k => k.endsWith('_ML')).length;
    return { GL, UL, ML, total: GL + UL + ML };
  });

  isOwned(dex: string, liga: Liga): boolean {
    return `${dex}_${liga}` in this.inventory();
  }

  ligsOwned(dex: string): Liga[] {
    return (['GL', 'UL', 'ML'] as Liga[]).filter(l => this.isOwned(dex, l));
  }

  bulkAdd(pairs: { dex: string; liga: Liga; entry: InventoryEntry }[]) {
    const next = { ...this.inventory() };
    for (const { dex, liga, entry } of pairs) {
      next[`${dex}_${liga}`] = entry;
    }
    this.inventory.set(next);
    save(next);
  }

  remove(key: string) {
    const next = { ...this.inventory() };
    delete next[key];
    this.inventory.set(next);
    save(next);
  }
}

import { Injectable, computed, signal } from '@angular/core';

export type Liga = 'GL' | 'UL' | 'ML';

interface InventoryEntry { name: string; }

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

  bulkAdd(pairs: { dex: string; liga: Liga; name: string }[]) {
    const next = { ...this.inventory() };
    for (const { dex, liga, name } of pairs) {
      next[`${dex}_${liga}`] = { name };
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

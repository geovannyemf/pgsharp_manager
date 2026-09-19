import { Injectable, signal } from '@angular/core';
import { PvpInventoryService, Liga, InventoryEntry } from './pvp-inventory.service';

@Injectable({ providedIn: 'root' })
export class PvpInvPopupService {
  readonly invDetailDex = signal<string | null>(null);
  readonly invDetailLiga = signal<Liga>('GL');

  constructor(private inventory: PvpInventoryService) {}

  openInvPopup(event: Event, dexPadded: string): void {
    event.preventDefault();
    event.stopPropagation();
    const firstLiga = this.inventory.ligsOwned(dexPadded)[0] ?? 'GL';
    this.invDetailLiga.set(firstLiga);
    this.invDetailDex.set(dexPadded);
  }

  closeInvPopup(): void {
    this.invDetailDex.set(null);
  }

  invEntry(): InventoryEntry | null {
    const dex = this.invDetailDex();
    if (!dex) return null;
    return this.inventory.getEntry(dex, this.invDetailLiga());
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PvpInventoryService, Liga } from '../../services/pvp-generator/pvp-inventory.service';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';

interface SelectedPokemon { dex: number; name: string; }
interface PreviewRow { dex: number; name: string; liga: Liga; isNew: boolean; }

type ModalTab = 'search' | 'import';
type ModalScreen = 'form' | 'preview';

const LIGAS: Liga[] = ['GL', 'UL', 'ML'];
const LIGA_LABELS: Record<Liga, string> = { GL: 'Gran Liga', UL: 'Ultra', ML: 'Master' };

@Component({
  selector: 'app-pvp-inventory',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './pvp-inventory.component.html',
  styleUrls: ['./pvp-inventory.component.css'],
})
export class PvpInventoryComponent {
  readonly svc = inject(PvpInventoryService);

  readonly counts = this.svc.countByLiga;

  showModal = signal(false);
  modalTab = signal<ModalTab>('search');
  modalScreen = signal<ModalScreen>('form');

  query = signal('');
  dropdownOpen = signal(false);
  selected = signal<SelectedPokemon[]>([]);
  selectedLigas = signal<Set<Liga>>(new Set());

  importText = signal('');

  previewRows = signal<PreviewRow[]>([]);

  filterQuery = signal('');
  filterLigas = signal<Set<Liga>>(new Set(LIGAS));

  readonly LIGAS = LIGAS;
  readonly LIGA_LABELS = LIGA_LABELS;

  readonly searchResults = computed(() => {
    const q = this.query();
    if (q.trim().length < 2) return [];
    return searchPokemon(q).slice(0, 20);
  });

  readonly recognizedFromImport = computed<SelectedPokemon[]>(() => {
    const text = this.importText();
    if (!text.trim()) return [];
    const names = text.split(',').map(s => s.trim()).filter(Boolean);
    const seen = new Set<number>();
    const result: SelectedPokemon[] = [];
    for (const raw of names) {
      const idx = POKEMON_NAMES.findIndex(n => n.toLowerCase() === raw.toLowerCase());
      if (idx !== -1 && !seen.has(idx + 1)) {
        seen.add(idx + 1);
        result.push({ dex: idx + 1, name: POKEMON_NAMES[idx] });
      }
    }
    return result;
  });

  readonly entryCount = computed(() => {
    const src = this.modalTab() === 'search' ? this.selected() : this.recognizedFromImport();
    return src.length * this.selectedLigas().size;
  });

  readonly canPreview = computed(() => {
    const src = this.modalTab() === 'search' ? this.selected() : this.recognizedFromImport();
    return src.length > 0 && this.selectedLigas().size > 0;
  });

  readonly groupedInventory = computed(() => {
    const inv = this.svc.inventory();
    const fq = this.filterQuery().toLowerCase();
    const fl = this.filterLigas();
    return LIGAS
      .filter(liga => fl.has(liga))
      .map(liga => {
        const rows = Object.entries(inv)
          .filter(([key, entry]) => {
            if (!key.endsWith(`_${liga}`)) return false;
            if (fq && !entry.name.toLowerCase().includes(fq)) return false;
            return true;
          })
          .map(([key, entry]) => {
            const dex = key.replace(`_${liga}`, '');
            return { key, dex, name: entry.name };
          });
        return { liga, rows };
      })
      .filter(g => g.rows.length > 0);
  });

  getName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `#${dex}`;
  }

  onQueryChange(val: string) {
    this.query.set(val);
    this.dropdownOpen.set(true);
  }

  onBlur() { setTimeout(() => this.dropdownOpen.set(false), 150); }

  selectFromDropdown(dex: number) {
    const name = this.getName(dex);
    this.query.set('');
    this.dropdownOpen.set(false);
    if (!this.selected().some(s => s.dex === dex)) {
      this.selected.update(p => [...p, { dex, name }]);
    }
  }

  removeSelected(dex: number) {
    this.selected.update(p => p.filter(s => s.dex !== dex));
  }

  removeFromImport(dex: number) {
    const current = this.importText();
    const names = current.split(',').map(s => s.trim()).filter(Boolean);
    const targetName = this.getName(dex).toLowerCase();
    const updated = names.filter(n => n.toLowerCase() !== targetName);
    this.importText.set(updated.join(', '));
  }

  toggleLiga(liga: Liga) {
    const s = new Set(this.selectedLigas());
    s.has(liga) ? s.delete(liga) : s.add(liga);
    this.selectedLigas.set(s);
  }

  toggleFilterLiga(liga: Liga) {
    const s = new Set(this.filterLigas());
    s.has(liga) ? s.delete(liga) : s.add(liga);
    this.filterLigas.set(s);
  }

  openModal() {
    this.showModal.set(true);
    this.modalTab.set('search');
    this.modalScreen.set('form');
    this.selected.set([]);
    this.selectedLigas.set(new Set());
    this.query.set('');
    this.importText.set('');
  }

  closeModal() { this.showModal.set(false); }

  goPreview() {
    const src = this.modalTab() === 'search' ? this.selected() : this.recognizedFromImport();
    const ligas = Array.from(this.selectedLigas());
    const rows: PreviewRow[] = [];
    for (const pkmn of src) {
      for (const liga of ligas) {
        rows.push({
          dex: pkmn.dex,
          name: pkmn.name,
          liga,
          isNew: !this.svc.isOwned(String(pkmn.dex).padStart(3, '0'), liga),
        });
      }
    }
    this.previewRows.set(rows);
    this.modalScreen.set('preview');
  }

  confirm() {
    const pairs = this.previewRows()
      .filter(r => r.isNew)
      .map(r => ({ dex: String(r.dex).padStart(3, '0'), liga: r.liga, name: r.name }));
    this.svc.bulkAdd(pairs);
    this.closeModal();
  }

  remove(key: string) { this.svc.remove(key); }

  newCount = computed(() => this.previewRows().filter(r => r.isNew).length);
  dupCount = computed(() => this.previewRows().filter(r => !r.isNew).length);
}

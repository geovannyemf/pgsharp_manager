import { Component, computed, inject, signal, ViewChild, ElementRef, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PvpInventoryService, Liga, InventoryEntry } from '../../services/pvp-generator/pvp-inventory.service';
import { PvpManualSearchService } from '../../services/pvp-generator/pvp-manual-search.service';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';
import { NotifService } from '../../services/notif.service';
import { ModalComponent } from '../../shared/modal.component';

interface SelectedPokemon { dex: number; name: string; }
type SortCol = 'name' | 'cp' | 'rank' | 'level';
type SortDir = 'asc' | 'desc';

const LIGAS: Liga[] = ['GL', 'UL', 'ML'];
const LIGA_LABELS: Record<Liga, string> = { GL: 'Gran Liga', UL: 'Ultra', ML: 'Master' };

@Component({
  selector: 'app-pvp-inventory',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './pvp-inventory.component.html',
  styleUrls: ['./pvp-inventory.component.css'],
})
export class PvpInventoryComponent implements OnChanges {
  @Input() highlightDex = '';
  @ViewChild('addTextarea') addTextareaRef?: ElementRef<HTMLTextAreaElement>;

  readonly svc = inject(PvpInventoryService);
  readonly manualSearch = inject(PvpManualSearchService);
  readonly counts = this.svc.countByLiga;
  private readonly notif = inject(NotifService);

  readonly LIGAS = LIGAS;
  readonly LIGA_LABELS = LIGA_LABELS;

  // Add form — textarea acumula nombres separados por coma
  addText = signal('');
  dropdownOpen = signal(false);
  dropdownIndex = signal(-1);
  selectedLigas = signal<Set<Liga>>(new Set(['GL']));
  sortCol = signal<SortCol>('name');
  sortDir = signal<SortDir>('asc');


  // Ultimo token activo (despues de la ultima coma)
  readonly activeToken = computed(() => {
    const parts = this.addText().split(',');
    return parts[parts.length - 1].trim();
  });

  readonly searchResults = computed(() => {
    const token = this.activeToken();
    if (token.length < 2) return [];
    return searchPokemon(token).slice(0, 8);
  });

  // Pokemon reconocidos del textarea (para contar entradas)
  readonly recognizedPokemon = computed<SelectedPokemon[]>(() => {
    const text = this.addText();
    if (!text.trim()) return [];
    const seen = new Set<number>();
    const result: SelectedPokemon[] = [];
    for (const raw of text.split(',').map(s => s.trim()).filter(Boolean)) {
      const idx = POKEMON_NAMES.findIndex(n => n.toLowerCase() === raw.toLowerCase());
      if (idx !== -1 && !seen.has(idx + 1)) {
        seen.add(idx + 1);
        result.push({ dex: idx + 1, name: POKEMON_NAMES[idx] });
      }
    }
    return result;
  });

  readonly unrecognizedTokens = computed<string[]>(() => {
    const text = this.addText();
    if (!text.trim()) return [];
    return text.split(',').map(s => s.trim()).filter(s => {
      if (!s) return false;
      return POKEMON_NAMES.findIndex(n => n.toLowerCase() === s.toLowerCase()) === -1;
    });
  });

  readonly previewRows = computed<{ name: string; liga: Liga; isNew: boolean }[]>(() => {
    const pokemon = this.recognizedPokemon();
    const ligas = [...this.selectedLigas()] as Liga[];
    if (!pokemon.length || !ligas.length) return [];
    return pokemon.flatMap(p =>
      ligas.map(liga => ({
        name: p.name,
        liga,
        isNew: !this.svc.isOwned(String(p.dex).padStart(3, '0'), liga),
      }))
    );
  });

  readonly entryCount = computed(() => this.recognizedPokemon().length * this.selectedLigas().size);
  readonly canAdd = computed(() => this.recognizedPokemon().length > 0 && this.selectedLigas().size > 0);

  sortBy(col: SortCol) {
    if (this.sortCol() === col) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortCol.set(col);
      this.sortDir.set('asc');
    }
  }

  readonly groupedInventory = computed(() => {
    const inv = this.svc.inventory();
    const col = this.sortCol();
    const dir = this.sortDir();
    const cmp = (a: any, b: any) => {
      const av = a[col] ?? (col === 'name' ? '' : Infinity);
      const bv = b[col] ?? (col === 'name' ? '' : Infinity);
      return av < bv ? -1 : av > bv ? 1 : 0;
    };
    return LIGAS
      .map(liga => {
        const rows = Object.entries(inv)
          .filter(([key]) => key.endsWith(`_${liga}`))
          .map(([key, entry]) => ({
            key,
            dex: key.replace(`_${liga}`, ''),
            name: entry.name,
            rank: entry.rank ?? null,
            atkIV: entry.atkIV ?? null,
            defIV: entry.defIV ?? null,
            hpIV: entry.hpIV ?? null,
            level: entry.level ?? null,
            cp: entry.cp ?? null,
            evolutionChain: entry.evolutionChain ?? [],
          }))
          .sort((a, b) => dir === 'asc' ? cmp(a, b) : cmp(b, a));
        return { liga, rows };
      })
      .filter(g => g.rows.length > 0);
  });

  getName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `#${dex}`;
  }

  ngOnChanges() {
    if (!this.highlightDex) return;
    setTimeout(() => {
      document.getElementById(`inv-${this.highlightDex}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }

  onTextareaInput(val: string) {
    this.addText.set(val);
    this.dropdownOpen.set(true);
    this.dropdownIndex.set(-1);
  }

  onTextareaBlur() {
    setTimeout(() => {
      this.dropdownOpen.set(false);
      this.dropdownIndex.set(-1);
    }, 150);
  }

  onTextareaFocus() {
    if (this.activeToken().length >= 2) this.dropdownOpen.set(true);
  }

  onKeydown(event: KeyboardEvent) {
    const results = this.searchResults();
    if (!this.dropdownOpen() || results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.dropdownIndex.set(Math.min(this.dropdownIndex() + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.dropdownIndex.set(Math.max(this.dropdownIndex() - 1, -1));
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      const idx = this.dropdownIndex();
      if (idx >= 0 && results[idx] !== undefined) {
        event.preventDefault();
        this.selectSuggestion(results[idx]);
      }
    } else if (event.key === 'Escape') {
      this.dropdownOpen.set(false);
    }
  }

  selectSuggestion(dex: number) {
    const name = this.getName(dex);
    const current = this.addText();
    const parts = current.split(',');
    parts[parts.length - 1] = name;
    const next = parts.join(', ') + ', ';
    this.addText.set(next);
    this.dropdownOpen.set(false);
    this.dropdownIndex.set(-1);
    // Mover cursor al final
    setTimeout(() => {
      const el = this.addTextareaRef?.nativeElement;
      if (el) { el.selectionStart = el.selectionEnd = next.length; el.focus(); }
    }, 0);
  }

  toggleLiga(liga: Liga) {
    const s = new Set(this.selectedLigas());
    if (s.has(liga) && s.size === 1) return;
    s.has(liga) ? s.delete(liga) : s.add(liga);
    this.selectedLigas.set(s);
  }

  async addToInventory() {
    if (!this.canAdd()) return;
    const pairs: { dex: string; liga: Liga; entry: InventoryEntry }[] = [];
    const ligasSet = this.selectedLigas();

    for (const pkmn of this.recognizedPokemon()) {
      const dex = String(pkmn.dex).padStart(3, '0');
      const targetLigas = ([...ligasSet] as Liga[]).filter(l => !this.svc.isOwned(dex, l));
      if (!targetLigas.length) continue;

      // Obtener datos enriquecidos una vez por pokemon
      let feeds: Awaited<ReturnType<PvpManualSearchService['searchPokemonForFeeds']>> = [];
      try {
        feeds = await this.manualSearch.searchPokemonForFeeds(pkmn.name, pkmn.dex, new Set(targetLigas));
      } catch { /* fallo de red: persiste con null */ }

      for (const liga of targetLigas) {
        const feed = feeds.find(f => f.dex === pkmn.dex && f.league === liga);
        const entry: InventoryEntry = {
          name: pkmn.name,
          rank: feed?.rank ?? null,
          atkIV: feed?.feedData?.minAtk ?? null,
          defIV: feed?.feedData?.minDef ?? null,
          hpIV: feed?.feedData?.minSta ?? null,
          level: feed?.feedData?.lvmax ?? null,
          cp: feed?.cp ?? null,
          evolutionChain: feed ? (feed.feedData.pokemons as number[]) : null,
        };
        pairs.push({ dex, liga, entry });
      }
    }

    this.svc.bulkAdd(pairs);
    this.addText.set('');
    // No resetear ligas -- persiste la seleccion; fallback a GL si quedara vacia
    this.dropdownOpen.set(false);
  }

  remove(key: string) { this.svc.remove(key); }

  pasteOpen = signal(false);
  pasteText = '';

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: Record<string, InventoryEntry>;
    try { parsed = JSON.parse(this.pasteText.trim()); } catch { this.notif.show('JSON invalido', false); return; }
    if (typeof parsed !== 'object' || Array.isArray(parsed)) { this.notif.show('Debe ser un objeto Record', false); return; }
    this.svc.importEntries(parsed, append);
    this.pasteOpen.set(false);
    const count = Object.keys(parsed).length;
    this.notif.show(count + ' entradas ' + (append ? 'agregadas' : 'importadas'));
  }

  doExport() {
    const data = this.svc.exportEntries();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'inventario.json';
    a.click();
    this.notif.show(Object.keys(data).length + ' entradas exportadas');
  }
}

import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { POKEMON_NAMES, searchPokemon } from '../data/pokemon.data';

@Component({
  selector: 'app-pokemon-picker',
  imports: [FormsModule],
  template: `
    <div style="display: flex; flex-direction: column; gap: 8px;">
      <!-- Search input -->
      <div class="search-wrap" style="margin-bottom: 0;">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          [(ngModel)]="searchQuery"
          placeholder="Buscar por nombre (ej: Riolu, Pikachu...)"
          (focus)="isOpen.set(true)"
          (blur)="onBlur()"
        >
      </div>

      <!-- Selected Pokemon as chips -->
      @if (selected().length > 0) {
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px;">
          @for (id of selected(); track id) {
            <span class="tag tag-blue" style="padding: 6px 10px; display: flex; align-items: center; gap: 6px;">
              #{{ id }} {{ getPokemonName(id) }}
              <span style="cursor: pointer; font-weight: bold;" (click)="removeId(id)">✕</span>
            </span>
          }
        </div>
      }

      <!-- Dropdown with search results -->
      @if (isOpen() && searchResults().length > 0) {
        <div style="border: 1px solid var(--border); border-radius: 8px; background: var(--surface); max-height: 200px; overflow-y: auto; z-index: 100; position: relative;">
          @for (id of searchResults(); track id) {
            <div
              style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; user-select: none;"
              (mousedown)="toggleId(id)"
              [style.background]="selected().includes(id) ? 'var(--surface2)' : 'inherit'"
            >
              <input
                type="checkbox"
                [checked]="selected().includes(id)"
                style="cursor: pointer; pointer-events: none;"
                tabindex="-1"
              >
              <span style="flex: 1;">
                <span style="color: var(--muted); font-family: var(--mono); font-size: 11px;">#{{ id }}</span>
                <span style="margin-left: 8px;">{{ getPokemonName(id) }}</span>
              </span>
            </div>
          }
        </div>
      }

      @if (isOpen() && searchQuery() && searchResults().length === 0) {
        <div style="padding: 10px 12px; color: var(--muted); font-size: 13px;">
          No se encontraron Pokemon con "{{ searchQuery() }}"
        </div>
      }
    </div>
  `,
})
export class PokemonPickerComponent {
  searchQuery = signal('');
  selected = signal<number[]>([]);
  isOpen = signal(false);

  readonly searchResults = computed(() => {
    const q = this.searchQuery();
    if (!q.trim()) return [];
    return searchPokemon(q).slice(0, 20);
  });

  getPokemonName(id: number) {
    if (id < 1 || id > POKEMON_NAMES.length) return `Pokemon #${id}`;
    return POKEMON_NAMES[id - 1];
  }

  toggleId(id: number) {
    const sel = this.selected();
    const idx = sel.indexOf(id);
    if (idx >= 0) {
      this.selected.set(sel.filter((_, i) => i !== idx));
    } else {
      this.selected.set([...sel, id]);
    }
  }

  removeId(id: number) {
    this.selected.set(this.selected().filter(x => x !== id));
  }

  onBlur() {
    setTimeout(() => this.isOpen.set(false), 100);
  }
}

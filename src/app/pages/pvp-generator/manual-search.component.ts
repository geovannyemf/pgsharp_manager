import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';
import { PvpManualSearchService, ManualFeed } from '../../services/pvp-generator/pvp-manual-search.service';
import { StateService } from '../../services/state.service';
import { NotifService } from '../../services/notif.service';

@Component({
  selector: 'app-manual-search',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="manual-search">

      <!-- Search field -->
      <div class="search-section">
        <div class="search-wrap" style="position:relative">
          <span class="search-icon">&#128270;</span>
          <input
            type="text"
            [ngModel]="query()"
            (ngModelChange)="onQueryChange($event)"
            placeholder="Buscar Pokemon... ej: Tyranitar, Altaria"
            (focus)="dropdownOpen.set(true)"
            (blur)="onBlur()"
            [disabled]="isLoading()"
          >
        </div>

        <!-- Dropdown -->
        @if (dropdownOpen() && searchResults().length > 0) {
          <div class="manual-dropdown">
            @for (dex of searchResults(); track dex) {
              <div
                class="manual-dropdown-item"
                (mousedown)="selectPokemon(dex)"
              >
                <span class="dex-num">#{{ dex }}</span>
                <span>{{ getName(dex) }}</span>
              </div>
            }
          </div>
        }

        @if (dropdownOpen() && query().length > 0 && searchResults().length === 0) {
          <div class="manual-dropdown">
            <div class="manual-dropdown-empty">No se encontraron Pokemon con "{{ query() }}"</div>
          </div>
        }
      </div>

      <!-- Loading -->
      @if (isLoading()) {
        <div class="manual-loading">Obteniendo rankings GL y UL...</div>
      }

      <!-- Pending feeds list -->
      @if (pendingFeeds().length > 0) {
        <div class="manual-pending">
          <div class="manual-pending-header">
            <span class="manual-pending-label">Feeds a agregar</span>
            <span class="manual-pending-count">{{ pendingFeeds().length }} feeds</span>
          </div>

          @for (group of groupedFeeds(); track group.name) {
            <div class="manual-group-label">{{ group.name }}</div>
            @for (feed of group.feeds; track feed.feedData.name) {
              <div class="manual-feed-row">
                <span class="manual-badge" [class.badge-gl]="feed.league === 'GL'" [class.badge-ul]="feed.league === 'UL'">
                  {{ feed.league }}
                </span>
                <span class="manual-feed-name">{{ feed.feedData.name }}</span>
                <span class="manual-evo-chain">{{ feed.evolutionChain.join(' · ') }}</span>
                <button class="manual-remove-btn" (click)="removeFeed(feed)">&#10005;</button>
              </div>
            }
          }
        </div>
      } @else if (!isLoading()) {
        <div class="manual-empty">
          <div style="font-size:28px;opacity:0.4;margin-bottom:8px">&#128049;</div>
          <div>Busca un Pokemon para generar sus feeds GL y UL</div>
        </div>
      }

      <!-- Actions -->
      @if (pendingFeeds().length > 0) {
        <div class="manual-actions">
          <button class="btn btn-accent" (click)="addToFeeds()">Agregar a Feeds</button>
          <button class="btn" (click)="clearList()">Limpiar lista</button>
          <span class="manual-feeds-count">{{ pendingFeeds().length }} feeds listos</span>
        </div>
      }

    </div>
  `,
})
export class ManualSearchComponent {
  private readonly manualSearch = inject(PvpManualSearchService);
  private readonly state = inject(StateService);
  private readonly notif = inject(NotifService);

  query = signal('');
  dropdownOpen = signal(false);
  isLoading = signal(false);
  pendingFeeds = signal<ManualFeed[]>([]);

  readonly searchResults = computed(() => {
    const q = this.query();
    if (q.trim().length < 2) return [];
    return searchPokemon(q).slice(0, 20);
  });

  readonly groupedFeeds = computed(() => {
    const map = new Map<string, ManualFeed[]>();
    for (const f of this.pendingFeeds()) {
      const existing = map.get(f.pokemonName) ?? [];
      map.set(f.pokemonName, [...existing, f]);
    }
    return Array.from(map.entries()).map(([name, feeds]) => ({ name, feeds }));
  });

  getName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `Pokemon #${dex}`;
  }

  onQueryChange(val: string) {
    this.query.set(val);
    this.dropdownOpen.set(true);
  }

  onBlur() {
    setTimeout(() => this.dropdownOpen.set(false), 150);
  }

  async selectPokemon(dex: number) {
    const name = this.getName(dex);
    this.query.set('');
    this.dropdownOpen.set(false);
    this.isLoading.set(true);
    try {
      const feeds = await this.manualSearch.searchPokemonForFeeds(name, dex);
      this.pendingFeeds.update(prev => [...prev, ...feeds]);
    } catch {
      this.notif.show('Error al obtener rankings para ' + name, false);
    } finally {
      this.isLoading.set(false);
    }
  }

  removeFeed(feed: ManualFeed) {
    this.pendingFeeds.update(prev =>
      prev.filter(f => f.feedData.name !== feed.feedData.name)
    );
  }

  clearList() {
    this.pendingFeeds.set([]);
  }

  addToFeeds() {
    const feeds = this.pendingFeeds();
    if (feeds.length === 0) return;
    feeds.forEach(f => {
      this.state.addFeed({
        name: f.feedData.name,
        pokemons: f.feedData.pokemons as number[],
        checkAll: false,
        level: f.feedData.level,
        lvmax: f.feedData.lvmax,
        minIV: 0,
        maxIV: 100,
        onlyShiny: false,
        attrMode: 1,
        minatk: f.feedData.minAtk,
        maxatk: f.feedData.maxAtk,
        mindef: f.feedData.minDef,
        maxdef: f.feedData.maxDef,
        minsta: f.feedData.minSta,
        maxsta: f.feedData.maxSta,
        gender: 0,
        form: 0,
        size: 0,
        notif: true,
        distance: 0,
        priority: 0,
        shiny: false,
        sortValue: 0,
        sortDirection: 0,
      });
    });
    this.notif.show(`${feeds.length} feeds agregados`);
    this.pendingFeeds.set([]);
  }
}

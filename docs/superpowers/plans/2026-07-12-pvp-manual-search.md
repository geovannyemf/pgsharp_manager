# PVP Manual Pokemon Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar tab "Busqueda Manual" en PVP Generator que permite buscar cualquier Pokemon, generar sus feeds Rank 1 GL+UL con pre-evoluciones, y agregarlos al StateService.

**Architecture:** Nuevo servicio `PvpManualSearchService` encapsula el fetch de rankings GL+UL y la construccion de feeds. Nuevo componente `ManualSearchComponent` maneja el autocomplete y la lista acumulativa. `PvpGeneratorComponent` agrega un tab switcher con signal `activeTab`.

**Tech Stack:** Angular 17+ standalone components, signals, `PvpApiService` existente (con cache), `searchPokemon()` de `pokemon.data.ts`, `StateService.addFeed()`.

## Global Constraints

- Angular standalone components — siempre declarar `imports: []` en el decorador
- Signals para todo estado local — no usar `BehaviorSubject` ni propiedades mutables simples
- No modificar `pvp-exporter.service.ts`, `pvp-rankings.service.ts`, `pvp-ranking.model.ts` ni servicios existentes de PVP
- Solo GL (1500 CP) y UL (2500 CP) — ML y Little Cup excluidos de busqueda manual
- Pre-evoluciones via `evolutionChainDexes` que ya devuelve `PvpApiService.getLeagueRankings()`
- Nomenclatura de feed: `{Pokemon} GL Rank {N}` / `{Pokemon} UL Rank {N}` — igual que exporter existente
- `topN=500` en el fetch para maximizar cobertura de Pokemon en rankings

---

### Task 1: PvpManualSearchService

**Files:**
- Create: `src/app/services/pvp-generator/pvp-manual-search.service.ts`

**Interfaces:**
- Consumes: `PvpApiService.getLeagueRankings(cup, cpLimit, topN)` — ya existe
- Produces:
  ```typescript
  interface ManualFeed {
    pokemonName: string;
    league: 'GL' | 'UL';
    rank: number;
    evolutionChain: number[];
    feedData: {
      name: string;
      pokemons: (string | number)[];
      minAtk: number; maxAtk: number;
      minDef: number; maxDef: number;
      minSta: number; maxSta: number;
      level: number;
      lvmax: number;
      notif: boolean;
    };
  }

  // Metodo publico:
  searchPokemonForFeeds(speciesName: string, dexNumber: number): Promise<ManualFeed[]>
  ```

- [ ] **Step 1: Crear el servicio con la interfaz ManualFeed**

```typescript
// src/app/services/pvp-generator/pvp-manual-search.service.ts
import { Injectable, inject } from '@angular/core';
import { PvpApiService } from './pvp-api.service';

export interface ManualFeed {
  pokemonName: string;
  league: 'GL' | 'UL';
  rank: number;
  evolutionChain: number[];
  feedData: {
    name: string;
    pokemons: (string | number)[];
    minAtk: number; maxAtk: number;
    minDef: number; maxDef: number;
    minSta: number; maxSta: number;
    level: number;
    lvmax: number;
    notif: boolean;
  };
}

const LEAGUES: { key: 'GL' | 'UL'; cup: string; cp: number }[] = [
  { key: 'GL', cup: 'great', cp: 1500 },
  { key: 'UL', cup: 'ultra', cp: 2500 },
];

@Injectable({ providedIn: 'root' })
export class PvpManualSearchService {
  private api = inject(PvpApiService);

  async searchPokemonForFeeds(speciesName: string, dexNumber: number): Promise<ManualFeed[]> {
    const nameNorm = speciesName.toLowerCase();

    const [glResults, ulResults] = await Promise.all(
      LEAGUES.map(l => this.api.getLeagueRankings(l.cup, l.cp, 500).catch(() => []))
    );

    const leagueResults = [
      { league: LEAGUES[0], results: glResults },
      { league: LEAGUES[1], results: ulResults },
    ];

    const feeds: ManualFeed[] = [];

    for (const { league, results } of leagueResults) {
      const match = results.find(r =>
        String(r.speciesId).toLowerCase() === nameNorm ||
        r.speciesName?.toLowerCase() === nameNorm
      );

      const rank = match ? (match.scores?.[0]?.rank ?? 1) : 0;
      const evolutionChain: number[] = match?.evolutionChainDexes?.length
        ? match.evolutionChainDexes
        : dexNumber ? [dexNumber] : [];

      feeds.push({
        pokemonName: speciesName,
        league: league.key,
        rank,
        evolutionChain,
        feedData: {
          name: `${speciesName} ${league.key} Rank ${rank || '?'}`,
          pokemons: evolutionChain.length ? evolutionChain : [dexNumber],
          minAtk: match?.baseAtk ?? 0,
          maxAtk: match?.baseAtk ?? 15,
          minDef: match?.baseDef ?? 0,
          maxDef: match?.baseDef ?? 15,
          minSta: match?.baseHp ?? 0,
          maxSta: match?.baseHp ?? 15,
          level: 1,
          lvmax: match?.level ?? 40,
          notif: true,
        },
      });
    }

    return feeds;
  }
}
```

- [ ] **Step 2: Verificar que compila**

```bash
cd "c:/Workspace/Angular/pgsharp_manager"
npx tsc --noEmit 2>&1 | head -30
```

Esperado: 0 errores relacionados con el nuevo servicio.

- [ ] **Step 3: Commit**

```bash
git add src/app/services/pvp-generator/pvp-manual-search.service.ts
git commit -m "feat(us-015): add PvpManualSearchService"
```

---

### Task 2: ManualSearchComponent

**Files:**
- Create: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Consumes:
  - `searchPokemon(query: string): number[]` de `pokemon.data.ts` — devuelve dex numbers
  - `POKEMON_NAMES: string[]` de `pokemon.data.ts` — para obtener nombre desde dex
  - `PvpManualSearchService.searchPokemonForFeeds(speciesName, dex): Promise<ManualFeed[]>`
  - `StateService.addFeed(feed: Feed): void`
  - `NotifService.show(msg: string, success?: boolean): void`
- Produces: `selector: 'app-manual-search'` — usado en Task 3

- [ ] **Step 1: Crear ManualSearchComponent**

```typescript
// src/app/pages/pvp-generator/manual-search.component.ts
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
            [(ngModel)]="query"
            placeholder="Buscar Pokemon... ej: Tyranitar, Altaria"
            (ngModelChange)="onQueryChange($event)"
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
```

- [ ] **Step 2: Verificar que compila**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Esperado: 0 errores.

- [ ] **Step 3: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-015): add ManualSearchComponent"
```

---

### Task 3: Tab switcher en PvpGeneratorComponent + estilos

**Files:**
- Modify: `src/app/pages/pvp-generator/pvp-generator.component.ts`
- Modify: `src/app/pages/pvp-generator/pvp-generator.component.html`
- Modify: `src/app/pages/pvp-generator/pvp-generator.component.css` (agregar estilos del componente manual y tabs)

**Interfaces:**
- Consumes: `ManualSearchComponent` (selector `app-manual-search`) de Task 2
- Produces: app funcional con dos tabs operativas

- [ ] **Step 1: Agregar signal activeTab e importar ManualSearchComponent en el TS**

En `pvp-generator.component.ts`, agregar al inicio de la clase y en imports:

```typescript
// Agregar import al inicio del archivo:
import { ManualSearchComponent } from './manual-search.component';

// En el decorador @Component, agregar a imports[]:
ManualSearchComponent,

// En la clase PvpGeneratorComponent, agregar signal:
activeTab = signal<'generator' | 'manual'>('generator');
```

El bloque `imports` del decorador queda:
```typescript
imports: [
  CommonModule,
  FormsModule,
  HeaderComponent,
  LeagueSelectorComponent,
  OptionsFormComponent,
  ProgressIndicatorComponent,
  ResultsTableComponent,
  JsonOutputComponent,
  ManualSearchComponent,
],
```

- [ ] **Step 2: Agregar tab switcher en el HTML**

Reemplazar el contenido de `pvp-generator.component.html` con:

```html
<div class="pvp-generator-container">
  <app-header></app-header>

  <!-- Tab switcher -->
  <div class="pvp-tabs">
    <button
      class="pvp-tab"
      [class.pvp-tab--active]="activeTab() === 'generator'"
      (click)="activeTab.set('generator')"
    >
      Generador de ligas
    </button>
    <button
      class="pvp-tab"
      [class.pvp-tab--active]="activeTab() === 'manual'"
      (click)="activeTab.set('manual')"
    >
      Busqueda manual
    </button>
  </div>

  <!-- Tab: Generador -->
  @if (activeTab() === 'generator') {
    <app-league-selector
      [cups]="cups()"
      [selectedLeagues]="selectedLeagues()"
      (leagueToggled)="toggleLeague($event)"
    ></app-league-selector>
    <app-options-form
      [isLoading]="isLoading()"
      (fetch)="fetchRankings($event.topN)"
    ></app-options-form>
    <app-progress-indicator
      [progressPercent]="progressPercent()"
      [logEntries]="progressLog()"
      [visible]="isLoading()"
    ></app-progress-indicator>
    <app-results-table
      [rankings]="currentTableRankings()"
      [league]="currentLeague()"
      (rankingsEnriched)="onRankingsEnriched($event)"
    ></app-results-table>
    <app-json-output
      #jsonOutput
      [jsonData]="currentJsonData()"
      (addToFeeds)="onAddToFeeds()"
    ></app-json-output>
  }

  <!-- Tab: Busqueda manual -->
  @if (activeTab() === 'manual') {
    <app-manual-search></app-manual-search>
  }
</div>
```

- [ ] **Step 3: Agregar estilos de tabs y del componente manual en pvp-generator.component.css**

Abrir `pvp-generator.component.css` y agregar al final:

```css
/* --- Tabs --- */
.pvp-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}

.pvp-tab {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s;
  margin-bottom: -1px;
}

.pvp-tab:hover { color: var(--text); }

.pvp-tab--active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

/* --- Manual search component --- */
.manual-search {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-section {
  position: relative;
}

.manual-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0; right: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  max-height: 220px;
  overflow-y: auto;
  z-index: 100;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}

.manual-dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.manual-dropdown-item:last-child { border-bottom: none; }
.manual-dropdown-item:hover { background: var(--surface2); color: var(--accent); }

.manual-dropdown-empty {
  padding: 12px 14px;
  font-size: 13px;
  color: var(--muted);
}

.dex-num {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  min-width: 36px;
}

.manual-loading {
  font-size: 13px;
  color: var(--muted);
  padding: 8px 0;
}

.manual-empty {
  text-align: center;
  padding: 32px 16px;
  color: var(--muted);
  font-size: 13px;
  border: 1px dashed var(--border);
  border-radius: 8px;
}

.manual-pending-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.manual-pending-label {
  font-size: 11px;
  font-family: var(--mono);
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--muted);
}

.manual-pending-count {
  background: var(--accent-soft, rgba(108,99,255,0.12));
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 20px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 600;
}

.manual-group-label {
  font-size: 11px;
  color: var(--muted);
  font-family: var(--mono);
  padding: 6px 2px 4px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 6px;
  margin-top: 8px;
}

.manual-group-label:first-of-type { margin-top: 0; }

.manual-feed-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 6px;
}

.manual-badge {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 3px 8px;
  border-radius: 5px;
  flex-shrink: 0;
}

.badge-gl {
  background: rgba(62,207,142,0.12);
  color: #3ecf8e;
  border: 1px solid #3ecf8e;
}

.badge-ul {
  background: var(--accent-soft, rgba(108,99,255,0.12));
  color: var(--accent);
  border: 1px solid var(--accent);
}

.manual-feed-name {
  flex: 1;
  font-size: 13px;
}

.manual-evo-chain {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  flex-shrink: 0;
}

.manual-remove-btn {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 13px;
  padding: 2px 4px;
  border-radius: 4px;
  flex-shrink: 0;
  transition: color 0.1s;
}

.manual-remove-btn:hover { color: #ef4444; }

.manual-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  padding-top: 4px;
  border-top: 1px solid var(--border);
}

.manual-feeds-count {
  margin-left: auto;
  font-size: 12px;
  color: var(--muted);
}
```

- [ ] **Step 4: Verificar que compila**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Esperado: 0 errores.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/pvp-generator/pvp-generator.component.ts \
        src/app/pages/pvp-generator/pvp-generator.component.html \
        src/app/pages/pvp-generator/pvp-generator.component.css
git commit -m "feat(us-015): add tab switcher and manual search styles"
```

---

### Task 4: Fix de matcheo especiesId en el servicio + verificacion end-to-end

El `speciesId` en PVPoke es un string tipo `"tyranitar"` (lowercase, sin espacios). El nombre del POKEMON_NAMES es `"Tyranitar"`. Hay que asegurar el matcheo correcto y verificar el flujo completo en el browser.

**Files:**
- Modify: `src/app/services/pvp-generator/pvp-manual-search.service.ts`

- [ ] **Step 1: Revisar el matcheo — asegurar que cubre speciesId estilo PVPoke**

En `pvp-manual-search.service.ts`, la logica de busqueda actual es:

```typescript
const match = results.find(r =>
  String(r.speciesId).toLowerCase() === nameNorm ||
  r.speciesName?.toLowerCase() === nameNorm
);
```

`nameNorm` viene de `speciesName.toLowerCase()` (ej: `"tyranitar"`).
`r.speciesId` en PVPoke es `"tyranitar"` (lowercase sin espacios).
`r.speciesName` es el nombre legible (`"Tyranitar"`).

Esto es correcto — no hay cambio de codigo en este paso. Confirmar leyendo el archivo actual:

```bash
cat "src/app/services/pvp-generator/pvp-manual-search.service.ts"
```

- [ ] **Step 2: Levantar la app**

```bash
ng serve
```

Navegar a `http://localhost:4200` y abrir el PVP Generator.

- [ ] **Step 3: Verificar tab switcher**

- Confirmar que aparecen dos tabs: "Generador de ligas" y "Busqueda manual"
- Click en "Busqueda manual" → aparece el area vacia con el campo de busqueda
- Click en "Generador de ligas" → vuelve la vista original sin regresiones

- [ ] **Step 4: Verificar flujo Altaria**

1. En tab "Busqueda manual", escribir "alta" en el campo
2. Confirmar que el dropdown muestra Altaria (#334) entre los resultados
3. Click en Altaria
4. Confirmar que aparecen 2 feeds en la lista:
   - `[GL] Altaria GL Rank X` con cadena que incluye Swablu y Altaria
   - `[UL] Altaria UL Rank Y` con la misma cadena
5. Confirmar que la cadena de evoluciones muestra numeros dex (no nombres) — eso es lo que devuelve `evolutionChainDexes`

- [ ] **Step 5: Verificar flujo acumulativo**

1. Sin limpiar la lista, buscar "tyranitar"
2. Seleccionar Tyranitar (#248)
3. Confirmar que la lista acumula 4 feeds totales (2 de Altaria + 2 de Tyranitar)
4. Grupo "Altaria" y grupo "Tyranitar" visibles por separado

- [ ] **Step 6: Verificar X y limpiar**

1. Click X en el feed UL de Altaria → queda 3 feeds
2. Click "Limpiar lista" → lista vacia, vuelve estado inicial

- [ ] **Step 7: Verificar Agregar a Feeds**

1. Agregar Altaria de nuevo (2 feeds)
2. Click "Agregar a Feeds"
3. Ir a pagina Feeds (`/feeds`)
4. Confirmar que los 2 feeds de Altaria aparecen en la tabla
5. Confirmar que tienen la cadena evolutiva correcta en la columna Pokemon

- [ ] **Step 8: Commit final**

```bash
git add -A
git commit -m "feat(us-015): manual pokemon search tab complete — GL+UL feeds with evo chain"
```

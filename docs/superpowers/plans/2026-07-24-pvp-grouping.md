# PVP Grouping Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar un selector multi-criterio (Liga / Distancia / Pokemon) que reagrupa la lista de manual-search y la tabla de resultados usando jerarquia Liga > Distancia > Pokemon.

**Architecture:** Se reemplaza el `groupedFeeds` computed existente en `manual-search` con uno nuevo que respeta los toggles activos. En `results-table` se agrega la misma logica de agrupamiento sobre `mockData`. Ambos componentes usan un `groupBy = signal<Set<'liga'|'dist'|'pkmn'>>` local y un `computed` que devuelve `GroupedBlock[]`. Los headers de grupo son colapsables via un `Set<string>` de keys colapsadas.

**Tech Stack:** Angular 17+ standalone components, signals/computed (@angular/core), template `@for` / `@if`, CSS inline (patron existente).

## Global Constraints

- No crear nuevos servicios ni archivos; todo va inline en los 2 componentes existentes.
- Reutilizar clases CSS existentes: `.league-chip`, `.chip-gl`, `.chip-ul`, `.chip-ml`, `.chip-dist-active`, `.inactive`.
- Jerarquia de agrupamiento fija: Liga > Distancia > Pokemon.
- Sin agrupamiento activo = lista plana (comportamiento actual preservado).
- No tocar feeds favoritos (`StateService`), solo la vista previa de manual-search y results-table.
- No animar el colapso (YAGNI).
- Compilacion debe pasar (`ng build`) antes de commit.

---

### Task 1: Logica de agrupamiento en manual-search

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Produces:
  - `type GroupCriterion = 'liga' | 'dist' | 'pkmn'`
  - `interface GroupBlock { key: string; label: string; rows: { feed: ManualFeed; dist: number; label: string }[] }`
  - `groupBy = signal<Set<GroupCriterion>>(new Set())`
  - `collapsedGroups = signal<Set<string>>(new Set())`
  - `groupedBlocks = computed(() => GroupBlock[])`
  - `toggleGroupBy(c: GroupCriterion): void`
  - `toggleCollapse(key: string): void`
  - `isCollapsed(key: string): boolean`

- [ ] **Step 1: Agregar tipos y signals de agrupamiento**

En `manual-search.component.ts`, despues de la linea `isAnalyzing = signal(false);` (~linea 563), agregar:

```typescript
type GroupCriterion = 'liga' | 'dist' | 'pkmn';

interface GroupBlock {
  key: string;
  label: string;
  rows: { feed: ManualFeed; dist: number; label: string }[];
}
```

Y dentro de la clase `ManualSearchComponent`, despues de `isAnalyzing = signal(false);`:

```typescript
groupBy = signal<Set<GroupCriterion>>(new Set());
collapsedGroups = signal<Set<string>>(new Set());
```

- [ ] **Step 2: Reemplazar `groupedFeeds` computed con `groupedBlocks`**

Reemplazar el computed `groupedFeeds` (lineas 734-747) con:

```typescript
readonly groupedBlocks = computed((): GroupBlock[] => {
  const feeds = this.pendingFeeds();
  const distances = this.selectedDistances().length ? this.selectedDistances() : [0];
  const criteria = this.groupBy();

  // Expandir feeds x distancias primero
  const rows: { feed: ManualFeed; dist: number; label: string }[] = [];
  for (const f of feeds) {
    for (const dist of distances) {
      rows.push({
        feed: f,
        dist,
        label: f.feedData.name + (dist > 0 ? ` - ${dist}km` : ' - Unlimited'),
      });
    }
  }

  // Sin criterios: bloque unico sin label (lista plana)
  if (criteria.size === 0) {
    return [{ key: '__all__', label: '', rows }];
  }

  // Construir key y label por fila segun criterios activos (orden Liga>Dist>Pkmn)
  const map = new Map<string, { label: string; rows: typeof rows }>();
  for (const row of rows) {
    const parts: string[] = [];
    if (criteria.has('liga')) parts.push(row.feed.league);
    if (criteria.has('dist')) parts.push(row.dist === 0 ? 'Unlimited' : `${row.dist}km`);
    if (criteria.has('pkmn')) parts.push(row.feed.pokemonName);
    const key = parts.join('|');
    const label = parts.join(' / ');
    const existing = map.get(key);
    if (existing) {
      existing.rows.push(row);
    } else {
      map.set(key, { label, rows: [row] });
    }
  }
  return Array.from(map.entries()).map(([key, v]) => ({ key, label: v.label, rows: v.rows }));
});

get totalExpanded(): number {
  return this.groupedBlocks().reduce((s, b) => s + b.rows.length, 0);
}
```

- [ ] **Step 3: Agregar metodos de toggle**

Dentro de la clase, reemplazar el getter `totalExpanded` (ya incluido arriba) y agregar los metodos:

```typescript
toggleGroupBy(c: GroupCriterion) {
  const s = new Set(this.groupBy());
  s.has(c) ? s.delete(c) : s.add(c);
  this.groupBy.set(s);
  this.collapsedGroups.set(new Set()); // reset colapso al cambiar criterio
}

toggleCollapse(key: string) {
  const s = new Set(this.collapsedGroups());
  s.has(key) ? s.delete(key) : s.add(key);
  this.collapsedGroups.set(s);
}

isCollapsed(key: string): boolean {
  return this.collapsedGroups().has(key);
}
```

- [ ] **Step 4: Verificar compilacion**

```bash
cd c:/Workspace/Angular/pgsharp_manager && npx ng build --configuration development 2>&1 | tail -20
```

Esperado: sin errores de tipo.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(grouping): agregar signals groupBy y groupedBlocks en manual-search"
```

---

### Task 2: UI del selector y lista agrupada en manual-search

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (styles + template)

**Interfaces:**
- Consumes: `groupBy`, `groupedBlocks`, `collapsedGroups`, `toggleGroupBy`, `toggleCollapse`, `isCollapsed` (Task 1)

- [ ] **Step 1: Agregar estilos del selector**

En el bloque `styles: [\`...\`]` del componente, antes del cierre de la backtick, agregar:

```css
/* --- Grouping selector --- */
.group-selector { display: flex; align-items: center; gap: 10px; padding: 2px 0; }
.group-label { font-size: 11px; color: var(--muted); font-family: var(--mono); white-space: nowrap; }
.group-chips { display: flex; gap: 6px; }
.group-chip {
  font-family: var(--mono); font-size: 11px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 1px;
  padding: 4px 12px; border-radius: 20px; cursor: pointer;
  border: 1px solid var(--border); background: var(--surface2);
  color: var(--muted); transition: background 0.15s, color 0.15s;
  user-select: none;
}
.group-chip.active { background: var(--accent-soft, rgba(108,99,255,0.12)); color: var(--accent); border-color: var(--accent); }
/* --- Group headers --- */
.group-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 2px 4px; border-bottom: 1px solid var(--border);
  margin-bottom: 6px; margin-top: 10px; cursor: pointer; user-select: none;
}
.group-header:first-of-type { margin-top: 0; }
.group-header-label {
  font-size: 11px; color: var(--muted); font-family: var(--mono);
  text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700;
}
.group-header-meta { display: flex; align-items: center; gap: 8px; }
.group-count { font-size: 11px; color: var(--muted); font-family: var(--mono); }
.group-chevron { font-size: 10px; color: var(--muted); transition: transform 0.15s; }
.group-chevron.collapsed { transform: rotate(-90deg); }
```

- [ ] **Step 2: Reemplazar el selector de ligas/distancias y la lista en el template**

En el template, localizar el bloque `<!-- Pending feeds list -->` (linea 503) y reemplazarlo entero con:

```html
<!-- Grouping selector -->
@if (pendingFeeds().length > 0) {
  <div class="group-selector">
    <span class="group-label">Agrupar por:</span>
    <div class="group-chips">
      <span class="group-chip" [class.active]="groupBy().has('liga')" (click)="toggleGroupBy('liga')">
        {{ groupBy().has('liga') ? '&#10003; ' : '' }}Liga
      </span>
      <span class="group-chip" [class.active]="groupBy().has('dist')" (click)="toggleGroupBy('dist')">
        {{ groupBy().has('dist') ? '&#10003; ' : '' }}Dist.
      </span>
      <span class="group-chip" [class.active]="groupBy().has('pkmn')" (click)="toggleGroupBy('pkmn')">
        {{ groupBy().has('pkmn') ? '&#10003; ' : '' }}Pokemon
      </span>
    </div>
  </div>
}

<!-- Pending feeds list -->
@if (pendingFeeds().length > 0) {
  <div class="manual-pending">
    <div class="manual-pending-header">
      <span class="manual-pending-label">Feeds a agregar</span>
      <span class="manual-pending-count">{{ totalExpanded }} feeds</span>
    </div>

    @for (block of groupedBlocks(); track block.key) {
      @if (block.label) {
        <div class="group-header" (click)="toggleCollapse(block.key)">
          <span class="group-header-label">{{ block.label }}</span>
          <div class="group-header-meta">
            <span class="group-count">{{ block.rows.length }} item{{ block.rows.length !== 1 ? 's' : '' }}</span>
            <span class="group-chevron" [class.collapsed]="isCollapsed(block.key)">&#9660;</span>
          </div>
        </div>
      }
      @if (!isCollapsed(block.key)) {
        @for (row of block.rows; track row.label) {
          <div class="manual-feed-row">
            <span class="manual-badge" [class.badge-gl]="row.feed.league === 'GL'" [class.badge-ul]="row.feed.league === 'UL'">
              {{ row.feed.league }}
            </span>
            <span class="manual-feed-name">{{ row.label }}</span>
            <span class="manual-evo-chain">{{ row.feed.evolutionChain.join(' · ') }}</span>
            <button class="manual-remove-btn" (click)="removeFeed(row.feed)">&#10005;</button>
          </div>
        }
      }
    }
  </div>
} @else if (!isLoading()) {
  <div class="manual-empty">
    <div style="font-size:28px;opacity:0.4;margin-bottom:8px">&#128049;</div>
    <div>Busca un Pokemon para generar sus feeds GL y UL</div>
  </div>
}
```

- [ ] **Step 3: Verificar compilacion**

```bash
cd c:/Workspace/Angular/pgsharp_manager && npx ng build --configuration development 2>&1 | tail -20
```

Esperado: sin errores.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(grouping): UI selector y lista agrupada en manual-search"
```

---

### Task 3: Agrupamiento en results-table

**Files:**
- Modify: `src/app/pages/pvp-generator/results-table.component.ts`
- Modify: `src/app/pages/pvp-generator/results-table.component.html`

**Interfaces:**
- Consumes: `PvpRanking` de `pvp-ranking.model.ts` — campo `pokemon: string` para criterio pkmn
- Produces:
  - `type GroupCriterion = 'liga' | 'dist' | 'pkmn'`
  - `interface RankingBlock { key: string; label: string; rows: PvpRanking[] }`
  - `groupBy = signal<Set<GroupCriterion>>(new Set())`
  - `collapsedGroups = signal<Set<string>>(new Set())`
  - `groupedBlocks = computed(() => RankingBlock[])`

Nota: en results-table no existe concepto de "distancia" en los datos; el criterio `dist` se omite (no aplica a rankings). Solo `liga` y `pkmn`.

- [ ] **Step 1: Agregar tipo, signals y computed en results-table.component.ts**

En `results-table.component.ts`, agregar imports y tipos al inicio del archivo si no existen (`signal`, `computed` ya importados de `@angular/core` en la version actual — verificar la linea 1):

```typescript
import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
```

Agregar tipo local (antes de `@Component`):

```typescript
type GroupCriterion = 'liga' | 'pkmn';

interface RankingBlock {
  key: string;
  label: string;
  rows: PvpRanking[];
}
```

Dentro de la clase, despues de `getSelectedCount()`:

```typescript
groupBy = signal<Set<GroupCriterion>>(new Set());
collapsedGroups = signal<Set<string>>(new Set());

readonly groupedBlocks = computed((): RankingBlock[] => {
  const data = this.mockData;
  const criteria = this.groupBy();
  if (criteria.size === 0) {
    return [{ key: '__all__', label: '', rows: data }];
  }
  const map = new Map<string, { label: string; rows: PvpRanking[] }>();
  for (const row of data) {
    const parts: string[] = [];
    if (criteria.has('liga')) parts.push(this.currentLeague.toUpperCase());
    if (criteria.has('pkmn')) parts.push(row.pokemon);
    const key = parts.join('|');
    const label = parts.join(' / ');
    const existing = map.get(key);
    if (existing) existing.rows.push(row);
    else map.set(key, { label, rows: [row] });
  }
  return Array.from(map.entries()).map(([key, v]) => ({ key, label: v.label, rows: v.rows }));
});

toggleGroupBy(c: GroupCriterion) {
  const s = new Set(this.groupBy());
  s.has(c) ? s.delete(c) : s.add(c);
  this.groupBy.set(s);
  this.collapsedGroups.set(new Set());
}

toggleCollapse(key: string) {
  const s = new Set(this.collapsedGroups());
  s.has(key) ? s.delete(key) : s.add(key);
  this.collapsedGroups.set(s);
}

isCollapsed(key: string): boolean {
  return this.collapsedGroups().has(key);
}
```

- [ ] **Step 2: Agregar estilos en results-table.component.css**

Leer primero `src/app/pages/pvp-generator/results-table.component.css`, luego agregar al final:

```css
.group-selector { display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px solid var(--border); margin-bottom: 8px; }
.group-label { font-size: 11px; color: var(--muted); font-family: var(--mono); white-space: nowrap; }
.group-chip {
  font-family: var(--mono); font-size: 11px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 1px;
  padding: 4px 12px; border-radius: 20px; cursor: pointer;
  border: 1px solid var(--border); background: var(--surface2);
  color: var(--muted); transition: background 0.15s, color 0.15s;
  user-select: none;
}
.group-chip.active { background: rgba(108,99,255,0.12); color: var(--accent, #6c63ff); border-color: var(--accent, #6c63ff); }
.group-block-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 8px; background: var(--surface2); border-radius: 6px;
  margin: 8px 0 4px; cursor: pointer; user-select: none;
}
.group-block-label { font-size: 11px; font-family: var(--mono); font-weight: 700; text-transform: uppercase; color: var(--muted); letter-spacing: 0.8px; }
.group-block-meta { display: flex; align-items: center; gap: 8px; }
.group-block-count { font-size: 11px; color: var(--muted); font-family: var(--mono); }
.group-block-chevron { font-size: 10px; color: var(--muted); transition: transform 0.15s; }
.group-block-chevron.collapsed { transform: rotate(-90deg); }
```

- [ ] **Step 3: Reemplazar template results-table.component.html**

Reemplazar el contenido completo del archivo con:

```html
<section class="results-section">
  <div class="group-selector">
    <span class="group-label">Agrupar por:</span>
    <span class="group-chip" [class.active]="groupBy().has('liga')" (click)="toggleGroupBy('liga')">
      {{ groupBy().has('liga') ? '&#10003; ' : '' }}Liga
    </span>
    <span class="group-chip" [class.active]="groupBy().has('pkmn')" (click)="toggleGroupBy('pkmn')">
      {{ groupBy().has('pkmn') ? '&#10003; ' : '' }}Pokemon
    </span>
  </div>

  <div class="selection-toolbar">
    <button class="btn btn-small" (click)="selectAll()" [disabled]="getSelectedCount() === mockData.length">
      &#9745; Seleccionar todos
    </button>
    <button class="btn btn-small" (click)="deselectAll()" [disabled]="getSelectedCount() === 0">
      &#9744; Deseleccionar todos
    </button>
    <span class="selection-counter">{{ getSelectedCount() }} seleccionado(s)</span>
  </div>

  @for (block of groupedBlocks(); track block.key) {
    @if (block.label) {
      <div class="group-block-header" (click)="toggleCollapse(block.key)">
        <span class="group-block-label">{{ block.label }}</span>
        <div class="group-block-meta">
          <span class="group-block-count">{{ block.rows.length }} items</span>
          <span class="group-block-chevron" [class.collapsed]="isCollapsed(block.key)">&#9660;</span>
        </div>
      </div>
    }
    @if (!isCollapsed(block.key)) {
      <div class="table-wrapper">
        <table class="results-table">
          <thead>
            <tr>
              <th class="checkbox-col">&#10003;</th>
              <th>Rank</th>
              <th>Pokemon</th>
              <th>LV</th>
              <th class="iv-header" title="IV de Ataque rank 1 PvP">Atk IV</th>
              <th class="iv-header" title="IV de Defensa rank 1 PvP">Def IV</th>
              <th class="iv-header" title="IV de HP rank 1 PvP">HP IV</th>
              <th class="cp-header" title="CP resultante del rank 1">CP</th>
            </tr>
          </thead>
          <tbody>
            @for (pokemon of block.rows; track pokemon.id) {
              <tr [class.selected]="isPokemonSelected(pokemon.id)">
                <td class="checkbox-col">
                  <input
                    type="checkbox"
                    class="row-checkbox"
                    [checked]="isPokemonSelected(pokemon.id)"
                    (change)="togglePokemon(pokemon.id)"
                  />
                </td>
                <td class="rank-cell">
                  <span class="rank-badge" [ngClass]="getRankClass(pokemon.rank)">{{ pokemon.rank }}</span>
                </td>
                <td class="pokemon-cell">{{ pokemon.pokemon }}</td>
                <td class="level-cell">{{ pokemon.level }}</td>
                <td class="iv-rank-cell">
                  @if (pokemon.ivsLoading) {
                    <span class="iv-loading">...</span>
                  } @else if (pokemon.atkIV !== undefined) {
                    {{ pokemon.atkIV }}
                  } @else {
                    <span class="iv-na">N/A</span>
                  }
                </td>
                <td class="iv-rank-cell">
                  @if (pokemon.ivsLoading) {
                    <span class="iv-loading">...</span>
                  } @else if (pokemon.defIV !== undefined) {
                    {{ pokemon.defIV }}
                  } @else {
                    <span class="iv-na">N/A</span>
                  }
                </td>
                <td class="iv-rank-cell">
                  @if (pokemon.ivsLoading) {
                    <span class="iv-loading">...</span>
                  } @else if (pokemon.hpIV !== undefined) {
                    {{ pokemon.hpIV }}
                  } @else {
                    <span class="iv-na">N/A</span>
                  }
                </td>
                <td class="cp-cell">
                  @if (pokemon.ivsLoading) {
                    <span class="iv-loading">...</span>
                  } @else {
                    {{ pokemon.cp }}
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  }

  <div class="table-footer">
    Mostrando {{ mockData.length }} de {{ mockData.length }} resultados
  </div>
</section>
```

Nota: el template migra de `*ngFor`/`*ngIf` a `@for`/`@if` (Angular 17 control flow), que ya usa el resto del proyecto.

- [ ] **Step 4: Verificar compilacion**

```bash
cd c:/Workspace/Angular/pgsharp_manager && npx ng build --configuration development 2>&1 | tail -20
```

Esperado: sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/pvp-generator/results-table.component.ts src/app/pages/pvp-generator/results-table.component.html src/app/pages/pvp-generator/results-table.component.css
git commit -m "feat(grouping): selector y bloques colapsables en results-table"
```

---

### Task 4: Verificacion visual y ajustes finales

**Files:**
- Modify: ninguno (verificacion)

- [ ] **Step 1: Iniciar servidor de desarrollo**

```bash
cd c:/Workspace/Angular/pgsharp_manager && npx ng serve --open
```

- [ ] **Step 2: Verificar manual-search**

1. Agregar 2+ Pokemon distintos (ej: Torterra, Empoleon).
2. Con selector sin criterios: lista plana sin headers de grupo.
3. Activar "Liga": ver headers GL / UL / ML con contador.
4. Activar "Dist.": headers combinar liga+distancia.
5. Activar "Pokemon": headers incluyen nombre del pokemon.
6. Colapsar un grupo: las filas desaparecen, chevron rota.
7. Expandir: filas vuelven.
8. Boton remove dentro de grupo colapsado no aplica (no visible).

- [ ] **Step 3: Verificar results-table**

1. Hacer fetch de rankings (GL o UL).
2. Sin criterios: tabla completa sin headers.
3. Activar "Liga": header con nombre de liga actual.
4. Activar "Pokemon": cada pokemon en su propio bloque (util con pocos resultados).
5. Colapsar bloque: tabla desaparece.

- [ ] **Step 4: Commit final si hay ajustes de estilos**

```bash
git add -p
git commit -m "fix(grouping): ajustes visuales post-verificacion"
```

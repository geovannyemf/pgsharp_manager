# US-019: Importar Lista de Pokemon — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar un panel colapsable en `ManualSearchComponent` que permite pegar una lista de nombres de Pokemon, previsualizarlos con estado ok/suggest/notfound, y procesarlos en paralelo con progreso por liga antes de agregarlos a la lista pendiente.

**Architecture:** Todo el cambio vive en un solo archivo (`manual-search.component.ts`). Se agrega un boton toggle que expande un textarea; al analizar se genera `parsedItems` con el estado de cada nombre usando `searchPokemon()` existente; al confirmar se llama `searchPokemonForFeeds()` en paralelo via `Promise.allSettled()` actualizando `batchProgress` por item+liga. No se crean archivos nuevos ni se toca ningún servicio.

**Tech Stack:** Angular 17+ Signals, `@for` control flow, `Promise.allSettled`, CSS inline en el componente.

## Global Constraints

- Angular standalone component, sin modulos adicionales
- Solo `FormsModule` ya importado — no agregar imports nuevos
- Reutilizar `searchPokemon()` de `pokemon.data.ts` para matching y sugerencias
- Reutilizar `searchPokemonForFeeds()` de `PvpManualSearchService` sin modificarlo
- Estilos inline en el array `styles` del componente — mismo patron que el codigo existente
- No modificar ningun otro archivo
- Colores y variables CSS ya definidos en el componente: `var(--accent)`, `var(--border)`, `var(--surface2)`, `var(--muted)`, `var(--mono)`

---

## Tipos internos (usados en Tasks 1-3)

```typescript
interface ParsedItem {
  raw: string;           // token original del usuario
  status: 'ok' | 'suggest' | 'notfound';
  dex: number | null;    // dex confirmado (null si notfound)
  suggestions: number[]; // primeros 5 resultados de searchPokemon(raw)
  selectedDex: number | null; // dex elegido en el select (puede diferir de suggestions[0])
}

interface BatchItemState {
  name: string;
  dex: number;
  gl: 'pending' | 'loading' | 'done' | 'error';
  ul: 'pending' | 'loading' | 'done' | 'error';
  ml: 'pending' | 'loading' | 'done' | 'error';
}
```

---

## Task 1: Signals, tipos y logica de parse

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (clase del componente, sin tocar template ni styles aun)

**Interfaces:**
- Produces: `parsedItems: signal<ParsedItem[]>`, `importPanelOpen: signal<boolean>`, `importText: signal<string>`, `batchProgress: signal<BatchItemState[]>`, `isBatchLoading: signal<boolean>`, metodo `parseImportText()`, metodo `updateSuggestion()`

- [ ] **Step 1: Agregar los tipos internos** justo antes de la clase del componente (linea 7, despues de los imports):

```typescript
interface ParsedItem {
  raw: string;
  status: 'ok' | 'suggest' | 'notfound';
  dex: number | null;
  suggestions: number[];
  selectedDex: number | null;
}

interface BatchItemState {
  name: string;
  dex: number;
  gl: 'pending' | 'loading' | 'done' | 'error';
  ul: 'pending' | 'loading' | 'done' | 'error';
  ml: 'pending' | 'loading' | 'done' | 'error';
}
```

- [ ] **Step 2: Agregar signals nuevos** en la clase, despues de `readonly distanceOptions = [0, 5, 10, 50];` (linea 276):

```typescript
importPanelOpen = signal(false);
importText = signal('');
parsedItems = signal<ParsedItem[]>([]);
batchProgress = signal<BatchItemState[]>([]);
isBatchLoading = signal(false);
```

- [ ] **Step 3: Agregar metodo `parseImportText()`** despues de `toggleDistance()`:

```typescript
parseImportText(): void {
  const text = this.importText();
  const tokens = text
    .split(/[,;\n]/)
    .map(t => t.trim())
    .filter(t => t.length > 0);

  // dedup case-insensitive, preservar primer ocurrencia
  const seen = new Set<string>();
  const unique = tokens.filter(t => {
    const key = t.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const items: ParsedItem[] = unique.map(raw => {
    const nameLower = raw.toLowerCase();
    // exact match en POKEMON_NAMES (1-indexed)
    const exactIdx = POKEMON_NAMES.findIndex(n => n.toLowerCase() === nameLower);
    if (exactIdx !== -1) {
      return { raw, status: 'ok', dex: exactIdx + 1, suggestions: [], selectedDex: exactIdx + 1 };
    }
    // fuzzy: primeros 5 de searchPokemon
    const suggestions = searchPokemon(raw).slice(0, 5);
    if (suggestions.length > 0) {
      return { raw, status: 'suggest', dex: null, suggestions, selectedDex: suggestions[0] };
    }
    return { raw, status: 'notfound', dex: null, suggestions: [], selectedDex: null };
  });

  this.parsedItems.set(items);
}
```

- [ ] **Step 4: Agregar metodo `updateSuggestion()`** justo despues de `parseImportText()`:

```typescript
updateSuggestion(index: number, dex: number): void {
  this.parsedItems.update(items => {
    const copy = [...items];
    copy[index] = { ...copy[index], selectedDex: Number(dex) };
    return copy;
  });
}
```

- [ ] **Step 5: Agregar computed `confirmedCount()`** despues de `updateSuggestion()`:

```typescript
readonly confirmedCount = computed(() =>
  this.parsedItems().filter(i => i.status !== 'notfound').length
);
```

- [ ] **Step 6: Verificar que compila**

```powershell
npx tsc --noEmit
```

Esperado: sin errores. Si hay errores de tipo en `ParsedItem`/`BatchItemState` verificar que los interfaces esten FUERA de la clase.

- [ ] **Step 7: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): add ParsedItem/BatchItemState types, import panel signals and parseImportText logic"
```

---

## Task 2: Metodo runBatchImport y progreso por liga

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Consumes: `parsedItems`, `batchProgress`, `isBatchLoading`, `confirmedCount`, `activeLeagues()`, `selectedDistances()`, `manualSearch.searchPokemonForFeeds()`, `getName()`, `addToFeeds()` existente, `notif.show()`
- Produces: metodo `runBatchImport(): Promise<void>`

- [ ] **Step 1: Agregar metodo `runBatchImport()`** despues de `confirmedCount`:

```typescript
async runBatchImport(): Promise<void> {
  const confirmed = this.parsedItems().filter(i => i.selectedDex !== null);
  if (confirmed.length === 0) return;

  // inicializar progreso
  const progress: BatchItemState[] = confirmed.map(i => ({
    name: this.getName(i.selectedDex!),
    dex: i.selectedDex!,
    gl: this.activeLeagues().has('GL') ? 'pending' : 'done',
    ul: this.activeLeagues().has('UL') ? 'pending' : 'done',
    ml: this.activeLeagues().has('ML') ? 'pending' : 'done',
  }));
  this.batchProgress.set(progress);
  this.isBatchLoading.set(true);
  this.importPanelOpen.set(false);

  const results = await Promise.allSettled(
    confirmed.map(async (item, idx) => {
      const name = this.getName(item.selectedDex!);
      const leagues = this.activeLeagues();

      // marcar cada liga como loading antes de fetch
      this.batchProgress.update(p => {
        const copy = [...p];
        copy[idx] = {
          ...copy[idx],
          gl: leagues.has('GL') ? 'loading' : copy[idx].gl,
          ul: leagues.has('UL') ? 'loading' : copy[idx].ul,
          ml: leagues.has('ML') ? 'loading' : copy[idx].ml,
        };
        return copy;
      });

      const feeds = await this.manualSearch.searchPokemonForFeeds(name, item.selectedDex!, leagues);

      // marcar done al resolver
      this.batchProgress.update(p => {
        const copy = [...p];
        copy[idx] = {
          ...copy[idx],
          gl: leagues.has('GL') ? 'done' : copy[idx].gl,
          ul: leagues.has('UL') ? 'done' : copy[idx].ul,
          ml: leagues.has('ML') ? 'done' : copy[idx].ml,
        };
        return copy;
      });

      return feeds;
    })
  );

  // acumular feeds exitosos
  const newFeeds: ManualFeed[] = [];
  results.forEach((r, idx) => {
    if (r.status === 'fulfilled') {
      newFeeds.push(...r.value);
    } else {
      // marcar error en el item fallido
      this.batchProgress.update(p => {
        const copy = [...p];
        const cur = copy[idx];
        copy[idx] = {
          ...cur,
          gl: cur.gl === 'loading' ? 'error' : cur.gl,
          ul: cur.ul === 'loading' ? 'error' : cur.ul,
          ml: cur.ml === 'loading' ? 'error' : cur.ml,
        };
        return copy;
      });
    }
  });

  this.pendingFeeds.update(prev => [...prev, ...newFeeds]);
  this.isBatchLoading.set(false);

  const errCount = results.filter(r => r.status === 'rejected').length;
  if (errCount > 0) {
    this.notif.show(`${newFeeds.length} feeds agregados (${errCount} errores)`, false);
  } else {
    this.notif.show(`${newFeeds.length} feeds agregados`);
  }

  // limpiar estado del batch despues de 3s
  setTimeout(() => {
    this.parsedItems.set([]);
    this.importText.set('');
    this.batchProgress.set([]);
  }, 3000);
}
```

- [ ] **Step 2: Verificar que compila**

```powershell
npx tsc --noEmit
```

Esperado: sin errores. El tipo `ManualFeed` ya esta importado — no agregar imports.

- [ ] **Step 3: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): add runBatchImport with Promise.allSettled and per-league progress tracking"
```

---

## Task 3: Estilos del panel de importacion

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (bloque `styles`)

**Interfaces:**
- Produces: clases CSS para el panel toggle, textarea, preview items (ok/suggest/notfound), progress bar, progress list

- [ ] **Step 1: Agregar estilos** al final del array `styles`, despues de `.dist-badge { ... }` (antes del cierre del backtick de styles):

```css
/* --- Import panel --- */
.import-row { display: flex; gap: 8px; align-items: center; }
.import-row .search-wrap { flex: 1; position: relative; }
.btn-import-toggle {
  display: flex; align-items: center; gap: 6px;
  background: var(--accent-soft, rgba(108,99,255,0.08));
  color: var(--accent); border: 1px solid var(--accent);
  border-radius: 8px; padding: 9px 14px;
  font-size: 11px; font-weight: 700; letter-spacing: 0.8px;
  text-transform: uppercase; cursor: pointer; white-space: nowrap;
  font-family: var(--mono); transition: background 0.15s;
}
.btn-import-toggle:hover { background: rgba(108,99,255,0.16); }
.import-panel {
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 8px; padding: 14px; display: flex;
  flex-direction: column; gap: 10px; position: relative; overflow: hidden;
}
.import-panel::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, var(--accent), #8b5cf6, #3ecf8e);
  opacity: 0.6;
}
.import-label {
  font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
  color: var(--accent); font-family: var(--mono); opacity: 0.7;
}
.import-textarea {
  width: 100%; background: var(--surface);
  border: 1px solid var(--border); border-radius: 6px;
  padding: 10px 12px; color: var(--text);
  font-size: 13px; font-family: var(--mono); line-height: 1.6;
  resize: vertical; min-height: 72px; outline: none;
  transition: border-color 0.15s;
}
.import-textarea:focus { border-color: var(--accent); }
.import-hint { font-size: 11px; color: var(--muted); }
.btn-analyze {
  align-self: flex-start; background: var(--accent); color: #000;
  border: none; border-radius: 6px; padding: 8px 18px;
  font-size: 11px; font-weight: 800; letter-spacing: 1px;
  text-transform: uppercase; cursor: pointer; font-family: var(--mono);
}
.btn-analyze:hover { opacity: 0.88; }
/* Preview */
.preview-label {
  font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
  color: var(--muted); font-family: var(--mono);
}
.preview-list { display: flex; flex-direction: column; gap: 5px; }
.preview-item {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px; border-radius: 6px;
  border: 1px solid var(--border); font-size: 13px;
}
.preview-item.ok    { border-color: rgba(62,207,142,0.35); background: rgba(62,207,142,0.06); }
.preview-item.warn  { border-color: rgba(251,191,36,0.35); background: rgba(251,191,36,0.06); }
.preview-item.err   { border-color: rgba(239,68,68,0.3);   background: rgba(239,68,68,0.06); }
.preview-icon { font-size: 13px; width: 16px; text-align: center; flex-shrink: 0; }
.preview-name { flex: 1; font-weight: 600; }
.preview-dex  { font-family: var(--mono); font-size: 11px; color: var(--muted); }
.preview-err-label { font-size: 11px; color: #ef4444; }
.suggest-wrap { display: flex; align-items: center; gap: 8px; }
.suggest-label { font-size: 11px; color: #fbbf24; font-style: italic; }
.suggest-select {
  background: var(--surface); border: 1px solid #fbbf24;
  border-radius: 4px; color: #fbbf24; font-size: 11px;
  font-weight: 700; padding: 2px 8px; cursor: pointer; outline: none;
  font-family: var(--mono);
}
.preview-actions {
  display: flex; gap: 8px; align-items: center;
  padding-top: 10px; border-top: 1px solid var(--border);
}
.preview-summary { margin-left: auto; font-size: 11px; color: var(--muted); font-family: var(--mono); }
/* Progress */
.progress-panel { display: flex; flex-direction: column; gap: 10px; }
.progress-header { display: flex; align-items: center; justify-content: space-between; }
.progress-title { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--accent); font-family: var(--mono); }
.progress-counter { font-size: 12px; font-family: var(--mono); color: var(--accent); font-weight: 700; }
.progress-bar-track {
  width: 100%; height: 5px; background: var(--surface2);
  border-radius: 99px; overflow: hidden;
}
.progress-bar-fill {
  height: 100%; border-radius: 99px;
  background: linear-gradient(90deg, var(--accent), #8b5cf6);
  transition: width 0.3s ease;
}
.progress-list { display: flex; flex-direction: column; gap: 4px; }
.progress-item {
  display: flex; align-items: center; gap: 10px;
  padding: 7px 10px; border-radius: 6px;
  border: 1px solid var(--border); font-size: 12px;
}
.progress-item.p-done    { border-color: rgba(62,207,142,0.25); background: rgba(62,207,142,0.05); }
.progress-item.p-active  { border-color: rgba(108,99,255,0.35); background: rgba(108,99,255,0.06); }
.progress-item.p-pending { opacity: 0.4; }
.prog-name { flex: 1; font-weight: 600; }
.prog-leagues { display: flex; gap: 5px; }
.league-dot {
  font-size: 10px; font-weight: 700; font-family: var(--mono);
  padding: 2px 6px; border-radius: 4px; letter-spacing: 0.5px;
}
.dot-gl-done { background: rgba(62,207,142,0.12);   color: #3ecf8e; border: 1px solid #3ecf8e; }
.dot-ul-done { background: rgba(108,99,255,0.12);   color: var(--accent); border: 1px solid var(--accent); }
.dot-ml-done { background: rgba(150,150,150,0.12);  color: #aaa; border: 1px solid #aaa; }
.dot-err     { background: rgba(239,68,68,0.12);    color: #ef4444; border: 1px solid #ef4444; }
.dot-spin    { background: rgba(251,191,36,0.12);   color: #fbbf24; border: 1px solid #fbbf24; animation: blink 0.8s ease-in-out infinite; }
.dot-wait    { background: var(--surface); color: var(--border); border: 1px solid var(--border); opacity: 0.5; }
@keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
```

- [ ] **Step 2: Verificar que no hay errores de sintaxis CSS** — revisar que el backtick de cierre del array `styles` sigue despues del bloque agregado.

- [ ] **Step 3: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): add import panel and progress bar styles"
```

---

## Task 4: Template — boton toggle + panel textarea + preview

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (bloque `template`)

**Interfaces:**
- Consumes: `importPanelOpen`, `importText`, `parsedItems`, `confirmedCount`, `isBatchLoading`, `parseImportText()`, `updateSuggestion()`, `runBatchImport()`, `getName()`

- [ ] **Step 1: Reemplazar el bloque `<!-- Search field -->` en el template** (lineas 182-216 del original). El bloque actual empieza con `<!-- Search field -->` y termina con `</div>` que cierra `.search-section`. Reemplazarlo por:

```html
      <!-- Search field + import toggle -->
      <div class="search-section">
        <div class="import-row">
          <div class="search-wrap">
            <span class="search-icon">&#128270;</span>
            <input
              type="text"
              [ngModel]="query()"
              (ngModelChange)="onQueryChange($event)"
              placeholder="Buscar Pokemon... ej: Tyranitar, Altaria"
              (focus)="dropdownOpen.set(true)"
              (blur)="onBlur()"
              [disabled]="isLoading() || isBatchLoading()"
            >
          </div>
          <button
            class="btn-import-toggle"
            (click)="importPanelOpen.set(!importPanelOpen())"
            [disabled]="isBatchLoading()"
          >
            &#43; Importar lista {{ importPanelOpen() ? '&#9652;' : '&#9662;' }}
          </button>
        </div>

        <!-- Dropdown busqueda individual -->
        @if (dropdownOpen() && searchResults().length > 0) {
          <div class="manual-dropdown">
            @for (dex of searchResults(); track dex) {
              <div class="manual-dropdown-item" (mousedown)="selectPokemon(dex)">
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

      <!-- Import panel colapsable -->
      @if (importPanelOpen()) {
        <div class="import-panel">
          <div class="import-label">Lista de Pokemon</div>
          <textarea
            class="import-textarea"
            [ngModel]="importText()"
            (ngModelChange)="importText.set($event)"
            placeholder="Venusaur, Charizard, Blastoise&#10;Meganium, Typhlosion, Feraligatr"
          ></textarea>
          <div class="import-hint">Separar por coma, salto de linea o punto y coma</div>
          <button class="btn-analyze" (click)="parseImportText()" [disabled]="!importText().trim()">
            Analizar lista
          </button>
        </div>
      }

      <!-- Preview de resultados del analisis -->
      @if (parsedItems().length > 0 && !isBatchLoading()) {
        <div class="import-panel">
          <div class="preview-label">Resultado del analisis</div>
          <div class="preview-list">
            @for (item of parsedItems(); track item.raw; let i = $index) {
              @if (item.status === 'ok') {
                <div class="preview-item ok">
                  <span class="preview-icon" style="color:#3ecf8e">&#10003;</span>
                  <span class="preview-name">{{ item.raw }}</span>
                  <span class="preview-dex">#{{ item.dex }}</span>
                </div>
              } @else if (item.status === 'suggest') {
                <div class="preview-item warn">
                  <span class="preview-icon" style="color:#fbbf24">?</span>
                  <span class="preview-name" style="color:#fbbf24">{{ item.raw }}</span>
                  <div class="suggest-wrap">
                    <span class="suggest-label">quisiste decir?</span>
                    <select
                      class="suggest-select"
                      [ngModel]="item.selectedDex"
                      (ngModelChange)="updateSuggestion(i, $event)"
                    >
                      @for (dex of item.suggestions; track dex) {
                        <option [value]="dex">{{ getName(dex) }} #{{ dex }}</option>
                      }
                    </select>
                  </div>
                </div>
              } @else {
                <div class="preview-item err">
                  <span class="preview-icon" style="color:#ef4444">&#10005;</span>
                  <span class="preview-name" style="color:#ef4444">{{ item.raw }}</span>
                  <span class="preview-err-label">no encontrado</span>
                </div>
              }
            }
          </div>
          <div class="preview-actions">
            <button class="btn btn-accent" (click)="runBatchImport()" [disabled]="confirmedCount() === 0">
              Importar {{ confirmedCount() }} Pokemon
            </button>
            <button class="btn" (click)="parsedItems.set([]); importText.set('')">Cancelar</button>
            <span class="preview-summary">
              {{ parsedItems().length - parsedItems().filter(i => i.status === 'notfound').length }} OK
              &nbsp;&middot;&nbsp;
              {{ parsedItems().filter(i => i.status === 'notfound').length }} error(es)
            </span>
          </div>
        </div>
      }
```

- [ ] **Step 2: Verificar que el template no tiene errores de sintaxis** — confirmar que todos los `@if`, `@for`, `@else` estan correctamente cerrados con `}`.

- [ ] **Step 3: Verificar que compila**

```powershell
npx tsc --noEmit
```

Esperado: sin errores.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): add import panel textarea and preview template with ok/suggest/notfound states"
```

---

## Task 5: Template — progress bar durante batch

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (bloque `template`)

**Interfaces:**
- Consumes: `isBatchLoading`, `batchProgress`, computed `batchDoneCount`

- [ ] **Step 1: Agregar computed `batchDoneCount`** en la clase, despues de `confirmedCount`:

```typescript
readonly batchDoneCount = computed(() =>
  this.batchProgress().filter(i =>
    i.gl !== 'pending' && i.gl !== 'loading' &&
    i.ul !== 'pending' && i.ul !== 'loading' &&
    i.ml !== 'pending' && i.ml !== 'loading'
  ).length
);
```

- [ ] **Step 2: Agregar bloque de progreso en el template**, justo ANTES del bloque `<!-- Loading -->` existente (la linea `@if (isLoading())`):

```html
      <!-- Batch progress -->
      @if (isBatchLoading() && batchProgress().length > 0) {
        <div class="import-panel">
          <div class="progress-panel">
            <div class="progress-header">
              <span class="progress-title">Obteniendo rankings</span>
              <span class="progress-counter">{{ batchDoneCount() }} / {{ batchProgress().length }}</span>
            </div>
            <div class="progress-bar-track">
              <div
                class="progress-bar-fill"
                [style.width.%]="batchProgress().length ? (batchDoneCount() / batchProgress().length * 100) : 0"
              ></div>
            </div>
            <div class="progress-list">
              @for (item of batchProgress(); track item.name) {
                <div
                  class="progress-item"
                  [class.p-done]="item.gl === 'done' && item.ul === 'done' && item.ml === 'done'"
                  [class.p-active]="item.gl === 'loading' || item.ul === 'loading' || item.ml === 'loading'"
                  [class.p-pending]="item.gl === 'pending' && item.ul === 'pending' && item.ml === 'pending'"
                >
                  <span class="prog-name">{{ item.name }}</span>
                  <div class="prog-leagues">
                    @if (activeLeagues().has('GL')) {
                      <span class="league-dot"
                        [class.dot-gl-done]="item.gl === 'done'"
                        [class.dot-spin]="item.gl === 'loading'"
                        [class.dot-wait]="item.gl === 'pending'"
                        [class.dot-err]="item.gl === 'error'"
                      >GL {{ item.gl === 'done' ? '&#10003;' : item.gl === 'loading' ? '&#8635;' : item.gl === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                    @if (activeLeagues().has('UL')) {
                      <span class="league-dot"
                        [class.dot-ul-done]="item.ul === 'done'"
                        [class.dot-spin]="item.ul === 'loading'"
                        [class.dot-wait]="item.ul === 'pending'"
                        [class.dot-err]="item.ul === 'error'"
                      >UL {{ item.ul === 'done' ? '&#10003;' : item.ul === 'loading' ? '&#8635;' : item.ul === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                    @if (activeLeagues().has('ML')) {
                      <span class="league-dot"
                        [class.dot-ml-done]="item.ml === 'done'"
                        [class.dot-spin]="item.ml === 'loading'"
                        [class.dot-wait]="item.ml === 'pending'"
                        [class.dot-err]="item.ml === 'error'"
                      >ML {{ item.ml === 'done' ? '&#10003;' : item.ml === 'loading' ? '&#8635;' : item.ml === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
```

- [ ] **Step 3: Verificar que compila**

```powershell
npx tsc --noEmit
```

Esperado: sin errores.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): add batch progress bar with per-league status indicators"
```

---

## Task 6: Verificacion manual en el navegador

**Files:** ninguno (verificacion)

- [ ] **Step 1: Levantar el servidor de desarrollo**

```powershell
npm start
```

Abrir `http://localhost:4200` y navegar a PVP Generator > Busqueda Manual.

- [ ] **Step 2: Verificar Estado 1 — Panel cerrado**
  - El boton `+ Importar lista ▾` aparece a la derecha del campo de busqueda
  - El panel NO se muestra al inicio
  - La busqueda individual sigue funcionando igual que antes

- [ ] **Step 3: Verificar Estado 2 — Panel abierto**
  - Click en `+ Importar lista` expande el panel con textarea
  - El boton cambia a `▴`
  - Click de nuevo colapsa el panel

- [ ] **Step 4: Verificar Estado 3 — Preview**
  - Pegar en el textarea: `Venusaur, Charizard, Blastois, xyz123`
  - Click en `Analizar lista`
  - Venusaur y Charizard aparecen con `✓` verde
  - `Blastois` aparece con `?` amarillo y un select con `Blastoise` preseleccionado
  - `xyz123` aparece con `✗` rojo y "no encontrado"
  - El boton dice `Importar 3 Pokemon` (el notfound no cuenta)

- [ ] **Step 5: Verificar Estado 4 — Progreso**
  - Click en `Importar 3 Pokemon`
  - Aparece la barra de progreso con los items
  - Los dots GL/UL/ML muestran `⟳` mientras cargan y `✓` al terminar
  - Al finalizar los feeds aparecen en la lista pendiente normal
  - El panel de progreso desaparece despues de ~3 segundos

- [ ] **Step 6: Verificar que la busqueda individual NO esta rota**
  - Escribir "Tyranitar" en el campo de busqueda
  - El dropdown aparece correctamente
  - Click en Tyranitar agrega sus feeds a la lista pendiente

- [ ] **Step 7: Commit final si todo funciona**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-019): complete batch import with textarea, preview and progress bar"
```

---

## Self-Review — Cobertura del spec

| Requisito spec | Task |
|---------------|------|
| Boton `+ Importar lista` toggle colapsable | Task 4 |
| Textarea acepta `,` `\n` `;` | Task 1 `parseImportText()` |
| Match exacto → `✓` | Task 1 + Task 4 |
| Match fuzzy → `?` + dropdown preseleccionado | Task 1 + Task 4 |
| Sin match → `✗` no encontrado | Task 1 + Task 4 |
| Cambiar sugerencia via select | Task 1 `updateSuggestion()` + Task 4 |
| `Promise.allSettled` — fallo individual no detiene batch | Task 2 |
| Barra de progreso con contador N/total | Task 5 |
| Estado GL/UL/ML por item (pending/loading/done/error) | Task 2 + Task 5 |
| Feeds exitosos van a `pendingFeeds` normal | Task 2 |
| Chips de liga y distancia se aplican igual | Task 2 usa `activeLeagues()` y `addToFeeds()` existente |
| Notif con count + errores | Task 2 |
| Dedup case-insensitive | Task 1 `parseImportText()` |

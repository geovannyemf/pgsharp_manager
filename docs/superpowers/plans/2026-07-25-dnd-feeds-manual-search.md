# Drag & Drop Feeds — Manual Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar drag & drop a la tabla de feeds pendientes en `ManualSearchComponent` para permitir reordenamiento manual libre (sin grupos) o dentro/entre grupos (con agrupamiento activo), usando `@angular/cdk/drag-drop`.

**Architecture:** `pendingFeeds` (signal existente de `ManualFeed[]`) es la fuente de verdad del orden. El drag reordena ese array directamente. Cuando hay grupos activos, los items solo se mueven dentro de su grupo y los grupos enteros se pueden reordenar entre si. El sort manual existente (name/rank/km/dex) sobreescribe el orden al clickear — sin estado "modo manual" separado.

**Tech Stack:** Angular 17+ signals, `@angular/cdk@17` (`DragDropModule`, `CdkDrag`, `CdkDropList`, `moveItemInArray`, `transferArrayItem`), HTML5, CSS transitions.

## Global Constraints

- Angular standalone components — importar `DragDropModule` en el array `imports` del `@Component`
- No librerías adicionales fuera de `@angular/cdk`
- El componente es un solo archivo `.ts` con template y styles inline — no crear archivos separados
- `pendingFeeds` es un `signal<ManualFeed[]>` — mutar siempre via `.set()` o `.update()`, nunca mutar el array directamente
- `groupedBlocks` es un `computed()` — no modificarlo, solo leer
- Compatible con Capacitor mobile — CDK ya maneja touch events nativamente
- TypeScript strict — no usar `any`

---

## Archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `package.json` | agregar `@angular/cdk` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | importar DragDropModule, agregar metodos onDropItem/onDropGroup, styles DnD, template DnD |

---

## Task 1: Instalar @angular/cdk

**Files:**
- Modify: `package.json` (via npm install)

- [ ] **Step 1: Instalar el paquete**

```bash
npm install @angular/cdk@17
```

- [ ] **Step 2: Verificar que compila**

```bash
npx ng build --configuration=development 2>&1 | tail -20
```
Esperado: sin errores de compilacion.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install @angular/cdk for drag-drop support"
```

---

## Task 2: Importar DragDropModule y agregar metodos de reorden

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Produce: `onDropItem(event: CdkDragDrop<any[]>, groupKey: string): void`
- Produce: `onDropGroup(event: CdkDragDrop<GroupBlock[]>): void`
- Produce: `groupOrder` signal `string[]` para preservar orden de grupos cuando hay agrupamiento

**Contexto clave del componente:**
- `pendingFeeds = signal<ManualFeed[]>([])` — array fuente de verdad
- `groupedBlocks = computed((): GroupBlock[])` — computed, no modificar
- `GroupBlock = { key: string; label: string; rows: { feed: ManualFeed; dist: number; label: string }[] }`
- `groupBy = signal<Set<GroupCriterion>>(new Set())` — si `size === 0`, modo flat (sin grupos)

**Logica de reorden:**

**Sin grupos** (`groupBy().size === 0`): la lista flat es `groupedBlocks()[0].rows`. Al hacer drop, reordenar `pendingFeeds` segun el nuevo indice de la row en esa lista flat.

**Con grupos — item dentro de grupo**: el drop ocurre en `cdkDropList` del grupo. Reordenar `pendingFeeds` moviendo el feed del indice anterior al nuevo, dentro del subconjunto de feeds de ese grupo.

**Con grupos — grupo completo**: hay un `cdkDropList` padre que contiene los headers de grupo. Al hacer drop, reordenar `pendingFeeds` moviendo todos los feeds del grupo arrastrado a la nueva posicion relativa.

- [ ] **Step 1: Agregar import de DragDropModule al componente**

En `manual-search.component.ts`, linea ~37 donde esta `imports: [FormsModule]`:

```typescript
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
// ...
@Component({
  imports: [FormsModule, DragDropModule],
  // ...
})
```

- [ ] **Step 2: Agregar metodo onDropItem**

Agregar despues de `isCollapsed()` (~linea 1025):

```typescript
onDropItem(event: CdkDragDrop<{ feed: ManualFeed }[]>, groupKey: string): void {
  if (event.previousIndex === event.currentIndex) return;

  const feeds = [...this.pendingFeeds()];
  const blocks = this.groupedBlocks();

  if (this.groupBy().size === 0) {
    // modo flat: reordenar directamente por posicion en la lista
    const rows = blocks[0]?.rows ?? [];
    const movedFeed = rows[event.previousIndex].feed;
    const targetFeed = rows[event.currentIndex].feed;
    const fromIdx = feeds.indexOf(movedFeed);
    const toIdx = feeds.indexOf(targetFeed);
    moveItemInArray(feeds, fromIdx, toIdx);
  } else {
    // modo grupos: reordenar dentro del grupo
    const block = blocks.find(b => b.key === groupKey);
    if (!block) return;
    const movedFeed = block.rows[event.previousIndex].feed;
    const targetFeed = block.rows[event.currentIndex].feed;
    const fromIdx = feeds.indexOf(movedFeed);
    const toIdx = feeds.indexOf(targetFeed);
    moveItemInArray(feeds, fromIdx, toIdx);
  }

  this.pendingFeeds.set(feeds);
}
```

- [ ] **Step 3: Agregar metodo onDropGroup**

```typescript
onDropGroup(event: CdkDragDrop<GroupBlock[]>): void {
  if (event.previousIndex === event.currentIndex) return;

  const blocks = this.groupedBlocks();
  const feeds = [...this.pendingFeeds()];

  // reordenar bloques de grupo
  const reorderedBlocks = [...blocks];
  moveItemInArray(reorderedBlocks, event.previousIndex, event.currentIndex);

  // reconstruir pendingFeeds en el nuevo orden de grupos
  const newFeeds: ManualFeed[] = [];
  const seen = new Set<ManualFeed>();

  for (const block of reorderedBlocks) {
    for (const row of block.rows) {
      if (!seen.has(row.feed)) {
        seen.add(row.feed);
        newFeeds.push(row.feed);
      }
    }
  }

  // incluir feeds que no aparecieron en ningun bloque (no deberia ocurrir, pero safety)
  for (const f of feeds) {
    if (!seen.has(f)) newFeeds.push(f);
  }

  this.pendingFeeds.set(newFeeds);
}
```

- [ ] **Step 4: Verificar compilacion**

```bash
npx ng build --configuration=development 2>&1 | tail -20
```
Esperado: sin errores TypeScript.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(dnd): agregar logica onDropItem/onDropGroup en ManualSearchComponent"
```

---

## Task 3: Agregar styles DnD al componente

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (seccion `styles`)

Los styles van dentro del array `styles: [\`...\`]` del decorador `@Component`.

- [ ] **Step 1: Agregar estilos al final de la seccion styles (antes del cierre de backtick)**

```css
/* --- Drag & Drop --- */
.drag-handle {
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: grab;
  padding: 2px 4px;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s;
}
.drag-handle:active { cursor: grabbing; }
.drag-handle span {
  display: block;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: var(--muted);
  transition: background 0.15s;
}
.drag-handle:hover span { background: var(--accent); }
.manual-feed-row:hover .drag-handle { opacity: 1; }

/* Item siendo arrastrado: opaco con borde dashed */
.cdk-drag-placeholder {
  opacity: 0.35;
  background: rgba(108,99,255,0.06) !important;
  border: 1px dashed var(--accent) !important;
  border-radius: 8px;
}

/* Ghost flotante: elevado con sombra */
.cdk-drag-preview {
  background: var(--surface2);
  border: 1px solid var(--accent);
  border-radius: 8px;
  padding: 9px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 8px 24px rgba(108,99,255,0.25), 0 2px 8px rgba(0,0,0,0.3);
  opacity: 0.95;
}

/* Animacion de desplazamiento de vecinos */
.cdk-drop-list-dragging .manual-feed-row:not(.cdk-drag-placeholder) {
  transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
}

/* Handle en group-header */
.group-drag-handle {
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: grab;
  padding: 2px 4px;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s;
}
.group-drag-handle:active { cursor: grabbing; }
.group-drag-handle span {
  display: block;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: var(--muted);
  transition: background 0.15s;
}
.group-header:hover .group-drag-handle { opacity: 1; }
.group-drag-handle:hover span { background: var(--accent); }

/* Grupo siendo arrastrado */
.cdk-drag-preview .group-preview {
  background: var(--surface2);
  border: 1px solid var(--accent);
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 11px;
  font-family: var(--mono);
  color: var(--accent);
  box-shadow: 0 8px 24px rgba(108,99,255,0.2);
}
```

- [ ] **Step 2: Verificar compilacion**

```bash
npx ng build --configuration=development 2>&1 | tail -20
```

- [ ] **Step 3: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(dnd): agregar estilos drag-handle y cdk-drag para feeds"
```

---

## Task 4: Actualizar template — modo flat (sin grupos)

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts` (seccion `template`)

La seccion del template a modificar es la que renderiza feeds (linea ~707 en el template):

```html
@for (block of groupedBlocks(); track block.key) {
  ...
  @for (row of block.rows; track row.label) {
    <div class="manual-feed-row">
      ...
    </div>
  }
}
```

**Logica del template:**
- Cuando `groupBy().size === 0`: un solo `cdkDropList` que envuelve todas las rows, cada row tiene `cdkDrag` + handle
- Cuando `groupBy().size > 0`: un `cdkDropList` externo para grupos, y `cdkDropList` interno por cada grupo

- [ ] **Step 1: Reemplazar el bloque de feeds en el template**

Localizar el bloque que empieza en `@for (block of groupedBlocks(); track block.key)` y reemplazarlo con:

```html
<!-- Sin agrupamiento: lista flat draggable -->
@if (groupBy().size === 0) {
  <div
    cdkDropList
    [cdkDropListData]="groupedBlocks()[0]?.rows ?? []"
    (cdkDropListDropped)="onDropItem($event, '__all__')"
    class="feed-list-flat"
  >
    @for (row of groupedBlocks()[0]?.rows ?? []; track row.label) {
      <div
        class="manual-feed-row"
        cdkDrag
        [cdkDragData]="row"
      >
        <!-- Handle -->
        <div class="drag-handle" cdkDragHandle>
          <span></span><span></span><span></span>
        </div>
        <span class="manual-badge"
          [class.badge-gl]="row.feed.league === 'GL'"
          [class.badge-ul]="row.feed.league === 'UL'"
          [class.badge-ml]="row.feed.league === 'ML'">
          {{ row.feed.league }}
        </span>
        <span class="manual-feed-name">{{ row.label }}</span>
        <span class="manual-evo-chain">{{ row.feed.evolutionChain.join(' · ') }}</span>
        <button class="manual-remove-btn" (click)="removeFeed(row.feed)">&#10005;</button>
      </div>
    }
  </div>
}

<!-- Con agrupamiento: drop list por grupo + drop list de grupos -->
@if (groupBy().size > 0) {
  <div
    cdkDropList
    [cdkDropListData]="groupedBlocks()"
    (cdkDropListDropped)="onDropGroup($event)"
    class="groups-container"
  >
    @for (block of groupedBlocks(); track block.key) {
      <div cdkDrag [cdkDragData]="block" class="group-block-wrap">

        @if (block.label) {
          <div class="group-header" (click)="toggleCollapse(block.key)">
            <!-- Handle de grupo -->
            <div class="group-drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
              <span></span><span></span><span></span>
            </div>
            <span class="group-header-label">{{ block.label }}</span>
            <div class="group-header-meta">
              <span class="group-count">{{ block.rows.length }} item{{ block.rows.length !== 1 ? 's' : '' }}</span>
              <span class="group-chevron" [class.collapsed]="isCollapsed(block.key)">&#9660;</span>
            </div>
          </div>
          <!-- Ghost del grupo al arrastrarlo -->
          <div *cdkDragPreview class="group-preview">
            {{ block.label }} &nbsp;({{ block.rows.length }} items)
          </div>
        }

        @if (!isCollapsed(block.key)) {
          <div
            cdkDropList
            [cdkDropListData]="block.rows"
            (cdkDropListDropped)="onDropItem($event, block.key)"
            class="group-inner-list"
          >
            @for (row of block.rows; track row.label) {
              <div
                class="manual-feed-row"
                cdkDrag
                [cdkDragData]="row"
              >
                <div class="drag-handle" cdkDragHandle>
                  <span></span><span></span><span></span>
                </div>
                <span class="manual-badge"
                  [class.badge-gl]="row.feed.league === 'GL'"
                  [class.badge-ul]="row.feed.league === 'UL'"
                  [class.badge-ml]="row.feed.league === 'ML'">
                  {{ row.feed.league }}
                </span>
                <span class="manual-feed-name">{{ row.label }}</span>
                <span class="manual-evo-chain">{{ row.feed.evolutionChain.join(' · ') }}</span>
                <button class="manual-remove-btn" (click)="removeFeed(row.feed)">&#10005;</button>
              </div>
            }
          </div>
        }

      </div>
    }
  </div>
}
```

Nota: `*cdkDragPreview` es una directiva estructural — requiere que `CommonModule` o `NgIf` este importado, o usar la sintaxis alternativa `<ng-template cdkDragPreview>`. En Angular 17 standalone con control flow `@if`, usar:

```html
<ng-template cdkDragPreview>
  <div class="group-preview">{{ block.label }} ({{ block.rows.length }} items)</div>
</ng-template>
```

en lugar de `*cdkDragPreview`.

- [ ] **Step 2: Agregar estilos de contenedor al styles del componente**

```css
.feed-list-flat { display: flex; flex-direction: column; gap: 5px; }
.groups-container { display: flex; flex-direction: column; gap: 0; }
.group-block-wrap { display: flex; flex-direction: column; }
.group-inner-list { display: flex; flex-direction: column; gap: 5px; padding-left: 8px; border-left: 2px solid var(--border); margin-bottom: 10px; }
```

- [ ] **Step 3: Verificar compilacion**

```bash
npx ng build --configuration=development 2>&1 | tail -20
```
Esperado: sin errores. Si hay error de `*cdkDragPreview`, reemplazar con `<ng-template cdkDragPreview>` como se indica arriba.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(dnd): template drag-drop flat y agrupado en feeds pendientes"
```

---

## Task 5: Prueba manual en el browser

**Files:** ninguno — solo verificacion

- [ ] **Step 1: Levantar dev server**

```bash
npx ng serve --open
```

- [ ] **Step 2: Navegar a PVP Generator > Manual Search**

URL: `http://localhost:4200` > tab PVP Generator

- [ ] **Step 3: Probar modo sin grupos**

1. Buscar 3-4 Pokemon distintos (ej: Tyranitar, Altaria, Medicham)
2. Verificar que aparece handle (⠿) al hacer hover en cada fila
3. Arrastrar fila de posicion 3 a posicion 1 — verificar que el orden cambia
4. Verificar que el ghost flotante se ve con sombra azul
5. Verificar que los vecinos se desplazan mientras arrastras
6. Clickear "Sort por Rank" — verificar que sobreescribe el orden manual

- [ ] **Step 4: Probar modo con grupos**

1. Activar agrupamiento "Liga"
2. Verificar handle en cada fila (mover dentro del mismo grupo GL)
3. Verificar handle en el header del grupo (arrastrarlo — mueve el grupo completo)
4. Verificar ghost del grupo muestra "GL (3 items)"

- [ ] **Step 5: Probar en touch (mobile sim)**

En Chrome DevTools, activar modo mobile (iPhone SE o similar), verificar que el drag funciona con touch.

- [ ] **Step 6: Commit final si todo OK**

```bash
git add -p
git commit -m "feat(dnd): drag & drop reordenamiento en feeds pendientes de manual search"
```

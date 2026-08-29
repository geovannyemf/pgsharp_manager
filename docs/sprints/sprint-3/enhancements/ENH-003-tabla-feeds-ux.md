# ENH-003 — UX Tabla Feeds a Agregar

**Sprint:** 3
**Status:** Completado
**Componente:** `manual-search.component.ts`

---

## Objetivo

Mejorar la tabla de "Feeds a agregar" en la busqueda manual con header de columnas, IVs visibles, ordenamiento por IVs, evo chain con nombres, preview de agrupacion y drag & drop.

## Funcionalidades

### Header de tabla
- Fila fija con columnas: (drag) / Liga / Feed / Evo chain / IVs / (remove)
- CSS: `.feed-table-header` con layout flex alineado a las celdas

### Columna IVs
- Muestra `minAtk/minDef/minSta` de cada feed en formato `15/14/9`
- Ancho fijo 72px, fuente mono, alineado a la derecha

### Sort por IVs
- `SortField` extendido con `'ivs'`
- Orden: atk primero, def como desempate, sta como segundo desempate
- Boton "IVs" en el sort bar con flecha igual que los otros sorts

### Evo chain expand/collapse
- Signal `evoExpanded` — toggle con click en header "Evo chain [+]/[-]"
- **Contraido (default):** un solo pokemon muestra primer nombre (dex->nombre via `POKEMON_NAMES`); agrupado muestra `x6 pokemon` en color accent
- **Expandido:** un solo pokemon muestra cadena completa (`Chespin > Quilladin > Chesnaught`); agrupado muestra una linea por cada pokemon del grupo
- Helper `evoChainNames(chain: number[]): string` para mapeo dex->nombre en template

### groupByIvs preview en lista pendientes
- Cuando toggle "Agrupar IVs" esta ON, la lista de pendientes colapsa visualmente filas con mismo `league|dist|atk|def|sta`
- Fila representativa usa `formatFeedNameGrouped`; muestra `x{count} pokemon` en evo chain
- Boton X elimina todos los feeds del grupo via `removeFeedGroup(feeds[])`
- Filas de un solo pokemon mantienen nombre normal sin badge de grupo

### Drag & Drop feeds pendientes
- `@angular/cdk` DragDropModule integrado
- Lista flat: `cdkDropList` + `cdkDrag` por fila, `onDropItem()` reordena `pendingFeeds`
- Lista agrupada: `cdkDropList` de grupos + `cdkDropList` interno por grupo; `onDropGroup()` reordena bloques

## Archivos modificados
- `src/app/pages/pvp-generator/manual-search.component.ts`

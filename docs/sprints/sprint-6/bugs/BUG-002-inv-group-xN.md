# BUG-002: generador ligas -- subfeed xN comportamiento y estilos

**Sprint:** 6
**Branch:** feature/pvp-inventory
**Estado:** Corregido

## Bugs corregidos

### 1. invGroupCount marcaba todos los subs como owned al agregar uno
**Causa:** `isOwnedPokemon` verifica por `dex_liga`. Todos los subs de un grupo xN comparten dex,
entonces al agregar uno el badge saltaba de `0/N` a `N/N`.
**Fix:** `invGroupCount` y `invGroupTotal` deduplicar por dex antes de contar.

### 2. highlight-row en grupo xN se activaba con uno solo en inventario
**Fix:** condicion cambiada a `invGroupCount === invGroupTotal` (todos los dex unicos owned).

### 3. Estilos subfeed: wrapper sin borde de liga
**Fix:** subfilas expandidas envueltas en `div.group-card-wrap.[badge-liga]` igual a manual-search.
Borde 1.5px del color de liga (GL=rojo, UL=cyan, ML=dorado).

### 4. Nombre subfeed mostraba solo `sub.pokemon`
**Fix:** metodo `subLabel(sub, row)` genera nomenclatura completa: `pfx LG rank - dist/nivel`.
Color del nombre = color de la liga via `subLabelColor()`.

## Archivos afectados
- `src/app/pages/pvp-generator/results-table.component.ts`
- `src/app/pages/pvp-generator/results-table.component.html`
- `src/app/pages/pvp-generator/results-table.component.css`

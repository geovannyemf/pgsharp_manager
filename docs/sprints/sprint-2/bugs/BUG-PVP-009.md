# BUG-PVP-009 — Evo chain CSS overlap + groupByIvs sin persistencia

## Descripcion
Dos issues en la tabla de feeds pendientes (manual-search):

1. La columna "Evo Chain" se solapaba con las columnas LV e IVS cuando el texto era largo.
2. El toggle "Agrupar IVs" no guardaba su estado entre recargas del navegador (siempre arrancaba en OFF).

## Fix
1. `.manual-evo-chain` y `.col-evo`: ancho fijo 220px con `white-space: normal; word-break: break-word` — el texto hace wrap dentro de la celda sin empujar las otras columnas.
2. `groupByIvs` inicializa leyendo `localStorage.getItem('pvp_groupByIvs')` (default `true`). El metodo `toggleGroupByIvs()` escribe en localStorage al cambiar.

**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Estado
✅ Resuelto

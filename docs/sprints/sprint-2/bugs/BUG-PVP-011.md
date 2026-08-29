# BUG-PVP-011: Nombre de feed muestra LVxx en lugar de BAS/MED/MAX

**Fecha:** 2026-07-27
**Estado:** ✅ Resuelto
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Descripcion

Los feeds generados en Busqueda Manual mostraban el nivel como sufijo numerico
(`Deci GL 582 - UNLIM - LV20`) en lugar del sufijo de modo (`BAS`, `MED`, `MAX`).

## Causa

1. El `computed groupedBlocks` estaba cacheado con codigo anterior — Angular HMR no
   recompilo el metodo correctamente hasta reinicio completo del servidor.
2. Error de tipos TS: `FeedRow.levelMode` era requerido pero el DnD inferfa el tipo
   viejo sin ese campo, causando error de compilacion que bloqueaba el rebuild.

## Fix

- `FeedRow.levelMode` y `lvmax` marcados como opcionales (`?`) para compatibilidad con DnD
- Non-null assertion (`!`) en los 3 usos de `SUFFIX[row.levelMode]`
- `groupedBlocks` expande filas por modo nivel con sufijos `BAS`/`MED`/`MAX`
- `addToFeeds` usa directamente las filas de `groupedBlocks` (ya expandidas)

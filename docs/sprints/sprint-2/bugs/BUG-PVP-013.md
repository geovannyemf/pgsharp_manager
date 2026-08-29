# ENH-PVP-013: Agrupar por Nivel + sufijo BAS/MED/MAX en nombre de feed

**Fecha:** 2026-07-27
**Estado:** ✅ Aplicado
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Descripcion

Dos mejoras relacionadas al manejo de niveles en la tabla de feeds pendientes:

1. **Nuevo chip "Nivel"** en la barra de agrupado (junto a Liga, Dist., Pokemon).
   Agrupa las filas por modo de nivel (BAS / MED / MAX).

2. **Filas expandidas por modo**: la tabla pendiente ahora muestra una fila por cada
   combinacion de (pokemon x liga x distancia x modo nivel). Si hay 3 modos activos
   y 2 distancias, cada pokemon genera 6 filas.

3. **Sufijo en nombre**: todos los feeds llevan `- BAS`, `- MED` o `- MAX` al final
   del nombre, tanto en la tabla pendiente como al guardarse en el state.

## Cambios clave

- `GroupCriterion` extendido con `'nivel'`
- `groupedBlocks` itera `levelList` ademas de distancias
- `addToFeeds` usa las filas de `groupedBlocks` directamente (sin re-calcular modos)
- Key de agrupado por IVs incluye `levelMode` para no mezclar niveles distintos

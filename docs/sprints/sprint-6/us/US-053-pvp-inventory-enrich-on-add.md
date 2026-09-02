# US-053 -- PVP Inventory Enrich on Add

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Done
**Dependencies:** US-048 (tabla inventario), US-046 (servicio inventario)

---

## User Story

> As a user, I want to see rank, IVs, level, and evolution chain for each Pokemon in my inventory table, so that I can quickly assess my collection without re-searching.

---

## Problem

`InventoryEntry` solo guarda `{ name }`. Para mostrar datos de rank, IVs, nivel y cadena evolutiva en la tabla, habria que calcularlos en tiempo real por cada fila (N llamadas async al cargar). La solucion correcta es enriquecer la entrada al momento del `addToInventory`, persistiendo los datos calculados una sola vez.

---

## Acceptance Criteria

- [x] `InventoryEntry` extiende el modelo con: `rank`, `atkIV`, `defIV`, `hpIV`, `level`, `cp`, `evolutionChain: number[]`
- [x] `addToInventory` llama a `PvpManualSearchService` para obtener esos datos antes de llamar a `bulkAdd`
- [x] `bulkAdd` acepta y persiste el objeto enriquecido en localStorage
- [x] La tabla muestra columnas: CP | Rank | IVs | Nivel | Cadena evolutiva (col-dex eliminada)
- [x] En la columna de cadena evolutiva, el Pokemon activo se resalta con nombre (badge/chip con color de liga); los demas en gris
- [x] Cadena evolutiva completa (incluye evoluciones futuras); fix: `feedPokemons` usa `fullChain` completo, no truncado al pokemon buscado
- [x] Entradas legacy en localStorage se renderizan sin error -- columnas de datos muestran "--"

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Extender `InventoryEntry` con rank/IVs/level/evolutionChain; actualizar `bulkAdd` |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | `addToInventory`: obtener datos enriquecidos antes de `bulkAdd` |
| `src/app/pages/pvp-inventory/pvp-inventory.component.html` | Agregar columnas Rank, IVs, Nivel, Cadena a la tabla existente |
| `src/app/pages/pvp-generator/shared.css` | `.evo-chip.active` para resaltar el dex seleccionado en la cadena |

---

## Notes

- Datos fuente: `PvpManualSearchService.searchPokemonForFeeds` ya retorna rank, IVs, nivel y cadena -- reutilizar sin duplicar logica
- Si el Pokemon no tiene datos disponibles (error de red al agregar), persistir igual con campos `null` y mostrar "--" en tabla
- La cadena evolutiva se muestra como chips inline: `[#001] [#002*] [#003]` donde `*` es el activo
- No recalcular al abrir la tabla -- los datos son snapshot del momento de alta (pueden ser stale entre temporadas, aceptable para inventario personal)
- Compatibilidad backward: `rank ?? '--'`, `evolutionChain ?? []`

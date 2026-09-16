# US-047 -- PVP Inventory Import & Preview

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-046 (servicio inventario), US-037 (cadena evolutiva)

---

## User Story

> As a user, I want to paste a comma-separated list of pokemon names and preview which ones are new vs already in my inventory before confirming, so that I can bulk-add my PVP roster efficiently.

---

## Problem

Agregar pokemon uno a uno es lento cuando el usuario ya tiene una lista armada. La importacion por texto reduce friccion y el preview previene duplicados visibles antes de confirmar.

---

## Acceptance Criteria

- [x] Textarea inline (sin modal) acepta nombres separados por comas con autocomplete de ultimo token
- [x] Nombres reconocidos se resuelven reactivamente contra la Pokedex al tipear
- [x] Chips GL/UL/ML multiselect; GL por defecto; minimo 1 liga requerido; seleccion persiste entre eventos de agregar
- [x] Duplicados (pares ya en inventario) se omiten automaticamente al confirmar
- [x] Boton "Agregar" agrega solo pares nuevos; duplicados silenciados
- [x] Preview de filas `pokemon x liga` con status "Nuevo" / "Ya existe" -- implementado inline
- [x] Resumen N nuevas + M duplicados -- fuera de scope (flujo simplificado)
- [x] Checkbox "Incluir cadena evolutiva" -- descartado (depende de US-037, postergado)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Agregar logica de importacion y preview |
| `src/app/pages/pvp-inventory/pvp-inventory.component.html` | Seccion import: textarea + preview table |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Metodo `bulkAdd(pairs)` que omite duplicados |
| `src/app/services/pvp-generator/pvp-level.service.ts` | Reusar `getEvolutionChainDexes()` para checkbox evo |

---

## Notes

- La resolucion de nombre a dex usa el mismo indice que `PvpManualSearchService.searchPokemonForFeeds()`
- Nombres no reconocidos se muestran en preview con status "No encontrado" (muted) y se omiten
- Checkbox evo = misma logica que US-037 (`getEvolutionChainDexes`) -- extraer a servicio compartido si aun no se hizo
- Referencia visual: mockup 03-inventory-mockup.html, seccion A-4 y A-5

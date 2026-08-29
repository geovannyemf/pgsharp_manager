# US-047 -- PVP Inventory Import & Preview

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-046 (servicio inventario), US-037 (cadena evolutiva)

---

## User Story

> As a user, I want to paste a comma-separated list of pokemon names and preview which ones are new vs already in my inventory before confirming, so that I can bulk-add my PVP roster efficiently.

---

## Problem

Agregar pokemon uno a uno es lento cuando el usuario ya tiene una lista armada. La importacion por texto reduce friccion y el preview previene duplicados visibles antes de confirmar.

---

## Acceptance Criteria

- [ ] Tab "Importar lista" es el segundo tab del mismo modal de alta (junto a "Busqueda")
- [ ] Textarea acepta nombres separados por comas; chips "Reconocidos (N)" aparecen reactivamente mientras se tipea
- [ ] Chips GL/UL/ML multiselect y counter "N entradas (X × Y)" igual que en tab Busqueda
- [ ] Preview (pantalla separada dentro del modal) muestra filas `pokemon x liga` con status "Nuevo" (accent) o "Ya existe" (warn)
- [ ] Resumen de texto en preview: "N nuevas + M duplicados seran omitidos automaticamente" (duplicados en `--warn`)
- [ ] Checkbox "Incluir cadena evolutiva" expande preview con pre/post evoluciones del mismo grupo
- [ ] Duplicados (pares ya en inventario) se omiten automaticamente al confirmar
- [ ] Boton en preview: "← Editar" vuelve al modal de busqueda/importar (no cierra el modal)
- [ ] Boton "Agregar a inventario" agrega solo los pares con status "Nuevo"

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-inventory.component.ts` | Agregar logica de importacion y preview |
| `src/app/pages/pvp-generator/pvp-inventory.component.html` | Seccion import: textarea + preview table |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Metodo `bulkAdd(pairs)` que omite duplicados |
| `src/app/services/pvp-generator/pvp-level.service.ts` | Reusar `getEvolutionChainDexes()` para checkbox evo |

---

## Notes

- La resolucion de nombre a dex usa el mismo indice que `PvpManualSearchService.searchPokemonForFeeds()`
- Nombres no reconocidos se muestran en preview con status "No encontrado" (muted) y se omiten
- Checkbox evo = misma logica que US-037 (`getEvolutionChainDexes`) -- extraer a servicio compartido si aun no se hizo
- Referencia visual: mockup 03-inventory-mockup.html, seccion A-4 y A-5

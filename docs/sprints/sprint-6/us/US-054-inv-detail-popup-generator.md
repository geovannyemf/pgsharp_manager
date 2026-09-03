# US-054 -- INV Detail Popup in Generator

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-049 (badge INV implementado), US-053

---

## User Story

> As a user, I want to see the inventory detail of a pokemon directly in the generator (dropdown, batch preview, feed rows) without leaving the page, so that I can review my existing entry without losing my current feed configuration.

---

## Problem

El badge INV implementado en US-049 hace navigate a `/pvp-inventory`, perdiendo el estado del generator. El usuario necesita ver los datos del entry (ligas, rank, IVs, CP, fecha) en un popup inline sin redireccion.

---

## Acceptance Criteria

- [x] Al clickear pill INV en dropdown de busqueda, se abre popup de detalle del pokemon en inventario
- [x] Al clickear boton INV en batch import preview, se abre el mismo popup
- [x] Al clickear boton INV en feed rows (flat y grouped), se abre el mismo popup
- [x] Popup muestra: nombre del pokemon, chips de liga (GL/UL/ML) con rank solo para las ligas en que esta en inventario
- [x] Chips de liga son clickeables para cambiar que stats se muestran (cuando tiene mas de una liga)
- [x] Popup muestra para la liga seleccionada: IVs (atk/def/hp), CP, nivel max, cadena evolutiva
- [x] Popup muestra fecha de agregado (`addedAt`) formateada
- [x] Popup tiene boton "Ver en inventario" que activa tab inventario (via Output + activeTab en padre)
- [x] Popup se cierra con X o click fuera del overlay
- [x] Badge/pill INV reemplaza el comportamiento de navigate directo (goToInventory ya no redirige, abre popup)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Signals `invDetailDex/invDetailLiga`, `openInvPopup`, `closeInvPopup`, `goToInventoryTab`, `@Output openInventoryTab`, popup template + estilos |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Conectar `(openInventoryTab)`, pasar `[highlightDex]` a inventario |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Signal `inventoryHighlightDex` |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | `@Input() highlightDex`, `ngOnChanges` con scroll |
| `src/app/pages/pvp-inventory/pvp-inventory.component.html` | `id="inv-{dex}"`, `[class.inv-highlighted]` |
| `src/app/pages/pvp-inventory/pvp-inventory.component.css` | `.inv-highlighted` styles |
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | Fix: `evolutionChain: feedPokemons.map(Number)` (cadena completa) |

---

## Notes

- El popup es un overlay posicionado fixed, sin router ni modal service -- completamente inline en manual-search.component.ts
- Liga seleccionada en el popup: la primera liga en que esta en inventario (GL > UL > ML); chips clickeables para cambiar
- Mockup de referencia: 04-inv-badge-generator.html (Zona 4), artifact https://claude.ai/code/artifact/d0c10775-8046-4569-bda2-21faeab8215e
- `goToInventory()` se convierte en `openInvPopup()` -- el navigate real queda solo en el boton del popup
- Entradas sin `addedAt` (retrocompatibles) muestran "--" en la fecha

# US-045 -- PVP Inventory Sub-tab

**Sprint:** 6
**Story Points:** 2
**Priority:** High
**Status:** Pending
**Dependencies:** US-032 (bottom nav mobile)

---

## User Story

> As a user, I want a dedicated Inventory sub-tab inside the PVP screen, so that I can switch between the generator and my pokemon inventory without leaving the PVP section.

---

## Problem

El inventario PVP necesita un punto de entrada dentro de la pantalla PVP existente sin agregar un sexto tab al nav global (que ya tiene 5 tabs fijos en mobile).

---

## Acceptance Criteria

- [ ] Dentro de la pantalla PVP existen dos sub-tabs: "Generator" e "Inventario"
- [ ] El sub-tab activo se marca con `border-bottom: 2px solid var(--accent)` y texto en `--accent`; el inactivo usa `--muted`
- [ ] Al cambiar de sub-tab no se pierde el estado del generator (resultados, seleccion)
- [ ] El nav global de 5 tabs no cambia
- [ ] El topbar muestra el titulo "PVP" (no "PVP Generator") cuando los sub-tabs estan visibles
- [ ] En desktop el sub-tab se renderiza como tabs horizontales en la parte superior del contenido

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Agregar sub-tabs Generator / Inventario |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Signal `activeSubTab: 'generator' | 'inventory'` |
| `src/app/pages/pvp-generator/shared.css` | Clase `.pvp-subtab` y `.pvp-subtab.active` |

---

## Notes

- El sub-tab de inventario renderiza el componente `PvpInventoryComponent` (creado en US-046)
- Sub-tab activo usa `--accent` (no `--accent2`) segun mockup C-1: `border-bottom:2px solid var(--accent)`, color texto `var(--accent)`
- Referencia visual: mockup 03-inventory-mockup.html, seccion A-1 / B-1

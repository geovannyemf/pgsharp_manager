# US-045 -- PVP Inventory Sub-tab

**Sprint:** 6
**Story Points:** 2
**Priority:** High
**Status:** Done
**Dependencies:** US-032 (bottom nav mobile)

---

## User Story

> As a user, I want a dedicated Inventory sub-tab inside the PVP screen, so that I can switch between the generator and my pokemon inventory without leaving the PVP section.

---

## Problem

El inventario PVP necesita un punto de entrada dentro de la pantalla PVP existente sin agregar un sexto tab al nav global (que ya tiene 5 tabs fijos en mobile).

---

## Acceptance Criteria

- [x] Dentro de la pantalla PVP existen 3 tabs: "Generador de ligas", "Busqueda manual" e "Inventario"
- [x] El tab activo se marca con `border-bottom: 2px solid var(--accent)` y texto en `--accent`; el inactivo usa `--muted`
- [x] Al cambiar de tab no se pierde el estado del generator (resultados, seleccion)
- [x] El nav global de 5 tabs no cambia
- [x] En desktop los tabs se renderizan horizontales en la parte superior del contenido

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

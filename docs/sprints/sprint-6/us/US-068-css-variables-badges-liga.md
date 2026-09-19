# US-068 -- CSS variables badges liga

**Sprint:** 6
**Story Points:** 1
**Priority:** Low
**Status:** Pending
**Dependencies:** --

---

## User Story

> As a developer, I want badge colors to use CSS variables instead of hardcoded literals, so that the design system has a single source of truth for league colors.

---

## Problem

Los literales `#ff3d6b` (GL), `#4fc3f7` (UL), `#ce93d8` (ML) aparecen repetidos en `manual-search.component.ts` (inline styles) y `pvp-inventory.component.css` sin usar las variables `--gl`, `--ul`, `--ml` ya definidas en `shared.css`. Cualquier cambio de color requiere editar multiples archivos.

---

## Acceptance Criteria

- [ ] Los literales de color de liga no aparecen en ningun archivo de estilos del modulo pvp-generator/pvp-inventory
- [ ] Los badges usan `var(--gl)`, `var(--ul)`, `var(--ml)` en su lugar
- [ ] El color visual de los badges es identico al anterior en los 3 modos de liga
- [ ] `shared.css` sigue siendo la unica fuente de verdad para `--gl`, `--ul`, `--ml`

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Reemplazar literales de color por `var(--gl/ul/ml)` en inline styles |
| `src/app/pages/pvp-inventory/pvp-inventory.component.css` | Reemplazar literales de color por `var(--gl/ul/ml)` |

---

## Notes

Refactor puro -- comportamiento identico antes y despues. No requiere cambios en logica ni templates.

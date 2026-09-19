# US-069 -- CSS toolbar a shared

**Sprint:** 6
**Story Points:** 2
**Priority:** Low
**Status:** Pending
**Dependencies:** --

---

## User Story

> As a developer, I want toolbar styles defined once in a shared file, so that changes to the toolbar design only need to be made in one place.

---

## Problem

Los selectores `.inv-toolbar`, `.inv-toolbar-divider`, `.tb-grp`, `.tb-grp-lbl`, `.tb-rail`, `.tz-chip`, `.inv-chip`, `.tb-lg-pill`, `.tb-lg-dot` estan copiados (~95% identicos) en 3 lugares:
- `manual-search.component.ts` lineas 122-152 (inline styles)
- `pvp-generator.component.css` lineas 1-19
- `results-table.component.css` lineas 286-303

---

## Acceptance Criteria

- [ ] Los selectores de toolbar existen una sola vez en `shared.css` o archivo dedicado `toolbar.css`
- [ ] Los 3 archivos origen no contienen copias de esos selectores
- [ ] La toolbar renderiza sin diferencias visuales en `manual-search`, `pvp-generator` y `results-table`
- [ ] No quedan reglas duplicadas en los archivos origen

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/shared.css` | Agregar selectores de toolbar |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Eliminar inline styles de toolbar |
| `src/app/pages/pvp-generator/pvp-generator.component.css` | Eliminar selectores duplicados |
| `src/app/pages/pvp-generator/results-table.component.css` | Eliminar selectores duplicados |

---

## Notes

Atencion: `manual-search` usa inline styles dentro del decorador `@Component`. Moverlos a un CSS global puede requerir revisar `ViewEncapsulation` -- si los estilos no aplican tras el cambio, agregar `ViewEncapsulation.None` o usar `::ng-deep` segun contexto.

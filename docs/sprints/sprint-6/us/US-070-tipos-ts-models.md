# US-070 -- Tipos TS a models/

**Sprint:** 6
**Story Points:** 1
**Priority:** Low
**Status:** Pending
**Dependencies:** --

---

## User Story

> As a developer, I want shared TypeScript types defined in a single models file, so that type changes propagate consistently across the PVP generator module.

---

## Problem

`SortField`, `GroupCriterion` y la interfaz de bloque agrupado (`GroupBlock`/`RankingBlock`) estan declarados localmente en 3 archivos distintos. `SortField` en `manual-search` incluye `'km'` que los otros no tienen -- posible divergencia silenciosa.

Archivos afectados:
- `manual-search.component.ts` linea 33 (`SortField`), linea 32 (`GroupCriterion`), lineas 37-41 (`GroupBlock`)
- `results-table.component.ts` linea 30 (`SortField`), linea 31 (`GroupCriterion`), lineas 24-28 (`RankingBlock`)
- `pvp-generator.component.ts` linea 22 (`SortField`)

---

## Acceptance Criteria

- [ ] `SortField`, `GroupCriterion` y la interfaz de bloque agrupado existen en `src/app/models/pvp-generator/`
- [ ] Los 3 archivos origen importan desde `models/` y eliminan sus declaraciones locales
- [ ] El compilador no reporta errores de tipo tras el cambio
- [ ] La divergencia de `SortField` (`'km'` en manual-search) esta resuelta explicitamente (tipo union o tipo extendido)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/models/pvp-generator/pvp-sort.types.ts` (nuevo) | Crear con `SortField`, `GroupCriterion`, interfaz de bloque |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Importar desde models/, eliminar declaraciones locales |
| `src/app/pages/pvp-generator/results-table.component.ts` | Importar desde models/, eliminar declaraciones locales |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Importar desde models/, eliminar declaracion local |

---

## Notes

Refactor puro. Verificar antes de mover que las firmas son identicas o documentar la diferencia (`'km'` en `SortField`).

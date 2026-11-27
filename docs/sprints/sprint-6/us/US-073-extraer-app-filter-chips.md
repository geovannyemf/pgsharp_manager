# US-073 -- Extraer app-filter-chips como componente compartido

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** --

---

## User Story

> Como desarrollador, quiero un componente `app-filter-chips` reutilizable,
> para que las pills de dist/nivel/liga no esten duplicadas en 3 componentes distintos.

---

## Problem

Las pills de filtro (liga, distancia, nivel) estan copiadas en `manual-search`,
`options-form` y `pvp-inventory`. Cada copia tiene su propia logica de toggle
y sus opciones hardcodeadas. Cualquier cambio visual o de comportamiento
requiere modificar 3 archivos.

---

## Acceptance Criteria

- [ ] AC-01: Componente standalone en `src/app/shared/filter-chips/filter-chips.component.ts`
- [ ] AC-02: Selector `app-filter-chips` con inputs `variant`, `options`, `selected` y output `toggle`
- [ ] AC-03: `manual-search` migrado (dist, nivel, liga)
- [ ] AC-04: `options-form` migrado (dist, nivel)
- [ ] AC-05: `pvp-inventory` migrado (liga)
- [ ] AC-06: `distanceOptions`, `toggleDistance()`, `hasDistance()` eliminados de los archivos origen
- [ ] AC-07: Comportamiento identico al actual en los 3 consumidores

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/filter-chips/filter-chips.component.ts` | Crear |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Migrar pills + eliminar logica duplicada |
| `src/app/pages/pvp-generator/options-form.component.ts` | Migrar pills dist/nivel |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Migrar pills liga |

---

## Notes

- Reutiliza clases CSS existentes de `shared.css`: `.pill`, `.pill-dist`, `.pill-nivel`, `.pill-gl`, `.pill-ul`, `.pill-ml`
- No agrega tokens nuevos
- Spec: `docs/specs/SPEC-2026-11-26-app-filter-chips.md`

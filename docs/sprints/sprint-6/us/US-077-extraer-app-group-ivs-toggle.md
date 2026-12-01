# US-077 -- Extraer app-group-ivs-toggle como componente compartido

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** --

---

## User Story

> Como desarrollador, quiero un componente `app-group-ivs-toggle` reutilizable,
> para que el toggle "Agrupar IVs" no este duplicado en 3 lugares con estados independientes.

---

## Problem

El HTML del toggle "Agrupar IVs" esta copiado identico en 3 lugares:
- `manual-search.component.ts` ~L831 (persiste en localStorage)
- `options-form.component.html` L30-47 (rama mobile) y L83-96 (rama desktop) -- mismo bloque en dos layouts responsivos `@if (isMobile())`

Cada copia tiene su propio estado independiente. El usuario puede tener el toggle en ON
en busqueda manual y en OFF en generador de ligas sin saberlo. Cualquier cambio visual
requiere editar 3 archivos.

Ademas, cuando el toggle se desactiva, `expandedIvGroups` en `results-table` no se resetea,
dejando grupos "recordados" que reaparecen pre-expandidos si el toggle se reactiva.

---

## Acceptance Criteria

- [x] AC-01: Componente standalone en `src/app/shared/group-ivs-toggle/group-ivs-toggle.component.ts`
- [x] AC-02: Selector `app-group-ivs-toggle`, input `value: boolean`, output `toggle: EventEmitter<void>`
- [x] AC-03: `manual-search` migrado -- HTML duplicado eliminado, conserva `groupByIvs signal` y `toggleGroupByIvs()`
- [x] AC-04: `options-form` migrado -- `groupByIvs: boolean` local eliminado, ambos bloques HTML reemplazados
- [x] AC-05: `pvp-generator` actualizado -- pasa `[groupByIvs]="groupByIvs()"` a options-form que lo propaga
- [x] AC-06: `results-table` -- resetear `expandedIvGroups` a `new Set()` cuando recibe `groupByIvs = false`
- [x] AC-07: Comportamiento identico al actual en ambos consumidores
- [x] AC-08: `role="switch"` y `aria-checked` en el elemento raiz del componente

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/group-ivs-toggle/group-ivs-toggle.component.ts` | Crear |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Migrar HTML card, conservar signal |
| `src/app/pages/pvp-generator/options-form.component.ts` | Eliminar `groupByIvs: boolean` local |
| `src/app/pages/pvp-generator/options-form.component.html` | Reemplazar bloques duplicados L30-47 y L83-96 |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Usar `[value]="groupByIvs()"` |
| `src/app/pages/pvp-generator/results-table.component.ts` | Reset `expandedIvGroups` al desactivar |

---

## Notes

- El componente NO maneja localStorage internamente. El padre decide si persiste.
- `manual-search` conserva su `groupByIvs signal` y `toggleGroupByIvs()` -- solo migra el HTML.
- `options-form` emite el nuevo valor via `@Output() fetch` al padre como ya lo hace hoy.
- La descripcion del componente debe ser visible siempre (no solo cuando ON).
- Spec: `docs/specs/SPEC-2026-12-01-app-group-ivs-toggle.md`

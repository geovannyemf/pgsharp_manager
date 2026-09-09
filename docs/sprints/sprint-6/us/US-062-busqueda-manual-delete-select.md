# US-062 -- Busqueda Manual: Eliminar y Seleccion Multiple

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-036

---

## User Story

> As a user, I want to select and delete multiple results from the Busqueda Manual list, so that I can clean up unwanted entries without deleting them one by one.

---

## Problem

La pantalla de Busqueda Manual no tiene multiseleccion ni forma de eliminar varios resultados a la vez. El mockup 07 define dos variantes: checkbox column (opcion A) y modo seleccion via X button (opcion B).

---

## Acceptance Criteria

- [x] Existe mecanismo de seleccion multiple en la lista de resultados de Busqueda Manual
- [x] Cada fila tiene un indicador de seleccion (checkbox `.chk` con toggle)
- [x] Al seleccionar items aparece toolbar contextual con contador + boton "Eliminar seleccionados"
- [x] "Seleccionar todos" disponible en el header de tabla (checkbox `toggleAllFeeds`)
- [x] El bulk delete usa el patron toast + undo -- sin confirm() bloqueante
- [x] Fila seleccionada tiene fondo `rgba(239,68,68,.06)` (`.row-sel`)
- [x] En mobile: longpress 500ms en filas activa seleccion (`startLongPressFeed`)
- [x] El drag-handle de reordenacion sigue funcionando (cdkDrag activo)

---

## Variante a implementar

Usar **Opcion B** (modo seleccion via X button): el boton X individual hace toggle de seleccion cuando hay al menos un item seleccionado. Mas limpio visualmente que la columna de checkboxes permanente.

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Agregar `selected = signal<Set>`, `selectMode`, metodos toggle/deleteSelected |

---

## Design Reference

- `docs/mockups/07-busqueda-manual-delete-select.html` (opcion B)

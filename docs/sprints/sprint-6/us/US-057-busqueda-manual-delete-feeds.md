# US-057 -- Columna seleccion y eliminacion en busqueda manual

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-056 (expand IV group), US-055 (owned badge)

---

## User Story

> Como usuario del PVP Generator, quiero seleccionar feeds de la tabla de busqueda manual y eliminarlos en bloque, para limpiar la lista sin tener que borrar todo.

---

## Problem

La tabla de resultados de busqueda manual no permite seleccion multiple ni eliminacion parcial. El unico control es "Clear all", que obliga a borrar todo.

El patron ya existe en la pagina Feeds Pokemon (`toggleAll`, `toggleSelect`, `deleteSelected`) -- se replica aqui.

---

## Acceptance Criteria

- [x] La tabla tiene una columna checkbox separada al inicio de cada fila (`.col-chk`, 22px).
- [x] El **header** tiene checkbox toggle-all que selecciona/deselecciona todos (`toggleAllFeeds()`).
- [x] Cada **fila** tiene checkbox individual; click en cualquier parte de la fila tambien selecciona.
- [x] Cuando hay >= 1 seleccionado, aparece boton "Eliminar (N)" en el footer de acciones.
- [x] Boton X en cada fila elimina directamente con `notif.showDelete` (undo disponible).
- [x] Al eliminar, las filas restantes no cambian de posicion (`freezeIvOrder`, `ivGroupOrder`, IDs estables).
- [x] Si no hay nada seleccionado, el boton de eliminar no es visible.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Agregar signal `selected`, metodos `toggleAll`, `toggleSelect`, `allSelected`, `deleteSelected` -- mismo patron que `FeedsComponent` |
| `src/app/pages/pvp-generator/manual-search.component.html` (inline) | Agregar columna de seleccion en header y filas; boton "Eliminar seleccionados" en toolbar |

---

## Reference

Patron a replicar: `src/app/pages/feeds.component.ts` lineas 275-297 (`toggleSelect`, `toggleAll`, `deleteSelected`).

## Notes

- La seleccion opera sobre feeds del preview (lista actual visible), no sobre grupos/hijos por separado.
- Usar el mismo icono y estilo visual que Feeds Pokemon para consistencia.
- `deleteSelected` debe llamar los metodos existentes `removeFeed` / `removeChildFeed` / `removeFeedGroup` segun el tipo de entrada seleccionada -- o simplemente filtrar y reconstruir la lista.
- Mockup de referencia: `docs/mockups/06-toast-delete-feedback.html` (toast con undo)
- Mockup de referencia: `docs/mockups/07-busqueda-manual-delete-select.html` (checkbox + eliminar seleccionados)

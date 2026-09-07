# US-055 -- Badge owned + filtro tri-estado en PVP Generator

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-054 (inv-detail-popup-generator)

---

## User Story

> Como usuario de PVP Generator, quiero ver si ya tengo un pokemon en mi inventario directamente en la fila de resultados, sin cambiar de tab, para decidir si agregarlo a feeds o al inventario sin perder el contexto actual.

---

## Problem

El usuario debe navegar al tab de Inventario para saber si ya tiene un pokemon. La separacion en tabs convierte una consulta frecuente (20x/sesion) en un flujo de 3 pasos. El popup de inventario ya existe pero solo se abre desde el `inv-pill` -- no hay indicador en la tabla de resultados principal ni en busqueda manual (tabla de feeds pendientes).

---

## Acceptance Criteria

- [x] Cada fila de la tabla de resultados en Busqueda Manual muestra un badge verde si el pokemon ya esta en inventario, con las ligas que tiene (GL, UL, ML)
- [x] El badge es clicable y abre el popup de detalle de inventario existente (US-054)
- [x] Las filas sin inventario muestran un boton `+ Inventario` que agrega directamente via `PvpInventoryService.bulkAdd()` sin navegar al tab
- [x] Hay un filtro tri-estado en el header de la seccion: Todos / Tengo / Me falta
- [x] El filtro filtra las filas visibles con un `computed` (no reconsulta red)
- [x] Las filas owned tienen un highlight de fondo sutil (verde muy baja opacidad)
- [x] Filas owned muestran badge INV clickeable en lugar de boton -- UX equivalente al "Agregado" deshabilitado del mockup

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Agregar signal `filterMode` ('all'/'owned'/'missing'), computed de filas filtradas, columna owned en tabla de feeds pendientes, btn `+ Inventario` inline |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Verificar que `isOwned()` y `ligsOwned()` sean O(1) -- si usan `.find()` sobre array, convertir a `Map` o `Set` computed |

---

## Design

Mockup aprobado: `docs/mockups/05-pvp-owned-badge-filtro.html`

Componentes reutilizados:
- `.inv-pill` (estilos existentes en manual-search) -- base del owned-badge
- `highlight-row` (ya existe en manual-search) -- aplicar como `row-owned`
- `.btn` `.btn-sm` -- base del btn-inv

Componentes nuevos:
- `.filter-pill` tri-estado (Todos / Tengo / Me falta)
- `.btn-inv` con estado `already` (disabled)

---

## Notes

- El tab de Inventario se mantiene para CRUD completo (editar IVs, eliminar). El badge resuelve consulta, no edicion.
- El popup de detalle (US-054) sigue siendo el puente: badge → popup → "Ver en inventario" → tab con highlight.
- No agregar el badge en `results-table.component.ts` (Generador de Ligas) en esta US -- ese es alcance de una US separada si se valida la necesidad.
- El filtro tri-estado es local al componente, no persiste en localStorage.

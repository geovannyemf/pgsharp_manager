# US-059 -- PVP Toolbar Rediseno

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Pending
**Dependencies:** US-057, US-058

---

## User Story

> Como usuario del generador PVP, quiero un toolbar con jerarquia visual clara separado en 2 filas por funcion, para poder filtrar, agrupar, ordenar y nombrar mis feeds de forma intuitiva sin confundir las acciones.

---

## Problem

El toolbar actual tiene todos los controles al mismo nivel visual (una sola fila, mismo estilo para todo), lo que hace imposible distinguir que es un filtro, que es una accion de organizacion y que es una accion de I/O. Ademas faltaban controles de Ordenar y Filtrar por liga.

---

## Acceptance Criteria

- [ ] Fila 1 (stats + acciones): muestra 24 feeds, conteo por inventario (con dot verde/gris), conteo por liga con color de liga (GL rosa, UL cyan, ML oro con glow). Import y Export siempre visibles a la derecha como botones con borde.
- [ ] Fila 2 (controles): 4 zonas separadas por divisor vertical -- Agrupar | Ordenar | Filtrar | Nombrar
- [ ] Agrupar: multi-toggle neutro -- Liga, Dist., Pokemon, Nivel. Activo: surface3 + border2 + text blanco.
- [ ] Ordenar: exclusivo neutro -- Nombre, Rank, KM, Dex, IVs. Solo un activo a la vez.
- [ ] Filtrar: chips Con inv. (activo verde) y Sin inv. (activo naranja) + chips GL/UL/ML con color de liga al activar y glow.
- [ ] Nombrar: dropdown compacto -- Corto, Con rank, Con km, Completo.
- [ ] Import/Export no colapsan y no estan relacionados con los filtros.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Reestructurar toolbar en 2 filas, agregar zona Filtrar con chips de liga, separar Import/Export a fila 1 |

---

## Notes

- Mockup aprobado: `docs/mockups/08-pvp-busqueda-manual-toolbar.html`
- Color de liga exclusivo en zona Filtrar -- Agrupar y Ordenar usan solo gris neutro
- `filterMode` actual (all/owned/missing) se reemplaza por chips multi-toggle independientes: `filterInv` (con/sin) + `activeLeagues` (GL/UL/ML) ya existente
- `sortBy` signal ya existe en el TS -- solo falta el control en la UI
- Ordenar: exclusivo (setChip). Agrupar y Filtrar: multi-toggle (toggleChip).

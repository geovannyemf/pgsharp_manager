# US-048 -- PVP Inventory List View

**Sprint:** 6
**Story Points:** 2
**Priority:** High
**Status:** Done
**Dependencies:** US-046 (servicio inventario)

---

## User Story

> As a user, I want to see all my PVP pokemon grouped by league with stats and a filter, so that I can quickly review and manage my inventory.

---

## Problem

Una vez cargado el inventario, el usuario necesita una vista clara para consultar, filtrar y eliminar entradas sin tener que re-abrir el flujo de alta.

---

## Acceptance Criteria

- [x] Stats row: contadores GL / UL / ML / Total reactivos via Signal
- [x] Lista agrupada por liga: seccion GL primero, luego UL, luego ML
- [x] Cada seccion tiene header coloreado (fondo semitransparente de la liga, texto en color liga, contador "N item")
- [x] Tabla con columnas: chip liga / nombre / #dex / boton eliminar; barra lateral izquierda del color de la liga por fila
- [x] Eliminar un par `dex_liga` lo remueve de localStorage y actualiza contadores en tiempo real
- [x] Columnas Pokemon / CP / Rank / Nivel ordenables asc/desc al hacer click en el header; flecha indicadora de columna activa
- [x] Si el inventario queda vacio, se muestra el empty-state
- [ ] Filtro de liga (chips GL/UL/ML) -- omitido por decision de UX (simplificacion)
- [ ] Busqueda por nombre inline -- omitido por decision de UX (simplificacion)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-inventory/pvp-inventory.component.html` | Seccion lista: stats + filtros + grupos |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Computed signals para stats y lista filtrada |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Metodo `remove(dex_liga)`, signal `inventory$` |
| `src/app/pages/pvp-generator/shared.css` | `.league-section`, `.league-header`, `.pkmn-row` si no existen |

---

## Notes

- `.league-dot.gl/ul/ml` y `.league-name.gl/ul/ml` ya definidos en el mockup -- verificar si existen en shared.css antes de agregar
- Orden fijo de secciones: GL > UL > ML (independiente de cuantas entradas tenga cada una)
- Referencia visual: mockup 03-inventory-mockup.html, seccion A-6

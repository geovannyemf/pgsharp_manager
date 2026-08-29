# US-044 -- Farm Spots mobile (tabla -> lista)

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-032 (bottom-nav), `BreakpointObserver` CDK

---

## User Story

> Como usuario mobile, quiero ver mis farm spots como lista vertical con coordenadas y chips de pokemon, para gestionar spots sin scroll horizontal ni interaccion de mapa.

---

## Problem

`FarmSpotsComponent` tiene una tabla con sort por columnas, expand/collapse por fila y datos meta (stops, gyms, spawnRate). En mobile todo eso es inutilizable. El mapa no es necesario en mobile -- la edicion via modal es suficiente.

---

## Acceptance Criteria

- [ ] `@if (isMobile())` bifurca template: tabla en desktop, `.farmspot-list` en mobile
- [ ] `.farmspot-list` muestra `filtered()` completo -- misma logica de busqueda que desktop
- [ ] `.farmspot-item` por cada spot: dot + info + pkmn chips + acciones
- [ ] `.farmspot-dot` punto coloreado 8px (color `var(--accent)` por defecto)
- [ ] `.farmspot-name` nombre del spot con ellipsis
- [ ] `.farmspot-coords` muestra `lat, lng` en Space Mono
- [ ] `.pkmn-chip` por cada pokemon del spot (si `spot.pokemons` o campo equivalente existe)
- [ ] Botones editar y eliminar en cada fila
- [ ] Boton editar abre el modal existente con todos los campos (incluye stops/gyms/spawnRate)
- [ ] Search input funcional -- filtra por nombre y pais igual que desktop
- [ ] Boton `+ Agregar spot` abre `showModal`
- [ ] Sort por columnas omitido en mobile -- no es critico
- [ ] `allExpanded` / `expandedRows` ignorados en mobile -- no aplica en lista plana
- [ ] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [ ] Zero regresion en desktop

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/farm-spots/farm-spots.component.ts` | Agregar `isMobile` signal via `BreakpointObserver`, bifurcar template con `@if (isMobile())` |
| `src/app/pages/farm-spots/farm-spots.component.html` | Agregar bloque mobile `.farmspot-list` debajo del bloque desktop existente |
| `src/app/pages/farm-spots/farm-spots.component.css` | Agregar `.farmspot-list`, `.farmspot-item`, `.farmspot-dot`, `.farmspot-info`, `.farmspot-name`, `.farmspot-coords`, `.farmspot-pkmn`, `.pkmn-chip` dentro de `@media (max-width: 768px)` |

---

## Notes

- `FarmSpotsComponent` usa archivo `.html` separado (templateUrl) -- el bloque mobile va en ese HTML, no inline.
- Verificar el modelo `FarmSpot` para el campo de pokemons antes de implementar `.pkmn-chip`; si no existe, omitir los chips.
- Los datos secundarios (stops/gyms/spawnRate/community/peakHours) solo se editan via modal -- no se muestran en la lista mobile.
- Mockup de referencia: `docs/mockups/prototypes/02-mobile-epic.html` -- screen "Farm Spots".

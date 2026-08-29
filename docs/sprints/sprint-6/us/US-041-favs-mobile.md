# US-041 -- Favoritos mobile (tabla -> cards)

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Pending
**Dependencies:** US-032 (bottom-nav), `BreakpointObserver` CDK

---

## User Story

> Como usuario mobile, quiero ver mis puntos favoritos como lista de cards en lugar de una tabla, para poder leer las coordenadas y zona horaria sin scroll horizontal.

---

## Problem

La tabla de Favoritos tiene 6 columnas (indice, nombre, lat, lng, zona, acciones). En viewport 390px produce scroll horizontal que hace inutilizable la pantalla en mobile.

---

## Acceptance Criteria

- [ ] `@if (isMobile())` bifurca template: tabla en desktop, `.fav-list` en mobile
- [ ] `.fav-list` muestra todas las filas de `filtered()` -- mismo filtro que desktop
- [ ] `.fav-card::before` franja lateral 3px con `--card-rc` por region:
  - NA (`America/...`) = `var(--accent2)` azul
  - LA (`America/Sao_Paulo`, `Argentina`, `Santiago`, `Bogota`, `Lima`) = `var(--accent)` verde
  - EU (`Europe/...`) = `var(--warn)` naranja
  - AS (`Asia/...`) = `#a855f7` purpura
  - OC (`Australia/...`, `Pacific/...`) = `#f59e0b` amarillo
  - Default = `var(--border)` gris
- [ ] `.fav-num` muestra indice (`fav._i + 1`)
- [ ] `.fav-name` muestra nombre con `text-overflow: ellipsis`
- [ ] `.fav-coords` muestra `lat, lng` en Space Mono
- [ ] `.fav-tz` muestra zona horaria como tag
- [ ] Botones editar y eliminar visibles en cada fila
- [ ] Search input funcional -- filtra igual que en desktop
- [ ] Boton `+ Agregar` abre `modalOpen`
- [ ] Boton `Pegar JSON` abre `pasteOpen`
- [ ] Stat row visible: total puntos / zonas / regiones
- [ ] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [ ] Zero regresion en desktop -- todo el CSS mobile dentro de `@media (max-width: 768px)`

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/favs.component.ts` | Agregar `isMobile` signal, bifurcar template con `@if (isMobile())`, agregar bloque mobile |
| `src/styles.css` | Agregar `.fav-list`, `.fav-card`, `.fav-card::before`, `.fav-num`, `.fav-info`, `.fav-name`, `.fav-coords`, `.fav-tz`, `.fav-actions` dentro de `@media (max-width: 768px)` |

---

## Notes

- Logica de color por region se deriva de `fav.tz` con un helper privado en el componente o una funcion pura en el template via `[ngClass]`.
- Los modales existentes (`app-modal`) no requieren cambios -- funcionan igual en mobile.
- Mockup de referencia: `docs/mockups/prototypes/02-mobile-epic.html` -- screen "Favoritos".
- Patron `::before` identico al de US-034 (poke-cards); solo cambia la variable `--card-rc` vs `--card-lc`.

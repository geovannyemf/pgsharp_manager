# US-059 -- PVP Toolbar Rediseno

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Done
**Dependencies:** US-057, US-058

---

## User Story

> Como usuario del generador PVP, quiero un toolbar con jerarquia visual clara separado en 2 filas por funcion, para poder filtrar, agrupar, ordenar y nombrar mis feeds de forma intuitiva sin confundir las acciones.

---

## Problem

El toolbar anterior tenia todos los controles al mismo nivel visual (una sola fila, mismo estilo para todo), lo que hace imposible distinguir que es un filtro, que es una accion de organizacion y que es una accion de I/O.

---

## Acceptance Criteria

- [x] Fila 1 (stats): tarjetas flex:1 -- Feeds total, GL/UL/ML con color de liga, INV (accent), N/INV (muted), 100 IVS (dorado). Import/Export como botones a la derecha.
- [x] Fila 2 (controles): 4 grupos flex:1 separados por divisor 1px -- Agrupar | Ordenar | Filtrar | Nombrar. Cada grupo tiene label 7.5px encima + rail hundido (#12141a) + chips que llenan el ancho.
- [x] Agrupar: multi-toggle -- Liga, Dist., Pokemon, Nivel. Activo: accent verde (`--accent`).
- [x] Ordenar: exclusivo -- Nombre, Rank, KM, Dex, IVs. Activo: accent verde.
- [x] Filtrar: chips INV (activo accent) y N/INV (activo blanco apagado) + pills GL/UL/ML con color de liga al activar.
- [x] Nombrar: chips en rail -- Corto, Con rank, Con km, Completo. Activo: accent verde.
- [x] computed `perfectIvCount` -- feeds con minAtk/minDef/minSta === 15.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Stats tarjetas + toolbar grupos full-width + chips rail + perfectIvCount |

---

## Notes

- Mockup aprobado: `docs/mockups/10-pvp-toolbar-busqueda-manual.html`
- Diseno anterior (mockup 08): pills horizontales + dropdown Nombrar -- reemplazado completamente
- Colores: activo neutral = `--accent` (#00e5a0). Sin inv. activo = `var(--text)` (no naranja). Ligas = sus colores propios.

## Refinamientos results-table (2026-09-11)

- **Col-rank eliminada:** columna `Rank` quitada del header y filas de desktop -- el numero de posicion se mueve al feed name como indicador `#N` en color azul (`var(--accent2)`), igual que busqueda manual.

## Refinamientos post-aprobacion (2026-09-11)

- **Progressive disclosure:** stats + toolbar envueltos en `@if (pendingFeeds().length > 0)` -- se muestran solo cuando hay resultados, reduciendo ruido visual en estado inicial.
- **Tipografia:** `tb-stat-lbl` 8px -> 11px (homologado a `.stat-lbl` global); `tb-grp-lbl` 7.5px -> 10px (opacity .45 -> .6); `tz-chip` 9px -> 11px.
- **Counter Feeds:** cambiado de `totalExpanded` (dependia de agrupacion) a `pendingFeeds().length` -- consistente con `leagueCount` que tambien opera sobre `pendingFeeds()`.
- **Layout:** wrapeado en `div gap:0` para eliminar la franja negra entre las dos filas que generaba el `gap:16px` del padre `.manual-search`.
- **Fondo:** `inv-toolbar-stats` y `inv-toolbar` homologados a `var(--surface2)` para coincidir con el panel de lista de pokemon.

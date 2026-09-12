# US-063 -- PvP Liga Table Redesign

**Sprint:** 6
**Story Points:** 5
**Priority:** High
**Status:** Done
**Dependencies:** US-056, US-059

---

## User Story

> As a PvP trainer, I want the results table grouped by liga with feed name as a column, so that I can compare feeds across ligas without losing context.

---

## Problem

The current results table uses feed name as a group separator/block header. This makes it impossible to compare entries across feeds in the same liga, and clutters the view when many feeds are active. The redesign groups rows by liga (collapsible header with colored left border) and promotes feed name to a regular column alongside rank, liga dot, evo chain, nivel, IVs, INV button, and delete.

---

## Acceptance Criteria

- [x] Rows grouped by liga name (e.g., "Retro Cup", "Great League") with collapsible header
- [x] Liga header has colored left border using liga token (GL=#ff3d6b, UL=#00e5ff, ML=#c6a500, Retro=#a855f7)
- [x] Column order: checkbox | liga dot | feed name (#N) | evo chain | nivel | IVs | INV | delete -- rank eliminado, numero de posicion movido a feed name como indicador azul
- [x] Feed name is a regular column (not a group header)
- [x] Top-3 rank: gold/silver/bronze SVG circle badge; rank 4+: plain muted number circle
- [x] Liga dot uses `.badge-gl`, `.badge-ul`, `.badge-ml` pill style (homologado con manual-search)
- [x] Evo chain: muted gray names with `>` separator; target pokemon in green `.evo-current` chip
- [x] IV-grouped rows: parent shows `x# pokemon ▲/▼` badge (`.iv-group-badge`); subrows indented with individual feed detail (`.subfila`)
- [x] INV column: green `+ INV` ghost button when not saved; green filled button + date below when saved
- [x] Liga group header is collapsible (toggle show/hide rows)
- [x] Multiselect toolbar: checkbox + count + delete button (existing pattern)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/results-table.component.html` | Restructure table: liga groups, new column order, rank medals, INV cell |
| `src/app/pages/pvp-generator/results-table.component.css` | Add `.league-group`, `.league-header`, `.lg-*` border tokens, `.subfila`, rank/inv styles |
| `src/app/pages/pvp-generator/results-table.component.ts` | Add `groupedByLiga()` signal, collapsible state per liga, rank computation |

---

## Notes

- Mockup: `docs/mockups/09-pvp-liga-table-generador.html`
- Liga dot classes already exist in `src/styles.css` -- reuse without duplication
- Evo chain pattern from `manual-search.component.ts` (`.evo-current`, `.evo-sep`) -- replicate styles in component CSS
- IV group expand/collapse already implemented in US-056 -- reuse the pattern
- Mobile card view: keep existing `.poke-card` per-liga color token; only desktop table changes in this US

## Bugfixes post-implementacion (commit 155530f)

- `getEvoChain()`: leia solo el pokemon actual -- corregido para leer `evolutionChainDexes` + `POKEMON_NAMES`
- `selectedPokemon`: era `Set` plain mutable, Angular no detectaba cambios -- convertido a `signal<Set<string>>`
- Checkbox fila padre grupo IV: llamaba `togglePokemon(rep.id)` (solo primer hijo) -- corregido a `toggleBlock(subRows)`
- Dot subfilas: usaba clase `fld-*` sin color -- corregido a `manual-badge` + `getLeagueBadgeClass()`

## Bugfixes post-implementacion 2 (sesion 2026-09-09)

- Boton INV no tenia funcionalidad -- solo `$event.stopPropagation()`
- Implementado patron identico a `manual-search`: `inv-col-add-btn` (agregar) / `inv-col-btn` + fecha (owned, abre popup)
- Popup detalle inventario: chips liga, IVS/CP/NIVEL/CADENA/AGREGADO, boton "Ver en inventario" navega a tab inventory
- Grupo IV: contador `X/Y` en verde cuando al menos uno owned
- Inyectado `PvpInventoryService` en `ResultsTableComponent`; `@Output goToInventory` conectado a `pvp-generator`

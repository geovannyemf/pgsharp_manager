# US-056 -- Sub-filas expandibles en grupo IVs busqueda manual

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-055

---

## User Story

> Como usuario, quiero ver los pokemons individuales dentro de un grupo de IVs, para saber exactamente cuales pokemon comparten esos IVs sin abrir el detalle.

---

## Problem

Cuando `groupByIvs` esta activo, las filas agrupadas muestran solo `x2 pokemon` (badge). El usuario no puede ver cuales pokemon estan dentro del grupo sin eliminar el agrupamiento. La cadena evolutiva desaparece completamente en modo agrupado.

---

## Acceptance Criteria

### Expand / collapse
- [x] El badge `xN pokemon` es clickeable y expande sub-filas hijas indentadas debajo de la fila padre
- [x] Cada hijo es una fila completa con: badge de liga, nombre, cadena evolutiva (con `.evo-current`), nivel, IVs, INV y boton eliminar
- [x] El estado expanded/collapsed se mantiene por fila via `expandedGroups: Signal<Set<string>>` usando `row.rowId` como key
- [x] El badge muestra `▼` / `▲` segun estado

### Nombre de filas hijas
- [x] Cada hijo usa `childLabel(gf, row)` -- equivalente a `makeName` con formato, dist y levelMode del padre

### INV por hijo
- [x] Cada fila hija tiene su propio boton `+ INV` / badge `INV` basado en `inventorySvc.isOwned(dexPad(gf.dex), gf.league)`

### INV en header del grupo (fila padre)
- [x] Si **ninguno** en inventario: indicador `-- / N`
- [x] Si **todos** en inventario: badge `INV` verde
- [x] Si **parcial**: badge neutral `N / total` con color muted, sin accion directa

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Toggle expanded en badge, render lista de feeds agrupados con evo-chain |

---

## Notes

- `row.groupedFeeds: ManualFeed[]` ya existe -- contiene todos los feeds del grupo
- `expandedGroups = signal<Set<string>>(new Set())` ya fue agregado al componente
- Nombre hijo: `makeName(gf.pokemonName, gf.league, gf.rank, row.dist, row.levelMode!)` -- misma funcion que filas normales
- INV parcial: `ownedCount = groupedFeeds.filter(gf => inventorySvc.isOwned(dexPad(gf.dex), gf.league)).length`
- Fila hija usa `cdkDrag` deshabilitado (o sin drag) -- no tiene sentido reordenar hijos independientemente
- No crear componente separado -- todo inline en el template existente (2 lugares: flat + grouped)

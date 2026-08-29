# Sprint 2 — PVP Generator

**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** En curso (US-017 en progreso)

---

## Completado

| Item | Descripcion |
|------|-------------|
| US-010 | IVs rank 1 PvP calculados localmente (4096 combinaciones). Verificado GL Lickilicky 0/15/10 lv23.5 y UL Tinkaton 10/15/15 lv51 CP=2499. |
| BUG-UL-001 | Fix Ultra League: `@Input() league`, `@Output() rankingsEnriched`, cap `MAX_LEVEL_IDX=100` |
| UI cleanup | Eliminados inputs `nivel min`, `nivel max`, `distancia` de `options-form`. Solo queda Top N. |
| UI cleanup | Eliminadas tabs redundantes de ligas dentro de `results-table`. |
| Fix Add to Feeds — IVs | `pvp-exporter` usa `r.atkIV/defIV/hpIV` (rank 1 local) en vez de los IVs de PVPoke; `level=1`, `lvmax=nivel optimo`. |
| Fix Add to Feeds — attrMode | Cambiado `attrMode: 0` a `attrMode: 1`. Sin esto PGSharp ignora los IVs individuales y usa solo minIV/maxIV total. |
| Fix Add to Feeds — dex number | `pokemons[]` ahora usa `r.dex` (numero de Pokedex del gamemaster, ej: `446`) en vez de `r.speciesId` (string como `"lickilicky"`). PGSharp requiere numero entero. Verificado en device: pokemon detectado correctamente. |

---

## Causa raiz del bug `pokemons: ["lickilicky"]`

PVPoke rankings API usa `speciesId` como string (`"lickilicky"`). El gamemaster (`pokemon.json`) tiene campo `dex: number` (numero de Pokedex). El fix agrega `dex` como campo en `PvpResponse` y `PvpRanking`, lo extrae via `speciesData?.['dex']` en `pvp-api.service`, lo propaga en `pvp-transformer`, y el exporter usa `r.dex ? [r.dex] : [r.speciesId]`.

---

## Estado actual de la UI (`/pvp-generator`)

- **`app-league-selector`** — tabs superiores para seleccionar ligas (multi-select)
- **`app-options-form`** — solo campo Top N + boton "Obtener rankings"
- **`app-results-table`** — tabla con checkbox multi-select; liga activa via `@Input() league`
- **`app-json-output`** — JSON generado del feed para revision
- **Add to Feeds** — genera feeds con IVs exactos rank 1, `attrMode=1`, `pokemons=[dex]`; verificado en PGSharp

---

## Completado (continuacion)

| Item | Descripcion |
|------|-------------|
| US-016 | Multiseleccion de ligas (GL/UL/ML) en Busqueda Manual — chips toggle en barra manual y en tabla de resultados |
| Farm Spots base | CRUD de spots, curated desde JSON, importacion JSON, seleccion bulk, agregar a Favoritos |
| US-017 (parcial) | Sort por Nombre/Hora — chips en toolbar + headers de tabla clicables; fecha+hora por timezone en cada fila |
| US-017 Pieza 2 | `syncIsFav()` en FarmSpotsService; `replaceFavsFromSpots()` en StateService; boton "Reemplazar Favoritos" con confirm-bar inline |
| US-017 Pieza 2 (correccion) | Modelo `source: 'imported'` para favoritos del .dat; `importFavsAsSpots()` post-parseDat; seccion "Favoritos del .dat" al tope de Farm Spots; `loadCurated()` preserva imported al navegar |
| Farm Spots UX Redesign | Sort Nombre/Hora en `<th>` headers con flechas; chips toolbar solo Pais/Stops/Gyms/Spawn. `toggleStar` sincroniza `isFav` via `state.updateFarmSpot()`. Spots `source=imported` siempre al final en sort de Pais/Stops/Gyms/Spawn. Detail de imported = una sola linea. Sin TanStack — signals Angular nativas. |
| BUG-FS-001 | Excepcion en bulk "Agregar a Favoritos": indices en `selected()` desalineados tras `deleteFarmSpot()`. Fix: `resolveSelected()` filtra `undefined` antes de pasar al service. |
| BUG-FS-003 | Sort por Pais/Stops/Gyms/Spawn mandaba imported al tope. Fix: comparador independiente de `dir` + tabla unificada (3 tablas → 1 con separadores visuales por seccion). |

## Pendiente

| Item | Descripcion |
|------|-------------|
| US-017 | Pieza 3: accion bulk "Agregar a feeds" (sin dup) |

---

## Backlog critico pendiente (Sprint 3)

- `gamemaster.json` se descarga N veces por request — cache de `PvpLevelService` no persiste entre llamadas paralelas del mismo `Promise.all`
- Persistencia de rankings en localStorage entre sesiones
- Considerar batch export de multiples ligas a un solo .dat

---

**Ultima actualizacion:** 2026-07-22

# US-079 -- PVP Team Builder: generacion de equipo desde el meta

**Sprint:** 6
**Story Points:** 8
**Priority:** High
**Status:** Pending
**Dependencies:** US-053, US-055

---

## User Story

> Como usuario competitivo de Pokemon GO, quiero ver el meta completo de cada liga con marca de cuales pokemon tengo, y que la app me recomiende el mejor equipo de 3 que puedo armar con lo que tengo, para no tener que investigar manualmente que combinacion es la mejor.

---

## Problem

El inventario PVP ya muestra que pokemon tiene el usuario. Sin embargo, el usuario no puede ver el meta completo de una liga ni saber que 3 pokemon puede armar con lo que tiene. Tiene que ir a PVPoke u otras herramientas externas, ver el meta, y cruzarlo manualmente con su coleccion.

---

## Acceptance Criteria

- [ ] AC-01: El usuario puede abrir un "Team Builder" seleccionando una liga (GL/UL/ML). El punto de entrada puede ser desde el menu principal o desde la vista de inventario PVP.
- [ ] AC-02: La app carga el meta completo de PVPoke para la liga seleccionada (top 500 overall -- threshold confirmado por prueba de concepto; top-20 colapsa el pool). Cada entrada muestra si el usuario posee ese pokemon (marca "owned") usando `PvpInventoryService.isOwned(dex, liga)`.
- [ ] AC-03: Se recomienda un equipo de 3 pokemon asignando roles: Leader (lider), Safe Switch (cambio seguro), Closer (cerrador). Los scores de rol vienen del campo `scores[]` del endpoint `overall/rankings-{CP}.json`: `scores[0]`=leadScore, `scores[1]`=closerScore, `scores[2]`=switchScore. Confirmado cruzado con endpoints especializados (9 matches exactos al decimal, 2026-12-06). `scores[]` NO existe en endpoints de rol individuales.
- [ ] AC-04: Se muestra el moveset recomendado (fast move + 2 charged moves) para cada pokemon del equipo segun PVPoke.
- [ ] AC-05: Se muestra el type coverage ofensivo del equipo como porcentaje (de los 18 tipos, cuantos cubre al menos un pokemon con efectividad >= 1.6x).
- [ ] AC-06: Se muestra un "matchup score" del equipo (promedio de los ratings de los 3 miembros). La UI lo etiqueta explicitamente como "matchup score", nunca como "probabilidad de ganar".
- [ ] AC-07: Para cada pokemon del equipo se muestran sus top counters (hasta 3), identificando si algun counter es compartido por 2 o mas miembros del equipo (warning de overlap).
- [ ] AC-08: El algoritmo solo considera para el equipo los pokemon marcados como "owned". Si el usuario tiene menos de 3 pokemon con datos en la liga, muestra error: "No tienes suficientes pokemon para armar un equipo en esta liga".
- [ ] AC-09: Shadows y Megas no estan en scope de esta US -- se muestran en el meta como cualquier otro pokemon pero sin marca "owned" aunque existan en inventario.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Agregar entry point al team builder |
| `src/app/services/pvp-generator/pvp-level.service.ts` | Agregar `getSpeciesIdByDex(dex)` -- extrae logica inline existente de `searchPokemonForFeeds`. Impacto: cero, cambio aditivo puro. |
| `src/app/services/pvp-generator/pvp-ranking.service.ts` | Extender para cargar rankings por rol (leads/switches/closers) |
| `src/app/models/pvp-generator/pvp-ranking.model.ts` | Agregar campos `types[]`, `counters[]`, `moveset[]` al modelo normalizado |
| `src/app/services/pvp-team-builder/pvp-team-builder.service.ts` | Nuevo service: logica de asignacion de roles + coverage + overlap. Adaptar formula MIT de `mallek/pickthree` |
| `src/app/pages/pvp-team-builder/pvp-team-builder.component.ts` | Nuevo componente: UI del team builder |

---

## Notes

- Los speciesId del inventario usan numero de dex. El puente dex -> speciesId se construye desde `gamemaster.json` de PVPoke (campo `dex` por entrada).
- Type coverage: multiplicadores GO (1.6x/0.625x/2.56x/0.391x) embebidos como constante local `type-effectiveness.data.ts` -- dato estatico del juego, sin fetch adicional.
- Formula de scoring adaptada de `mallek/pickthree` (MIT, TypeScript puro): `battle = 0.5*coverage + 0.25*consistency + 0.25*safety`. Ver RESEARCH-2026-12-05.
- UX default: vista owned-only activa al entrar. Toggle para ver meta completo (top 500). Aprendido de BattleFlow v4.0.
- El "matchup score" NO es win rate. Documentado en SPIKE-001. La UI incluye tooltip explicativo.
- Shadows y Megas: fuera de alcance. Ver PBI-001 y PBI-002.
- Datos: `rankings/all/leads/rankings-{CP}.json`, `switches/`, `closers/`, `overall/`, `moves.json` de github.com/pvpoke/pvpoke (MIT).

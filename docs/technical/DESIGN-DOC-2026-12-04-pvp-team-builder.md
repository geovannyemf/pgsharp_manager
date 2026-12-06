# PVP Team Builder -- Design Doc

**Date:** 2026-12-04
**Status:** Draft
**Author:** --
**Related:** US-079, SPIKE-001, SPIKE-002, RESEARCH-2026-12-05-pvp-team-builder-competitive-analysis.md

---

## Context

Los rankings de PVPoke muestran el meta completo por liga. El usuario no tiene herramienta para saber que 3 pokemon del meta puede armar con su coleccion actual. Esta feature muestra el meta completo con marca de posesion y recomienda el mejor equipo armable, sin servidor propio, usando datos MIT de PVPoke.

---

## Goal

Mostrar el meta completo de la liga seleccionada (top 500 de PVPoke) con marca de posesion por especie. Recomendar el mejor equipo de 3 armable con los pokemon que el usuario posee, con cobertura de roles (leader/switch/closer), tipo y matchup score, mostrando moves recomendados y counters.

---

## Flow

1. Usuario abre "Team Builder" y selecciona una liga (GL/UL/ML).
2. `PvpTeamBuilderService` solicita a `PvpRankingService` los rankings de `leads/`, `switches/`, `closers/`, `overall/` para el CP de la liga. Tambien solicita `moves.json` a `PvpLevelService`.
3. `PvpRankingService` hace fetch de los 4 JSONs (o los devuelve desde cache en memoria) y los devuelve como mapas `speciesId -> NormalizedRanking`.
4. La UI muestra el meta completo (`overall/rankings-{CP}.json`, top 500) con marca de posesion: por cada entrada, `PvpInventoryService.isOwned(dex, liga)` determina si el usuario la posee. La marca "owned" es visible en la lista.
5. El pool del algoritmo son exclusivamente los pokemon marcados como "owned". Shadows y megas aparecen en la lista general sin marca "owned" aunque existan en inventario.
6. Para cada combinacion C(N,3) del pool: evaluar las 6 asignaciones posibles de roles (lead/switch/closer) y elegir la de mayor suma de scores por rol.
7. `PvpTeamBuilderService` calcula score final: `0.5*coverageNorm + 0.25*consistencyNorm + 0.25*safetyNorm` (formula MIT de pickthree). Aplica rank-weighting y fragilityPenalty. Retorna top 5 equipos.
8. `PvpTeamBuilderService` calcula el type coverage ofensivo del equipo: para cada uno de los 18 tipos, existe al menos un move del equipo con efectividad >= 1.6x. Resultado: porcentaje cubierto.
9. Se detecta overlap de counters: si el mismo `opponent` aparece en `counters[]` de 2 o mas miembros del equipo, se marca como "debilidad compartida".
10. La UI renderiza el equipo con: rol, pokemon, moveset recomendado, rating, counters, warning de overlap, type coverage del equipo, matchup score total.

---

## Schema

No hay cambios de base de datos. El inventario ya persiste en `localStorage` via `PvpInventoryService`. Los datos de PVPoke se mantienen en memoria (cache por liga en el service).

Modelo nuevo requerido:

```typescript
interface PvpTeamMember {
  speciesId: string;
  speciesName: string;
  role: 'leader' | 'switch' | 'closer';
  rating: number;
  moveset: string[];         // [fastMove, chargedMove1, chargedMove2]
  counters: string[];        // top 3 opponent speciesIds
  eliteMoves: string[];      // moves del moveset que requieren Elite TM
  types: string[];
}

interface PvpTeam {
  league: 'GL' | 'UL' | 'ML';
  members: [PvpTeamMember, PvpTeamMember, PvpTeamMember];
  matchupScore: number;      // promedio de rating de los 3 miembros
  typeCoverage: number;      // porcentaje 0-100 de tipos ofensivos cubiertos
  sharedCounters: string[];  // speciesIds que son counter de 2+ miembros
  ownedInMeta: number;       // cantidad de pokemon del meta que el usuario posee
}
```

---

## Trigger Conditions

- El usuario tiene al menos 3 pokemon en el inventario con datos en PVPoke para la liga seleccionada.
- Si hay menos de 3, la UI muestra error: "No hay suficientes pokemon con datos para armar un equipo en esta liga".

---

## Error Cases

| Escenario | Comportamiento esperado |
|---|---|
| Fetch de rankings falla (red) | Mostrar error "No se pudieron cargar los datos de rankings. Intenta de nuevo." |
| Inventario vacio | Mostrar mensaje: "Agrega pokemon a tu inventario PVP primero." |
| Menos de 3 pokemon owned con datos en la liga | Mostrar error: "No tienes suficientes pokemon para armar un equipo en esta liga." |
| Pokemon shadow en inventario | No recibe marca "owned" en la lista del meta. Fuera de scope esta version. |
| Mega o forma especial en inventario | No recibe marca "owned" en la lista del meta. Fuera de scope esta version. |

---

## Alternatives Discarded

| Alternativa | Por que no se eligio |
|---|---|
| Integrar `GoBattleSim.js` para simulacion completa | Complejidad alta, 250k pares a simular. Aplazar a iteracion futura si el matchup score simple no es suficiente. |
| Usar API de pvpoke.com directamente | No hay endpoint REST oficial documentado. Los paths son inferidos y pueden cambiar sin aviso. |
| Matriz completa de matchups (pokescan) | Dependencia fragil (repo de un solo autor, sin SLA). Los top-5 counters del JSON son suficientes para MVP. |
| Incluir shadows y megas en scope | Requiere campo `isShadow` en inventario (no existe aun) y logica de liga separada para megas. Se pospone. |
| Integrar PoGoTeams como dependencia | Flutter/Dart -- lenguaje incompatible. Su algoritmo no es adaptable, solo su UX de meta completo + owned sirve de referencia. |
| Copiar codigo de bobeic/gbl-lab | Sin licencia declarada -- riesgo legal. La formula es identica a pickthree (MIT), se usa esa fuente en su lugar. |
| Algoritmo genetico de crsiebler/pogo-team-generator | Sobreingenieria para roster de N<=50. Fuerza bruta C(N,3) es trivial en <5ms. |

---

## Notes

- El "matchup score" NO es win rate. Documentado en SPIKE-001. La UI debe incluir tooltip o nota explicativa.
- Fuente de datos: github.com/pvpoke/pvpoke (MIT). Sin API key, sin rate limit, datos estaticos cacheables.
- Type coverage: constante local `type-effectiveness.data.ts` con multiplicadores GO (1.6x/0.625x/2.56x/0.391x). No fetch adicional -- dato estatico del juego.
- Formula de scoring: adaptada de `mallek/pickthree` (MIT). Ver RESEARCH-2026-12-05-pvp-team-builder-competitive-analysis.md.
- UX default: owned-only activo al entrar al team builder. Toggle para ver meta completo. Patron aprendido de BattleFlow v4.0.
- El mapa `dex -> speciesId` se construye una vez desde `gamemaster.json` y se cachea en memoria por sesion.
- ADR pendiente: definir si los JSONs de PVPoke se bundlean como assets o se fetchean en runtime.
- Diferenciador vs PoGoTeams (competidor mas cercano): inventario integrado con IVs/CP reales, sin re-entry manual, version web. Ver RESEARCH-2026-12-05.

# RESEARCH-2026-12-05 -- PVP Team Builder: analisis competitivo y decision de algoritmo

**Date:** 2026-12-05
**Related:** US-079, SPIKE-001, PLAN-2026-12-04, DESIGN-DOC-2026-12-04-pvp-team-builder.md
**Status:** Cerrado -- decisiones tomadas e incorporadas a docs

---

## Contexto

Investigacion realizada antes de implementar US-079. Objetivo: evitar reinventar lo que ya existe, identificar reutilizacion directa, y confirmar que el enfoque tiene precedente en produccion.

---

## Herramientas existentes analizadas

### Competidores directos

| Herramienta | Plataforma | Owned check | Meta completo | Open source | Traccion |
|---|---|---|---|---|---|
| **PoGoTeams** | Mobile (iOS/Android) | Manual, binario | No | Si (MIT, Dart) | ~1,000 descargas Android, lanzado feb 2026 |
| **BattleFlow** | Mobile | Si, v4.0+ | Si (toggle) | No | Desconocida, app store comercial |
| **pick3.gg** | Mobile | Si (via CSV Poke Genie) | No -- inventario primero | Si (MIT, TS) | Activo, usuarios reales |
| **gbl-lab** | Web | Roster manual | No | Si (sin licencia) | Hobby |
| **pvpoke Team Builder** | Web | No | Si (manual) | Si (MIT, PHP) | Alta -- referencia del meta |
| **pogoteamlab.com** | Web | No | Si | No | Desconocida |

### Por que no somos una copia de PoGoTeams

PoGoTeams resuelve el mismo problema superficialmente pero con una brecha critica: el usuario debe re-ingresar todo su inventario desde cero, de forma manual, sin IVs ni CP. Nuestra app tiene el inventario ya cargado con IVs, CP y nivel. Esa diferencia es estructural -- PoGoTeams no puede cerrarla sin integrarse con un sistema externo de inventario.

Adicionalmente: PoGoTeams no tiene version web (en su backlog desde marzo 2024, sin ejecutar). Nuestra app es web por naturaleza.

---

## Algoritmo de scoring -- origen y validacion

### Formula central

```
battle = 0.5 * coverage + 0.25 * consistency + 0.25 * safety
```

**Origen:** `mallek/pickthree` -- `packages/engine/src/score/score.ts` (MIT, TypeScript puro)
**Validacion independiente:** `bobeic/gbl-lab` usa formula identica (sin licencia, solo referencia)
**Conclusion:** dos implementaciones independientes convergen en la misma formula. Es convencion del dominio, no decision arbitraria.

### Calculo de safety (de pickthree)

```typescript
safety = Math.max(0, 100 - hardLosses * 20 - topUncovered * 10)
// hardLoss: rating switch 1v1 < 300
// topUncovered: top-10 del meta que nadie del equipo gana
```

### Ajustes propios sobre la formula base

| Ajuste | Origen | Razon |
|---|---|---|
| Rank-weighting `1/(1+rank/20)` | gbl-lab PR#9 | El meta no es plano. Rank #1 aparece ~40% de equipos rivales |
| fragilityPenalty | Concepto de joseph-zhong/counter-diversity | Detecta cuando un rival countera a 2+ miembros del equipo |
| Normalizacion 0-1 antes de sumar | Correccion propia | coverage estaba en proporcion, safety en percentil -- unidades incompatibles |

### Alternativas descartadas

| Alternativa | Por que no |
|---|---|
| Algoritmo genetico (crsiebler/pogo-team-generator, MIT) | Sobreingenieria para roster N<=50. C(50,3)=19,600 en <5ms sin GA |
| Simulacion battle-by-turn (GoBattleSim.js) | 250k pares, latencia alta, complexity innecesaria para MVP |
| Copiar gbl-lab directamente | Sin licencia -- riesgo legal. Formula es identica a pickthree (MIT) |

---

## Fuente de datos

### JSONs de PVPoke utilizados

| Archivo | URL raw GitHub | Contenido | Ya cacheado? |
|---|---|---|---|
| `pokemon.json` | `pvpoke/pvpoke/src/data/gamemaster/pokemon.json` | especies, types, fastMoves, chargedMoves | Si |
| `moves.json` | `pvpoke/pvpoke/src/data/gamemaster/moves.json` | moveId, type, power, energy | No -- agregar |
| `leads/rankings-{CP}.json` | `pvpoke/pvpoke/src/data/rankings/{cup}/leads/rankings-{cp}.json` | scores por rol lead | Si (parcial) |
| `switches/rankings-{CP}.json` | idem switches | scores por rol switch | Si (parcial) |
| `closers/rankings-{CP}.json` | idem closers | scores por rol closer | Si (parcial) |
| `overall/rankings-{CP}.json` | idem overall | score global + counters del meta | No -- agregar |

Licencia PVPoke: MIT. Sin API key, sin rate limit, datos estaticos.

### Type effectiveness matrix

No existe en los JSONs de PVPoke como archivo separado. Se embebe como constante local `type-effectiveness.data.ts`. Dato 100% estatico del juego (multiplicadores GO: 1.6x/0.625x/2.56x/0.391x -- distintos al main series). Sin fetch, sin dependencia de red.

---

## Decision de UX -- default owned-only

**Aprendido de:** BattleFlow v4.0 (changelog publico)

Mostrar 500 items sin filtro al entrar abruma al usuario. BattleFlow descubrio esto y cambio el default a owned-only en v4.0.

**Decision:**
- Default al entrar: lista filtrada a pokemon owned (N <= inventario del usuario)
- Toggle explicito: "Ver meta completo" para los 500 items
- Esto no cambia el algoritmo ni la arquitectura -- solo el orden de presentacion

---

## Repos de referencia

| Repo | URL | Licencia | Uso |
|---|---|---|---|
| pvpoke/pvpoke | https://github.com/pvpoke/pvpoke | MIT | Fuente de datos (JSON rankings) |
| mallek/pickthree | https://github.com/mallek/pickthree | MIT | **Fuente del algoritmo de scoring** |
| bobeic/gbl-lab | https://github.com/bobeic/gbl-lab | Sin licencia | Solo referencia conceptual |
| crsiebler/pogo-team-generator | https://github.com/crsiebler/pogo-team-generator | MIT | Referencia de pesos granulares (futuro) |
| PogoTeams/pogo_teams | https://github.com/PogoTeams/pogo_teams | MIT | Referencia de UX (Dart -- no adaptable) |

---

## Diferenciadores confirmados vs competencia

1. **Inventario integrado con IVs/CP reales** -- ninguna herramienta open source tiene esto
2. **Web sin instalacion** -- PoGoTeams solo mobile; pogoteamlab.com existe pero sin inventario integrado
3. **Top 5 equipos** -- PoGoTeams muestra ~3; pick3.gg no rankea multiples
4. **Delta vs meta optimo** (futuro) -- "te falta Registeel para el equipo #1" -- ninguna app lo hace

---

## Precision esperada del resultado

| Escenario | Calidad |
|---|---|
| Inventario de 10-50 pokemon | Equipo top A/B-tier -- competitivo real |
| Sin simulacion battle-by-turn | No es el equipo #1 mundial -- es el mejor armable con tu coleccion |
| Output correcto | "matchup score" -- nunca "probabilidad de ganar" (documentado en SPIKE-001) |

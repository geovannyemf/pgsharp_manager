# SPIKE-001 -- Viabilidad de un team builder PVP basado en datos de PVPoke

**Time-box:** 1 dia (completado)
**Owner:** --
**Method:** literature + consultation (3 agentes en paralelo, investigacion directa en repos)
**Related:** US-079
**Status:** Closed
**Created:** 2026-12-04
**Closed:** 2026-12-04

---

## Context

Antes de implementar el team builder (US-079) se necesitaba confirmar: que datos publicos existen para PVP en Pokemon GO, que tan completos son, si cubren las 3 ligas, y que gaps de implementacion o viabilidad bloquean el desarrollo.

---

## Acceptance Criteria

- [x] Conclusion section filled and shared
- [x] US-079 tiene estimacion y siguiente paso definido

---

## Conclusion

### Fuente de datos elegida: PVPoke GitHub (MIT)

URL base: `https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/`

| Archivo | Contenido | Liga |
|---|---|---|
| `rankings/all/overall/rankings-1500.json` | Rankings generales GL | Great League (1500 CP) |
| `rankings/all/overall/rankings-2500.json` | Rankings generales UL | Ultra League (2500 CP) |
| `rankings/all/overall/rankings-10000.json` | Rankings generales ML | Master League (sin cap) |
| `rankings/all/leads/rankings-{CP}.json` | Score como lider | Por liga |
| `rankings/all/switches/rankings-{CP}.json` | Score como safe switch | Por liga |
| `rankings/all/closers/rankings-{CP}.json` | Score como cerrador | Por liga |
| `gamemaster.json` | Stats base, moves, tipos, dex, eliteMoves, legacyMoves | Global |

**Timestamp verificado:** `2026-12-03 14:55:11` -- datos actualizados ayer.

### Estructura de datos confirmada (verificada en vivo)

Cada entrada en rankings JSON tiene:
- `speciesId` (string, lowercase con underscores: `ninetales_alolan`)
- `score` (0-100, percentil normalizado del meta)
- `rating` (0-600+, Battle Rating simulado -- semantica distinta a score, NO comparables)
- `moveset[]` -- moveset recomendado `[fastMove, chargedMove1, chargedMove2]`
- `counters[]` -- top counters con `{ opponent, rating }`
- `matchups[]` -- top matchups favorables con `{ opponent, rating, opRating? }`
- `stats` -- solo en `overall/`: `{ atk, def, hp, product }`
- **NO existe `scores[]`** -- confirmado por fetch directo (SPIKE-002). leadScore/switchScore/closerScore = campo `score` del endpoint correspondiente (`leads/`, `switches/`, `closers/`).
- **NO existe `types[]`** -- confirmado por fetch directo (SPIKE-002). Viene de `pokemon.json` del gamemaster.

`gamemaster.json` tiene:
- Seccion `pokemon[]`: `dex`, `speciesId`, `fastMoves[]`, `chargedMoves[]`, `eliteMoves[]`, `legacyMoves[]`, `types[]`, `defaultIVs`
- Seccion `moves[]`: `moveId`, `type`, `power`, `energy`, `energyGain`, `turns`

### Gaps y resoluciones

| Gap | Resolucion |
|---|---|
| `dex -> speciesId` matching | Construir mapa desde `gamemaster.json` (campo `dex` presente). No hay dependencia externa. **ADVERTENCIA: `dex` no es unico -- shadow comparte dex con forma normal (ej: bulbasaur y bulbasaur_shadow ambos tienen dex=1). `getSpeciesIdByDex()` debe filtrar `_shadow` para evitar falsos cruces. Implementacion completa en PBI-001 (shadows backlog).** |
| Shadows | Fuera de alcance (US-079). Ver PBI-001 para futura iteracion. |
| Megas | Fuera de alcance (US-079). Ver PBI-002 para futura iteracion. |
| Matriz de matchups completa | No existe API publica. Top-5 counters/matchups del JSON es suficiente para overlaps sistematicos. GoBattleSim.js NO es viable en TypeScript (ver seccion "Motor de simulacion" abajo). |
| Type coverage matrix | Repo `marcelolamenza/typeDex` (TypeScript puro). Multiplicadores GO: 1.6x/0.625x/2.56x/0.391x. |
| `legacyMoves` vs `eliteMoves` | Ambos campos presentes en `gamemaster.json`. `eliteMoves` = requiere Elite TM (obtenible). `legacyMoves` = no obtenibles por ningun medio. Para el team builder: mostrar flag "Elite TM requerido" si el moveset recomendado incluye un eliteMove. |

### Motor de simulacion: GoBattleSim.js NO es viable en TypeScript

Investigacion profunda sobre integracion de Battle.js de PVPoke en Angular:

**Por que no se integra:**
- No existe ningun wrapper npm funcional de GoBattleSim para TypeScript. Se intentaron 5 proyectos: `pvpoke-node` (abandonado 2019, IV generation incorrecta), `pvpoke-sim` (JS, switch AI "in progress"), `GoBattleSim-Engine` (C++), `cpoke` (C, creado explicitamente porque JS es lento), `gopvpsim` (Python).
- `Battle.js` tiene dependencias circulares con `Pokemon.js`, `GameMaster.js`, `ActionLogic.js`. Costo de integracion: 2-4 semanas sin resultado garantizado.
- `ActionLogic.js` (logica de baiting) no esta expuesto publicamente.

**Costo computacional inaceptable en browser:**
- 1 batalla = hasta 480 iteraciones de `step()` (~100-200 en practica)
- Matriz 500x500 = 250,000 batallas = ~250 segundos en JS single-thread
- Solo viable para matrices ~50x50 en Web Worker (~2.5s)

**Hallazgo critico: el propio PVPoke Team Builder no hace 3v3 completo**
Usa scores 1v1 ponderados (0s+1s shields). El switch AI esta marcado "in progress, not yet wired" en pvpoke-sim. Es decir, usar los JSON pre-calculados es equivalente a lo que pvpoke.com hace internamente.

**Decision:** No integrar GoBattleSim.js. Usar JSON pre-calculados con abstraccion `IMatchupService` para poder escalar en iteracion futura sin reescribir el team builder.

---

### Formula de scoring de equipo (documentada, no inventada)

Basado en **gbl-lab** (open source, formula publica, derivada de pick3.gg):

```
Score equipo = 0.5 × coverage + 0.25 × consistency + 0.25 × safety
```

| Factor | Calculo con datos disponibles |
|---|---|
| `coverage` | % de los 18 tipos cubiertos ofensivamente (>= 1.6x) por al menos un move del equipo |
| `consistency` | promedio de `scores[5]` (consistency index) de los 3 miembros |
| `safety` | inverso del overlap de counters -- si 2+ miembros comparten counter, penaliza |

Adicionalmente se evaluan las **6 permutaciones de orden** del equipo (quien va de lead, switch, closer) y se muestra la combinacion con mejor score.

**Referencia alternativa con pesos documentados (pogo-team-generator, algoritmo genetico):**

| Componente | Peso |
|---|---|
| Synergy (threats cubiertos entre miembros) | 24% |
| Coverage (tipos cubiertos) | 21% |
| Safety (safe switch viability) | 17% |
| Consistency | 13% |
| Bulk | 10% |
| Defensive type ratio | 7% |
| Offensive type ratio | 5% |
| Role fit | 3% |

---

### Ecosistema de herramientas existentes

| Herramienta | Algoritmo | Motor propio | Open source |
|---|---|---|---|
| pvpoke.com/team-builder | Scores 1v1 ponderados, sugiere reemplazos | No -- evalua equipo dado, no genera | Si (MIT) |
| pvpium.com | Lee CSV exportado de PVPoke, filtra por rol | No | No |
| battleflow.app | "Threat-first scoring" propio, cerrado | No documentado | No |
| gbl-lab | Formula `0.5*cov + 0.25*cons + 0.25*saf`, 6 permutaciones | Si (1v1) | Si |
| pogo-team-generator | Algoritmo genetico (150 poblacion, 75 gen) | Si (1v1) | Si (MIT) |
| PogoTeams | UI sobre datos PVPoke | No documentado | Si (MIT, Flutter) |

**Brecha que nadie resuelve:** datos de win rate real de torneos integrados en el algoritmo. Pikalytics tiene usage rate por pokemon (lead %, closer %, switch %) pero no win rate. Niantic no publica esos datos.

---

### Fuente adicional: Pikalytics

Tiene datos de uso real por pokemon en GBL: `lead %`, `closer %`, `switch %`, `battle score`, `usage rank`. No tiene win rate. Util para ponderar el meta pool por frecuencia de uso real si se quisiera en el futuro.

URL: `https://www.pikalytics.com/pokedex/go1500/`

---

### Limitacion critica documentada: Battle Rating != win rate real

Evidencia cuantificada (battleflow.app, LAIC 2025, muestra: 19,600 equipos simulados):

| Equipo | Rating PVPoke | Win rate real en torneo |
|---|---|---|
| Top 1 (Oranguru/Dusknoir/Altaria) | 93/100 | 59% |
| Top 2-6 | 92-93/100 | 44-57% |

**Interpretacion correcta:** rating alto identifica equipos competitivos (los top 6 de torneo real tenian rating 92-93). Pero dentro de esa banda, la dispersion de win rate real es de hasta 15 puntos porcentuales. El score discrimina calidad, no predice resultado individual.

**Razon de la brecha:** Battle Rating simula juego optimo 1v1 aislado. En torneo real intervienen: switching, baiting de escudos, variacion del meta del oponente, decisiones humanas.

**PVPoke lo admite explicitamente:** "Regular rankings are empirical and repeatable, but don't take into account team composition."

**Decision:** el output del team builder se llama "matchup score" o "calidad de equipo relativa al meta", nunca "probabilidad de ganar". Se agrega nota explicativa en la UI.

**"Garantizado" no existe:** el maximo alcanzable sin datos empiricos de torneos es "este equipo es competitivo contra el meta actual segun simulacion 1v1 ponderada". Win rate exacto requiere datos que Niantic no publica.

---

### Feature identificada: flujo inverso (meta teams -> inventario -> feeds PGSharp)

Distinto a US-079 (inventario -> equipo). El flujo inverso es:
1. App muestra los mejores equipos meta de cada liga (GL/UL/ML/Battle Frontier GL)
2. Usuario ve cuales pokemon de esos equipos ya tiene en inventario (badge "owned")
3. Los que no tiene se convierten en feeds de busqueda para PGSharp

Este flujo no tiene PBI ni US todavia. Requiere decision sobre si se implementa como feature separada o extension de US-079.

### Cobertura de pokemon

PVPoke rankea solo el meta relevante por liga, no los 1000+ del juego. Estimado: 500-600 por liga. Pokemon fuera del meta no tienen entrada. La app los excluye con warning (AC-08 de US-079).

### Frecuencia de actualizacion

Batch reactivo a parches de Niantic (~cada 2 meses o tras balance patch). El campo `timestamp` en `gamemaster.json` permite detectar cambios. No se requiere polling en tiempo real.

### Battle Frontier GL

PVPoke tiene carpeta `rankings/battlefrontiermaster/` confirmada en el directorio del repo. CP exacto y estructura de subcarpetas (leads/switches/closers) pendiente de verificacion. No investigado en profundidad en este spike.

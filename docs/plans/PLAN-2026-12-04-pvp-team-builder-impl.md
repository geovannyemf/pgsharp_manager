# PLAN-2026-12-04 -- PVP Team Builder: orden de implementacion

**Related:** US-079, SPIKE-001, SPIKE-002, DESIGN-DOC-2026-12-04-pvp-team-builder.md, RESEARCH-2026-12-05-pvp-team-builder-competitive-analysis.md
**Date:** 2026-12-04
**Status:** Draft -- revisado 2026-12-04 (exploracion cruzada ag-explorer x3)

---

## Contexto

Plan de implementacion del generador de equipos PVP 3x3. Ordenado por incertidumbre primero, dependencia segundo. Basado en analisis del codigo existente y evidencia de SPIKE-001.

---

## Lo que ya existe (costo 0)

| Dependencia | Archivo | Evidencia |
|---|---|---|
| Fetch `gamemaster.json` con cache | `pvp-level.service.ts:105` -- `fetchGameMaster()` | Hecho |
| Fetch `pokemon.json` con cache | `pvp-level.service.ts` | Hecho -- tiene `types`, `fastMoves[]`, `chargedMoves[]` por especie |
| Fetch rankings por liga con cache | `pvp-meta.service.ts` -- `fetchLeagueRankings(cup, cp)` (antes pvp-rankings.service.ts, renombrado 2026-12-22) | Hecho |
| `findSpecies(speciesId)` | `pvp-level.service.ts:205` | Hecho parcial -- busca por string, no por dex number |
| Inventario con ligas | `pvp-inventory.service.ts:42` -- `isOwned(dex, liga)` | Hecho -- clave `dex_liga` |

**Datos pendientes de cachear (Paso 3.5):**
| Dato | URL PVPoke | Para que sirve |
|---|---|---|
| `moves.json` | `src/data/gamemaster/moves.json` | Tipo de cada movimiento (necesario para coverage real) |
| `overall/rankings-{CP}.json` | `src/data/rankings/{cup}/overall/rankings-{cp}.json` | Score global + counters del meta por liga |

**Gap critico:** el inventario guarda `dex` (numero). PVPoke usa `speciesId` (string). No hay puente entre ambos todavia.

---

### PASO 3.5 -- CACHEAR: moves.json + overall rankings
**Incertidumbre: BAJA** | Desbloqueado desde Paso 2

Dos fetchs adicionales a agregar en `pvp-level.service.ts` y `pvp-rankings.service.ts`:

| Dato | URL | Metodo a agregar |
|---|---|---|
| `moves.json` | `pvpoke/pvpoke/src/data/gamemaster/moves.json` | `fetchMoves()` en `pvp-level.service.ts` |
| `overall/rankings-{CP}.json` | `pvpoke/pvpoke/src/data/rankings/{cup}/overall/rankings-{cp}.json` | Extension de `fetchLeagueRankings(cup, cp, 'overall')` |

Ambos con cache en memoria igual que los existentes. Sin estos datos el Paso 6 no puede calcular coverage real ni fragilidad.

---

## Orden de ejecucion

### PASO 1 -- CONFIRMAR: Battle Frontier GL en PVPoke
**Incertidumbre: ALTA** | Sin dependencias de codigo

Carpeta `rankings/battlefrontiermaster/` existe en el repo de PVPoke. Pendiente verificar:
- Que CP usa (500? 1500?)
- Si tiene subcarpetas `leads/`, `switches/`, `closers/`
- Si sin subcarpetas de rol, el scoring de equipo no aplica igual que GL/UL/ML

Accion: fetch directo a GitHub antes de incluir Battle Frontier en scope de US-079.

---

### PASO 2 -- HECHO: puente dex -> speciesId
**Incertidumbre: RESUELTA** | Desbloqueado

La logica ya existia inline en `searchPokemonForFeeds` (`gm.find(p => p['dex'] === d)?.speciesId`).
Se extrajo como metodo en `PvpLevelService`:

```typescript
async getSpeciesIdByDex(dex: number): Promise<string | undefined> {
  const gm = await this.fetchGameMaster();
  return gm.find(p => p['dex'] === dex)?.speciesId as string | undefined;
}
```

Archivo modificado: `src/app/services/pvp-generator/pvp-level.service.ts`
Impacto: cero -- cambio aditivo, ningun caller existente afectado (verificado con trace_path).

---

### PASO 3 -- EXTENDER: campos faltantes en NormalizedRanking
**Incertidumbre: BAJA** | Bloquea scoring de equipo

`NormalizedRanking` en `pvp-rankings.service.ts:35` tiene `topCounters` y `topMatchups` pero:
- `topCounters` solo guarda `opponent` -- falta `rating` numerico (el raw SI lo trae)
- Falta `types[]` del pokemon -- **NO viene en rankings JSON, viene de `pokemon.json` del gamemaster**
- ~~`scores[]` completo (6 indices)~~ -- **NO EXISTE en el JSON real** (confirmado por fetch directo). Solo existe `score` singular (0-100 float). Ver Evidence en SPIKE-002.
- Falta `rating` (0-600+) separado de `score` (0-100) -- el service los mezcla hoy en un solo campo
- Falta normalizacion de alias: PVPoke usa `stunfisk_galarian`, no `galarian_stunfisk`

Archivo a modificar: `src/app/services/pvp-generator/pvp-rankings.service.ts`

---

### PASO 4 -- EXPONER: scores de rol desde overall (scores[0/1/2])
**Incertidumbre: RESUELTA** | Requiere Paso 3

**CORRECCION 2026-12-06:** `scores[]` SI existe en `overall/rankings-{cp}.json` con 6 indices. Los scores de rol NO requieren 3 fetches separados:
- `leadScore = scores[0]`
- `closerScore = scores[1]`
- `switchScore = scores[2]`

Confirmado cruzando overall vs leads/ vs switches/ vs closers/ con 3 pokemon asimetricos -- 9 matches exactos al decimal.

Accion: agregar `scores: number[]` a `NormalizedRanking` y popularlo desde `raw.scores`.

**Mejora futura (moveset optimo por rol):** endpoints separados leads/switches/closers tienen moveset especifico por rol que difiere en ~27% de casos vs overall. Si se necesita moveset optimo por rol agregar `category` param a `rankingsUrl()` en esa iteracion. No es necesario para MVP.

Archivo a modificar: `src/app/services/pvp-generator/pvp-rankings.service.ts`

---

### PASO 5 -- CONSTRUIR: type coverage (desde gamemaster, sin service nuevo)
**Incertidumbre: BAJA** | Requiere Paso 3

~~No existe nada de tipos en el proyecto. Crear service nuevo con la matriz 18x18 de Pokemon GO.~~
**CORRECCION:** La matriz GO-especifica ya viene dentro del `gamemaster.json` que `fetchGameMaster()` descarga y cachea. El campo `typeEffectiveness` esta presente en ese objeto. No hay que crear ningun service nuevo ni descargar nada adicional.

Multiplicadores GO ya presentes en gamemaster: 1.6x / 0.625x / 2.56x / 0.391x

Accion: leer `gamemaster.typeEffectiveness[attackType][defenderType]` directamente en el team builder (Paso 6). Dos funciones helpers inline, no un service separado:

```
getEffectiveness(gm, attackType, defenderTypes[]): number
getTeamCoverage(gm, teamMoves[]): number  // tipos cubiertos >= 1.6x, normalizado a 0-1 (dividir / 18)
```

Archivo: dentro de `pvp-team-builder.service.ts` -- no crear archivo separado.

---

### PASO 6 -- CONSTRUIR: team scoring + team builder service
**Incertidumbre: BAJA** | Requiere Pasos 2, 3, 4, 5

**Fuente del algoritmo:** adaptar `packages/engine/src/score/score.ts` de `mallek/pickthree` (MIT, TypeScript puro, sin framework). Copiar la formula y el calculo de safety directamente. Atribuir en comentario de archivo.

Formula (MIT -- mallek/pickthree, validada independientemente por gbl-lab):
```
score = 0.5 * coverageNorm + 0.25 * consistencyNorm + 0.25 * safetyNorm
```

**CORRECCION -- normalizacion de unidades:**
Las tres variables deben estar en escala 0-1 antes de sumar. Sin esto la formula mezcla unidades incompatibles:

| Variable | Que mide | Normalizacion |
|---|---|---|
| `coverageNorm` | Tipos cubiertos con ventaja >= 1.6x | `tiposCubiertos / 18` |
| `consistencyNorm` | Consistency score del ranking PVPoke | `consistencyScore / 100` |
| `safetyNorm` | Switch score del ranking PVPoke | `switchScore / 100` |

**MEJORA -- rank-weighting (1 linea, gbl-lab PR#9):**
El meta no es plano. Rank #1 aparece en ~40% de equipos rivales, rank #150 en ~3%.
```typescript
const weight = 1 / (1 + rank / 20);  // rank #1 = 0.95, rank #150 = 0.12
```
Aplicar al calcular el score promedio del pool de candidatos, no por permutacion.

**MEJORA -- penalizacion de fragilidad (tiebreaker):**
Detecta equipos donde un solo pokemon rival countera a 2 o 3 miembros del equipo.
Usa `topCounters` ya disponible en `NormalizedRanking` (Paso 3).
```
Para cada amenaza en el top-30 del meta:
  redundancia = count(misPokemon donde rating vs amenaza > 500)
  si redundancia == 1: fragilityPenalty += 0.05
score final = score - fragilityPenalty
```
No reemplaza la formula -- ajusta hacia abajo como desempate. Dos equipos con score identico: gana el de menor fragilidad.

**CORRECCION -- asignacion de roles (bug de diseno):**
~~Asignar rol a cada pokemon por argmax individual~~ -- esto falla cuando dos pokemon quieren el mismo rol.
La correccion: para cada combinacion de 3 pokemon, evaluar las **6 asignaciones posibles de roles** (quien hace lead, quien hace switch, quien hace closer) y elegir la de mayor suma de scores. Es el mismo numero de iteraciones que ya estaban planeadas -- solo se les da el significado correcto.

```
Para cada combo de 3 pokemon (A, B, C):
  evaluar: A=lead/B=switch/C=closer, A=lead/C=switch/B=closer,
           B=lead/A=switch/C=closer, B=lead/C=switch/A=closer,
           C=lead/A=switch/B=closer, C=lead/B=switch/A=closer
  score_combo = leadScore[X] + switchScore[Y] + closerScore[Z]
  guardar la asignacion con mayor score_combo
```

Logica completa:
1. Cargar meta completo `overall/rankings-{CP}.json` (top-500, NO top-20). Por cada entrada marcar "owned" via `PvpInventoryService.isOwned(dex, liga)`. Pool = solo owned.
2. Construir mapa `speciesId -> {leadScore, switchScore, closerScore}` desde `scores[0/1/2]` del mismo `overall/` ya cargado. No se necesitan fetches adicionales -- `scores[]` esta en overall (confirmado 2026-12-06).
3. Normalizar alias de speciesId: `stunfisk_galarian`, `mewtwo_armored`, etc. -- el gamemaster y los rankings usan el mismo formato, verificar consistencia.
4. Para cada combinacion C(N,3) del pool: evaluar las 6 asignaciones de roles
5. Calcular `coverageNorm` (tipos de `pokemon.json`, NO de rankings), `consistencyNorm = overallScore/100`, `safetyNorm = closerScore/100` -- todos 0-1
6. Aplicar rank-weighting al pool de candidatos
7. Calcular fragilityPenalty sobre `topCounters[].rating` del `overall/` rankings
8. Retornar top-5 combinaciones con mayor `score - fragilityPenalty`

Abstraer detras de interfaz `IMatchupService` para escalar a simulacion completa en el futuro sin reescribir el team builder.

```
src/app/services/pvp-team-builder/pvp-team-builder.service.ts
```

---

### PASO 7 -- CONSTRUIR: UI team builder
**Incertidumbre: VARIABLE** | Requiere Paso 6

Nueva pagina o panel desde la vista de inventario PVP. Tiempo estimado depende del diseño.

Ver US-079 AC-01 a AC-09 para criterios de aceptacion de la UI.

```
src/app/pages/pvp-team-builder/pvp-team-builder.component.ts
```

---

## Restricciones conocidas

- Shadows: fuera de alcance. Ver PBI-001.
- Megas: fuera de alcance. Ver PBI-002.
- "Resultado garantizado" no existe -- el maximo es "equipo competitivo contra el meta". Ver SPIKE-001.
- El output se llama "matchup score", nunca "probabilidad de ganar".
- Si un pokemon del inventario no tiene entrada en PVPoke para la liga seleccionada, se excluye con warning.

---

## Tiempo estimado (Pasos 1-6)

| Paso | Estimado |
|---|---|
| 1 -- Confirmar Battle Frontier | 30 min |
| 2 -- Dex map | 1-2 horas |
| 3 -- Extender NormalizedRanking | 1-2 horas |
| 4 -- Loader de roles | 1 hora |
| 3.5 -- Cachear moves.json + overall | 1 hora |
| 5 -- Type coverage (constante local) | 30 min |
| 6 -- Team scoring + builder | 1-2 horas -- formula MIT de pickthree, adaptar no reinventar |
| **Total Pasos 1-6** | **~1 dia** |

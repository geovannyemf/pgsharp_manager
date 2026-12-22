# PVP Generator -- Flujo de datos y arquitectura

**Date:** 2026-12-22
**Status:** Active
**Author:** --
**Related:** [DEC-007], [DEC-008], [DESIGN-DOC-2026-11-26-busqueda-manual.md], [DESIGN-DOC-2026-11-26-tabla-feeds-pvp.md]

---

## Context

El modulo PVP Generator produce feeds exportables al formato `.dat` de PGSharp. Un feed es una regla de busqueda que le dice a PGSharp que pokemon capturar, con que IVs minimos y hasta que nivel. Los IVs optimos para PvP no son 15/15/15 -- dependen del limite de CP de cada liga. Este documento describe como se obtienen esos IVs, de donde vienen los datos, y el problema de duplicacion que existe en el flujo actual.

---

## Goal

Producir `PvpFeed[]` con IVs rank-1 calculados correctamente para cada pokemon y liga, usando una sola llamada al algoritmo de calculo, independientemente de si el origen es el Generador de ligas o la Busqueda manual.

---

## Conceptos del dominio

### Base stats
Cada especie tiene stats fijos definidos por Nintendo en el gamemaster: `baseAtk`, `baseDef`, `baseHp`. Todos los Blastoise del mundo tienen los mismos. No cambian por individuo.

### IVs (Individual Values)
Valor adicional de 0 a 15 que se suma al base stat de cada individuo. En PvP, el IV optimo no es siempre 15 -- depende del limite de CP de la liga.

### Rank-1 PvP
La combinacion de IVs (atkIV/defIV/hpIV) que maximiza el stat product (poder de combate) del pokemon dentro del limite de CP de la liga. Se calcula exhaustivamente probando las 4096 combinaciones posibles.

### Stat product
`(baseAtk + atkIV) * CPM * (baseDef + defIV) * CPM * floor((baseHp + hpIV) * CPM)`. La combinacion de IVs que lo maximiza es el rank-1.

### Feed
Regla de busqueda para PGSharp: especie(s), IVs minimos, nivel maximo, liga. Los IVs minimos del feed se configuran exactamente con los IVs rank-1 calculados.

---

## Flow

### A -- Generador de ligas (estado actual)

1. Usuario selecciona liga/copa en `league-selector.component`
2. `PvpApiService.getLeagueRankings(cup, cpLimit, topN)` orquesta:
   a. `PvpMetaService.fetchLeagueRankings()` -- descarga ranking de PVPoke GitHub CDN
   b. `PvpLevelService.fetchGameMaster()` -- descarga gamemaster de Nintendo CDN (cacheado)
   c. Por cada pokemon del ranking: busca `baseAtk/baseDef/baseHp` + `evolutionChainDexes` en gamemaster
   d. Llama `PvpIvService.getRank1IVs(baseAtk, baseDef, baseHp, cpLimit)` -- **primera llamada** -- usa solo `level` y `cp`, descarta `atkIV/defIV/hpIV`
3. Retorna `PvpResponse[]` con `baseAtk/baseDef/baseHp` incluidos (campos de transito)
4. `pvp-generator.component` pasa los datos a `ResultsTableComponent`
5. `ResultsTableComponent` llama `PvpIvService.getRank1IVs()` **segunda vez** -- ahora usa `atkIV/defIV/hpIV`, descarta `level` y `cp`
6. Tabla muestra filas enriquecidas con IVs
7. Export: `buildFeedRows()` convierte a filas `.dat`

**Problema:** el paso 2d y el paso 5 ejecutan el mismo algoritmo con los mismos inputs. 4096 iteraciones duplicadas por pokemon.

### B -- Busqueda manual (estado actual)

1. Usuario escribe nombre de pokemon (fuzzy search sobre lista local `POKEMON_NAMES`)
2. `PvpManualSearchService.searchPokemonForFeeds()` orquesta en paralelo:
   a. `PvpMetaService.fetchLeagueRankings()` (cacheado) -- obtiene `rank` del pokemon en cada liga
   b. `PvpLevelService.fetchGameMaster()` (cacheado) -- obtiene `baseAtk/baseDef/baseHp` + `evolutionChain`
3. Por cada liga activa (GL/UL/ML): llama `PvpIvService.getRank1IVs()` **una sola vez** -- usa `atkIV/defIV/hpIV` + `level` + `cp`
4. Crea `ManualFeed` directamente con IVs ya resueltos en `feedData.minAtk/minDef/minSta`
5. Feed aparece en tabla inline de `ManualSearchComponent`, listo para exportar

---

## Schema

```ts
// Modelo actual -- Generador de ligas
interface PvpRanking {
  rank: number;
  pokemon: string;         // nombre de especie
  speciesId: string | number;
  dex?: number;
  level: number;           // nivel rank-1
  cp: number;              // CP rank-1
  atkIV?: number;          // calculado en ResultsTableComponent (segunda llamada)
  defIV?: number;
  hpIV?: number;
  ivsLoading?: boolean;
  baseAtk?: number;        // campo de transito -- input para PvpIvService
  baseDef?: number;        // campo de transito
  baseHp?: number;         // campo de transito
  evolutionChainDexes?: number[];
}

// Modelo actual -- Busqueda manual
interface ManualFeed {
  pokemonName: string;
  dex: number;
  league: 'GL' | 'UL' | 'ML';
  rank: number;
  cp: number;
  evolutionChain: number[];
  feedData: {
    minAtk: number; maxAtk: number;   // = atkIV rank-1
    minDef: number; maxDef: number;   // = defIV rank-1
    minSta: number; maxSta: number;   // = hpIV rank-1
    level: number;
    lvmax: number;
    notif: boolean;
  };
}

// Modelo objetivo -- unificado (ver DEC-008)
interface PvpFeed extends ManualFeed {
  atkIV?: number;      // solo ligas: IV calculado exacto (coincide con feedData.minAtk)
  defIV?: number;
  hpIV?: number;
  ivsLoading?: boolean;
}
```

---

## Trigger Conditions

- **Generador de ligas:** se activa al seleccionar liga/copa. Fetch de PVPoke + gamemaster en paralelo.
- **Busqueda manual:** se activa por cada pokemon que el usuario agrega. Usa cache de ambas fuentes.
- **Export:** ambos flujos convergen en `buildFeedRows()` de `pvp-exporter.service.ts`.

---

## Error Cases

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| PVPoke no responde | Tabla vacia, error en consola. No hay feedback visible al usuario (pendiente) |
| Pokemon no encontrado en gamemaster | Feed sin evolutionChain, IVs con valores default (0/15/15) |
| IVs no calculados al exportar | Se exportan con `ivsLoading=true` -- bug latente, no bloqueante |
| Pokemon sin rank en PVPoke | `rank=0` en el feed -- se muestra como no rankeado |

---

## Alternatives Discarded

| Alternativa | Por que no se eligio |
|-------------|----------------------|
| Usar IVs que trae PVPoke directamente | PVPoke trae stats de combate (uso en meta), no IVs individuales. El calculo local con gamemaster es mas confiable |
| Calcular IVs en la tabla (estado actual ligas) | Genera doble calculo. La tabla no deberia tener logica de negocio -- ver DEC-008 |
| Mantener dos modelos separados | Duplicacion de logica, dos tablas para lo mismo -- ver DEC-008 |

---

## Comparacion de tablas actuales

Ambas tablas son visualmente identicas (columnas: LIGA, FEED, EVO CHAIN, NIVEL, IVS, INV) pero son implementaciones independientes:

| Feature | ResultsTableComponent (ligas) | Tabla inline ManualSearchComponent |
|---|---|---|
| Modelo de entrada | `PvpRanking[]` | `FeedRow[]` derivados de `ManualFeed[]` |
| Drag & drop | NO | SI (`cdkDrag/cdkDropList`) |
| Boton lupa detalle | NO | SI (`openDetail`) |
| Eliminar feed | NO funcional | SI (`removeFeed()`) |
| Toolbar AGRUPAR/ORDENAR/FILTRAR | NO (esta en parent) | SI, inline |
| Stats bar | NO (esta en parent) | SI, inline |
| Mobile cards | SI (layout alternativo) | NO |
| `ivsLoading` spinner | SI | NO |
| Liga scope | Fija por instancia (una liga por tabla) | Mixta (GL/UL/ML en la misma lista) |

En la arquitectura objetivo (`<app-feed-table>`), las features de manual-search tienen prioridad -- drag, lupa, eliminar real, toolbar integrado.

---

## Campos muertos adicionales identificados

Ademas de `score` y `statProduct` (eliminados en DEC-007), existen campos escritos pero sin consumer en el flujo actual:

| Campo | Donde vive | Escrito en | Leido en | Estado |
|---|---|---|---|---|
| `atk` | `PvpRanking` | `pvp-transformer.service.ts:14` | Ninguna page ni template | Muerto |
| `def` | `PvpRanking` | `pvp-transformer.service.ts:15` | Ninguna page ni template | Muerto |
| `hp` | `PvpRanking` | `pvp-transformer.service.ts:16` | Ninguna page ni template | Muerto |
| `attack` | `PvpResponse` | `pvp-api.service.ts:56` | Solo por `pvp-transformer` para copiar a `atk` | Cadena muerta |
| `defense` | `PvpResponse` | `pvp-api.service.ts:57` | Solo por `pvp-transformer` para copiar a `def` | Cadena muerta |

Estos son los stats de combate que PVPoke reporta (porcentajes de uso en meta), distintos de los IVs individuales. Se normalizan y copian al modelo pero ninguna columna, sort ni export los consume. Pendiente de eliminar junto con la unificacion (DEC-008) o antes como limpieza independiente.

---

## Notes

- `baseAtk/baseDef/baseHp` son campos de transito en `PvpRanking` -- no deben llegar al modelo de UI en la arquitectura objetivo
- `buildFeedRows()` en `pvp-exporter.service.ts` es el punto de convergencia de ambos flujos para el export
- Unificacion pendiente descrita en DEC-008
- Campos `score` y `statProduct` eliminados de `PvpRanking` -- ver DEC-007
- Campos `atk/def/hp` en `PvpRanking` y `attack/defense` en `PvpResponse` son muertos pendientes de eliminar

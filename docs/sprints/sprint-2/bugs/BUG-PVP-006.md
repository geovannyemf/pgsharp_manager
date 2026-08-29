# BUG-PVP-006 -- IVs incorrectos para Pokemon fuera del top 500 en manual search

**Sprint:** Sprint 3
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-24
**Severidad:** Alta -- los IVs generados son datos inutiles para cualquier Pokemon con rank > 500

---

## Sintoma

Al buscar un Pokemon en Manual Search cuyo rank en PVPoke es mayor a 500 (ej. Emboar rank 622 en GL),
los IVs generados son `0/15/15` en lugar de los correctos `0/14/9`:

```
App genera:  Emboar GL  atk=0  def=15  sta=15  (fallback hardcodeado)
pvpivs.com:  Emboar GL  atk=0  def=14  sta=9   nivel 19  CP 1498
```

---

## Causa raiz

`PvpManualSearchService` usaba `PvpApiService.getLeagueRankings` con `topN=500`.
Ese metodo hace `normalized.slice(0, topN)` antes de devolver los resultados.

El ranking de PVPoke GL tiene **1143 entradas**. Emboar esta en la posicion **622**.
Al cortar en 500, `match` queda `undefined` y los IVs van al fallback hardcodeado:

```ts
// pvp-manual-search.service.ts (antes del fix)
let atkIV = 0, defIV = 15, hpIV = 15;   // fallback
if (match?.baseAtk && match?.baseDef && match?.baseHp) {
  // nunca se ejecuta si match es undefined
}
```

Ademas, `baseAtk/baseDef/baseHp` no son campos que PVPoke envia en su JSON de rankings
-- los agrega `PvpApiService` consultando el GameMaster. Si el enrichment no llega al
Pokemon (por el slice), los base stats tampoco existen.

**El algoritmo `getRank1IVs` es correcto** -- simulado con los CPM reales produce
`0/14/9` a nivel 19 para Emboar GL, identico a pvpivs.com. El problema es que nunca
se llamaba.

---

## Evidencia

| Dato | Fuente | Valor |
|------|--------|-------|
| Entradas en rankings-1500.json | curl pvpoke GitHub | 1143 |
| Posicion de Emboar en el JSON | curl pvpoke GitHub | 622 (0-based: 621) |
| topN usado en manual search | pvp-manual-search.service.ts:40 | 500 |
| Emboar excluido por slice | 622 > 500 | si |
| Keys en entry de PVPoke | JSON real | sin baseAtk/baseDef/baseHp |
| speciesId Emboar en gamemaster | gamemaster.json | "emboar" (coincide) |
| getRank1IVs simulado en Python | calculo local | 0/14/9 nivel 19 CP 1498 |

---

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | Reemplazar PvpApiService por PvpRankingsService + findSpecies directo |

---

## Fix aplicado

Eliminar la dependencia de `PvpApiService` (que hace enrichment masivo con slice).
Consultar directamente las dos fuentes cacheadas:

1. `PvpRankingsService.fetchLeagueRankings()` — ranking completo sin slice, cacheado en memoria
2. `PvpLevelService.findSpecies()` — base stats del gamemaster, cacheado en memoria

```ts
// ANTES
const apiResults = await Promise.all(
  activeLl.map(l => this.api.getLeagueRankings(l.cup, l.cp, 500).catch(() => []))
  //                                                             ^^^
  //                                              slice que excluia rank > 500
);
const match = results.find(...);
if (match?.baseAtk && match?.baseDef && match?.baseHp) { ... }  // falla si match=undefined

// DESPUES
const [rankingResults, speciesData, fallbackChain] = await Promise.all([
  Promise.all(activeLl.map(l => this.rankings.fetchLeagueRankings(l.cup, l.cp).catch(() => []))),
  this.levels.findSpecies(nameNorm),      // base stats directos del gamemaster
  this.levels.getEvolutionChainDexes(nameNorm),
]);

const baseAtk = speciesData?.baseStats?.atk;  // siempre disponible si el pokemon existe
const baseDef = speciesData?.baseStats?.def;
const baseHp  = speciesData?.baseStats?.hp;

// match solo se usa para el rank — el resto viene del gamemaster
const match = results.find(...);
const rank = match?.rank ?? 0;

if (baseAtk && baseDef && baseHp) {
  const ivResult = this.ivs.getRank1IVs(baseAtk, baseDef, baseHp, league.cp);
  // IVs correctos para cualquier Pokemon, sin importar su rank
}
```

---

## Beneficios colaterales

- `lvmax` ahora viene del `ivResult.level` real en lugar del `match.level` del enrichment
- `evolutionChain` ya no depende del enrichment -- viene del gamemaster directamente
- `PvpApiService` eliminado como dependencia de manual search
- Costo de enrichment: de 500 llamadas a `findSpecies` → 1 llamada por busqueda

---

## Validacion

- Emboar GL (rank 622): IVs `0/14/9` nivel 19 ✅ (antes: `0/15/15`)
- Pokemon en top 500 (ej. Medicham): IVs sin cambio ✅
- Pokemon no rankeado: IVs calculados correctamente desde gamemaster ✅
- Compilacion TypeScript: sin errores ✅

# BUG-PVP-005 -- Preevoluciones faltantes en farm spots cuando Pokemon no rankea

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-24
**Severidad:** Media -- el feed solo notifica la forma final, ignorando las formas previas

---

## Sintoma

Al agregar un Pokemon desde Manual Search que no rankea en una liga (ej. Infernape en GL),
el farm spot generado solo incluye el dex de Infernape (#392), sin Chimchar (#390) ni
Monferno (#391):

```
Infernape GL - No rankea - Unlimited   → pokemons: [392]   ❌
Infernape UL Rank X - Unlimited        → pokemons: [390, 391, 392]  ✅
```

Relacionado con BUG-PVP-004 -- misma causa raiz (`match` undefined).

---

## Causa raiz

La cadena de evolucion se construia a partir de `match.evolutionChainDexes`:

```ts
const evolutionChain: number[] = match?.evolutionChainDexes?.length
  ? match.evolutionChainDexes
  : dexNumber ? [dexNumber] : [];
```

Cuando `match` es `undefined` (Pokemon no rankea), el fallback era `[dexNumber]` --
solo la forma buscada, sin preevoluciones.

`evolutionChainDexes` se resuelve en `PvpApiService.getLeagueRankings` via
`PvpLevelService.getEvolutionChainDexes`, que consulta el GameMaster de PVPoke. Esta
informacion existe independientemente del ranking -- el problema era que no se llamaba
cuando no habia `match`.

---

## Archivos afectados

| Archivo | Linea | Problema |
|---------|-------|----------|
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | 50-52 | Fallback sin cadena evolutiva |
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | 85-87 | Mismo fallback para ML |

---

## Fix aplicado

Inyectar `PvpLevelService` en `PvpManualSearchService` y resolver la cadena una vez
antes del loop, usandola como fallback en todas las ligas:

```ts
private levels = inject(PvpLevelService);

// antes del loop de ligas
const fallbackChain = await this.levels.getEvolutionChainDexes(nameNorm);
const baseChain = fallbackChain.length ? fallbackChain : (dexNumber ? [dexNumber] : []);

// dentro del loop
const evolutionChain: number[] = match?.evolutionChainDexes?.length
  ? match.evolutionChainDexes
  : baseChain;  // <-- antes era [dexNumber]

// para ML
const evolutionChainMl: number[] = feeds[0]?.evolutionChain?.length
  ? feeds[0].evolutionChain
  : baseChain;  // <-- antes era [dexNumber]
```

`getEvolutionChainDexes("infernape")` devuelve `[390, 391, 392]` desde el GameMaster
de PVPoke, sin depender del ranking.

---

## Validacion

- Infernape en GL (no rankea): pokemons `[390, 391, 392]` ✅
- Infernape en ML: hereda cadena de GL correctamente ✅
- Pokemon que si rankea: sigue usando `match.evolutionChainDexes` sin cambio ✅

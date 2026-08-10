# BUG-PVP-007 -- NR en todos los pokemon al usar Importar Lista (batch)

**Sprint:** Sprint 3
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-25
**Severidad:** Alta -- batch import generaba rank NR para casi todos los pokemon

---

## Sintoma

Al importar una lista de pokemon (ej. Torterra, Infernape, Empoleon, Serperior, Emboar,
Samurott, Chesnaught, Delphox, Greninja), casi todos mostraban `NR` en GL y UL.
Solo el ultimo pokemon procesado obtenia rank correcto (ej. Greninja GL 186, UL 252).

Busqueda manual individual funcionaba correctamente para los mismos pokemon.

---

## Causa raiz

`PvpRankingsService.fetchLeagueRankings` tiene `cancelPrevious = true` por defecto.
Al lanzar 9 pokemon en paralelo con `Promise.allSettled`, cada llamada a
`fetchLeagueRankings('great', 1500)` cancela via `AbortController` el fetch anterior
de la misma liga.

El cache solo se llena cuando un fetch **completa** (linea 109). Los 8 primeros fetches
son abortados antes de completar → devuelven `[]` silenciosamente (linea 113) →
`match = undefined` → `rank = 0` → `NR`.

Solo el noveno (el ultimo en lanzar) completa el fetch y llena el cache.

```
Pokemon 1 lanza fetch GL  ─┐
Pokemon 2 lanza fetch GL  ─┼─ cancela al anterior → []
Pokemon 3 lanza fetch GL  ─┤
...                         │
Pokemon 9 lanza fetch GL  ─┘ → unico que completa → cache lleno
```

---

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | Agregar `warmupCache()` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Llamar `warmupCache()` antes del batch |

---

## Fix aplicado

Agregar `warmupCache()` en `PvpManualSearchService` que pre-carga GL y UL con
`cancelPrevious = false`, y llamarlo en `runBatchImport` antes de `Promise.allSettled`.

```ts
// pvp-manual-search.service.ts
async warmupCache(activeLeagues: Set<'GL' | 'UL' | 'ML'>): Promise<void> {
  const toWarm = LEAGUES.filter(l => activeLeagues.has(l.key));
  await Promise.all(toWarm.map(l => this.rankings.fetchLeagueRankings(l.cup, l.cp, false).catch(() => {})));
  await this.levels.fetchGameMaster().catch(() => {});
}

// manual-search.component.ts (runBatchImport)
await this.manualSearch.warmupCache(this.activeLeagues());
const results = await Promise.allSettled(...);
```

Con el cache lleno antes de que arranquen los 9, todos leen del Map en memoria
(microsegundos) sin hacer ningun fetch adicional.

---

## Validacion

- Greninja, Torterra, Infernape, Empoleon, Serperior, Emboar, Samurott, Chesnaught, Delphox
- Todos muestran rank correcto en GL y UL ✅
- ML siempre fue rank 1 (no afectado) ✅
- Busqueda manual individual: sin cambio ✅
- Compilacion TypeScript: sin errores ✅

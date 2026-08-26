# BUG-SP5-003 -- IVs incorrectos al agregar feeds con Agrupar IVs ON

**Sprint:** 5
**Status:** Closed
**Severity:** High
**Reported:** 2026-08-26

---

## Description

Al agregar feeds desde "Busqueda manual > Importar lista" con el toggle "Agrupar IVs" activado (ON),
todos los feeds guardados en Feeds Pokemon muestran el rango completo `0-15 / 0-15 / 0-15` en ATK/DEF/STA,
en lugar de los IVs especificos del ranking (ej. `0-0 / 13-13 / 14-14` para Corviknight GL).

## Reproduction

1. Ir a PVP Generator > Busqueda manual
2. Activar chips: GL, UL, UNLIM, 100KM, MED, MAX
3. Dejar "Agrupar IVs" en ON
4. Ingresar lista: Lickilicky, Lickitung, Quagsire, Corviknight, Walrein, Sandslash, Annihilape, Primeape, Togekiss, Metagross
5. Analizar lista -> Importar 10 Pokemon
6. Esperar que cargue la tabla (IVs correctos visibles, ej. Corv GL 20: `0/13/14`)
7. Clic en "Agregar a Feeds"
8. Navegar a Feeds Pokemon
9. Actual: Corv GL 20 muestra `0-15 / 0-15 / 0-15`

**Expected result:** Feeds muestran los IVs especificos del ranking (`0-0 / 13-13 / 14-14`).

---

## Root Cause

En `addToFeeds()`, la variable `doIvGroup` (valor de `this.groupByIvs()`) controlaba los IVs enviados:

```ts
minatk: doIvGroup ? 0 : row.feed.feedData.minAtk,
maxatk: doIvGroup ? 15 : row.feed.feedData.minAtk,  // tambien usaba minAtk en lugar de maxAtk
```

Cuando `doIvGroup=true`, forzaba `0-15` para todos los IVs ignorando los valores reales del ranking.
El proposito del toggle "Agrupar IVs" es combinar pokemons con el mismo IV en un solo feed --
no ampliar el rango de IVs. Los IVs del `row.feed.feedData` ya son los correctos y no deben modificarse.

Archivo: `src/app/pages/pvp-generator/manual-search.component.ts:1714-1729`

> **Diferencia con BUG-SP5-002:** SP5-002 corrigio el orden de iteracion (usar `groupedBlocks()` en lugar
> de `pendingFeeds()`). Este bug es independiente: afecta los valores de IVs dentro de cada feed,
> sin importar el orden. Ambos estan en `addToFeeds()` pero con causas y campos distintos.

---

## Fix

| File | Change |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Eliminado el ternario `doIvGroup` en `addToFeeds()`. Siempre usa `row.feed.feedData.minAtk/maxAtk/minDef/maxDef/minSta/maxSta`. Ademas se corrigio que `maxatk/maxdef/maxsta` usaban el campo `min*` en lugar de `max*`. Variable `doIvGroup` eliminada (quedaba sin uso). |

---

## Closure Criteria

- [x] Con Agrupar IVs ON: Corv GL 20 muestra `0-0 / 13-13 / 14-14` en Feeds (antes: `0-15 / 0-15 / 0-15`)
- [x] Con Agrupar IVs OFF: IVs especificos tambien correctos (verificado en sesion anterior)
- [x] Sin regresion en orden de feeds (BUG-SP5-002 sigue funcionando)
- [x] Evidencia positiva via script DOM: `"0-0 / 13-13 / 14-14"` confirmado en el ultimo feed agregado

# BUG-PVP-001 — IV rank 1 incorrecto por empate de stat product sin desempate

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Pendiente implementacion
**Detectado en:** US-015 (busqueda manual / generador PvP)

---

## Sintoma

La app reporta Garchomp GL Rank 1 como `0/15/14`, pero pvpivs.com e ivs4u coinciden en `0/15/15`.
Ambas combinaciones aparecen como Rank 1 en las fuentes externas (mismo stat product).

## Causa raiz

`pvp-iv.service.ts:89` — criterio de comparacion estrictamente mayor (`>`):

```ts
if (result && (!best || result.statProduct > best.statProduct)) {
```

El triple loop itera `hpIV` de 0 a 15. Cuando `floor(baseSta + hpIV) * CPM` produce el mismo valor entero para dos IVs consecutivos (empate por `Math.floor` en stamina), el primer candidato evaluado gana y el segundo no lo desplaza.

Caso concreto Garchomp GL (base sta=239):
- `hpIV=14`: `floor(253 * 0.499858) = 126`
- `hpIV=15`: `floor(254 * 0.499858) = 126`

Mismo stat product => `hpIV=14` (evaluado antes) permanece como mejor.

## Criterio de desempate canonico (pvpivs.com)

Cuando hay empate de stat product, pvpivs usa:
1. Mayor CP
2. Si CP tambien empata, mayor nivel

`0/15/15` a nivel 14 da CP=1498; `0/15/14` a nivel 14 da CP=1495. Por tanto `0/15/15` debe ganar.

## Fix

**Archivo:** `src/app/services/pvp-generator/pvp-iv.service.ts:89`

```ts
// Actual
if (result && (!best || result.statProduct > best.statProduct)) {

// Correcto
if (result && (!best || result.statProduct > best.statProduct ||
  (result.statProduct === best.statProduct && result.cp > best.cp))) {
```

## Impacto

Todo pokemon donde `floor((baseSta + N) * CPM) === floor((baseSta + N+1) * CPM)` para algun nivel optimo queda con IV de stamina suboptimo. No es exclusivo de Garchomp.

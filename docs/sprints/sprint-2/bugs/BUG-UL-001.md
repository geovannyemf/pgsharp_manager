# BUG-UL-001 — UL IVs calculados con cpLimit incorrecto + JSON level incorrecto

**Sprint:** Sprint 2  
**Rama:** `feature/pvp-generator-sprint-1`  
**Estado:** 🔧 En fix  
**Fecha:** 2026-06-12  
**Severidad:** Alta — resultados de IVs incorrectos para Ultra League y Master League

---

## Descripcion

Dos bugs relacionados que comparten la misma causa raiz: el calculo de IVs en `results-table` no conoce la liga activa.

### Bug 1 — cpLimit incorrecto en UL/ML

`results-table.component.ts` tiene `currentLeague: string = 'great'` hardcodeado. El padre (`pvp-generator.component`) tiene la liga seleccionada en un signal pero nunca la pasa al hijo. Resultado: todos los calculos de IVs usan `cpLimit = 1500` (Great League) independientemente de la liga seleccionada.

**Impacto:** IVs rank 1 de Ultra League se calculan como si fueran Great League. Ejemplo: Tinkaton UL rank 1 deberia ser Atk 10 / Def 15 / HP 15 / Lv 51 con CP 2499, pero con el bug se calculaba con cpLimit 1500.

### Bug 2 — JSON output muestra level de PVPoke API (puede ser 55+)

`resultsByLeague` en el padre almacena datos del transformer, que copia `item.level` directamente de la API de PVPoke. El results-table recalcula el nivel correctamente via `pvp-iv.service` pero ese dato nunca vuelve al padre. El JSON se genera desde `resultsByLeague`, por lo que usa el nivel incorrecto.

---

## Causa Raiz

`results-table` hace el calculo de IVs de forma aislada, con su propio estado de liga desconectado del padre. No existe canal de comunicacion bidireccional entre ambos componentes para este dato.

---

## Archivos afectados

| Archivo | Problema |
|---------|----------|
| `src/app/pages/pvp-generator/results-table.component.ts` | `currentLeague` hardcodeado, calculo no retorna al padre |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | No pasa `[league]` al results-table |
| `src/app/services/pvp-generator/pvp-transformer.service.ts` | Copia `item.level` de API sin recalcular |

---

## Fix aplicado

### Fix 1 — Liga no se propaga al results-table
- `@Input() league` en results-table — el padre pasa la liga activa via binding
- `calculateIVsForAll` usa `this.league` en vez de `this.currentLeague` para el cpLimit
- El setter de `league` recalcula IVs si ya hay datos cargados

### Fix 2 — JSON level incorrecto
- `@Output() rankingsEnriched` en results-table — emite los datos con niveles corregidos al padre
- Padre implementa `onRankingsEnriched()` que actualiza `resultsByLeague` y regenera el JSON

### Fix 3 — Bug raiz: CPM array tiene niveles XL (hasta 55) que no existen en el juego
- El array `CP_MULTIPLIERS` tiene 109 entradas (niveles 1 a 55), pero el juego limita a nivel 51 (indice 100)
- Sin el cap, Pokemon con stats altos (Tinkaton UL) llegaban a lv55 con CP inferior al limite, "ganando" sobre combinaciones validas de nivel 51
- Fix: `MAX_LEVEL_IDX = 100` — cap aplicado en `calcBestLevel` y `masterLeagueResult`

---

## Validacion

Referencia: pvpivs.com — Tinkaton Ultra League Top 10  
- Rank 1: Atk IV=10, Def IV=15, HP IV=15, Nivel=51, CP=2499

Validado con agent-browser contra la app corriendo en localhost.

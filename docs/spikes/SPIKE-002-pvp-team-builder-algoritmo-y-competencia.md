# SPIKE-002 -- Que algoritmo usar para el team builder PVP 3x3 y tiene precedente en produccion?

**Time-box:** 1 dia
**Owner:** Geovanny M
**Method:** literature + benchmark
**Related:** US-079, SPIKE-001, RESEARCH-2026-12-05-pvp-team-builder-competitive-analysis.md
**Status:** Closed
**Created:** 2026-12-04
**Closed:** 2026-12-05

---

## Context

US-079 requiere un generador de equipos PVP 3x3. Antes de implementar habia dos incertidumbres bloqueantes:

1. Que formula de scoring usar -- no existe un estandar documentado en el proyecto
2. El enfoque "meta completo con owned check" tiene precedente o estamos inventando?

Sin responder esto no se podia estimar ni disenar el Paso 6 del PLAN con confianza.

---

## Acceptance Criteria

- [x] Formula de scoring identificada con fuente MIT reutilizable
- [x] Precedente en produccion confirmado (al menos 2 herramientas)
- [x] Diferenciadores vs competencia documentados
- [x] Repos con licencia incompatible identificados y descartados
- [x] US-079, DESIGN-DOC y PLAN actualizados con las decisiones

---

## Conclusion

**Pregunta 1 -- Que algoritmo:**

Formula validada por dos implementaciones independientes (MIT):

```
battle = 0.5 * coverage + 0.25 * consistency + 0.25 * safety
safety = max(0, 100 - hardLosses*20 - topUncovered*10)
```

Fuente directa a reutilizar: `mallek/pickthree` -- `packages/engine/src/score/score.ts` (MIT, TypeScript puro, sin framework). Copiar y atribuir.

Ajustes propios sobre la base:
- Normalizacion 0-1 antes de sumar (las variables originales mezclan unidades)
- Rank-weighting `1/(1+rank/20)` -- rank #1 pesa ~8x mas que rank #150
- fragilityPenalty -- penaliza equipos donde un rival countera a 2+ miembros

Descartado: algoritmo genetico de `crsiebler/pogo-team-generator` (sobreingenieria para N<=50). Descartado: `bobeic/gbl-lab` (sin licencia, misma formula que pickthree).

**Pregunta 2 -- Tiene precedente:**

Si. Dos herramientas en produccion usan el mismo enfoque:
- **PoGoTeams** (MIT, Flutter): meta completo + owned mark + generacion automatica
- **BattleFlow** (comercial): meta completo navegable + filtro owned-only como default

Nuestro diferenciador no es el algoritmo -- es la integracion. Ninguna herramienta tiene el inventario del usuario ya cargado con IVs/CP reales. PoGoTeams requiere re-entry manual; BattleFlow es mobile-only sin inventario externo.

**Decisions derivadas:**
- DEC pendiente: atribucion de pickthree en el archivo de scoring
- UX default: owned-only activo al entrar, toggle para meta completo (aprendido de BattleFlow v4.0)
- Type coverage: constante local `type-effectiveness.data.ts` -- no existe en JSONs de PVPoke

Ver detalle completo en RESEARCH-2026-12-05-pvp-team-builder-competitive-analysis.md.

---

## Evidence -- JSON schema confirmado (2026-12-05, fetch directo a PVPoke)

### Estructura real por endpoint (primer elemento de cada array)

**leads/ y switches/ y closers/ -- campos identicos:**
```json
{
  "speciesId": "mimikyu",
  "speciesName": "Mimikyu (Busted)",
  "rating": 511,
  "score": 100,
  "moveset": ["SHADOW_CLAW","SHADOW_SNEAK","PLAY_ROUGH"],
  "matchups": [
    {"opponent":"altaria","rating":864},
    {"opponent":"quagsire_shadow","rating":822,"opRating":177}
  ],
  "counters": [
    {"opponent":"melmetal","rating":270},
    {"opponent":"dunsparce","rating":320}
  ],
  "moves": {
    "fastMoves": [{"moveId":"SHADOW_CLAW","uses":74485}],
    "chargedMoves": [{"moveId":"SHADOW_SNEAK","uses":58790}]
  }
}
```

**overall/ -- campos adicionales exclusivos:**
```json
{
  "stats": {"product": 0, "atk": 0, "def": 0, "hp": 0},
  "editorScore": 95
}
```

### Diferencias criticas confirmadas

| Campo | overall | leads/switches/closers | Notas |
|---|---|---|---|
| `rating` | SI (0-600+) | SI (0-600+) | Semantica diferente por endpoint -- NO comparables entre si |
| `score` | SI (0-100 float) | SI (0-100 float) | leadScore = `score` del endpoint leads/ |
| `scores[]` | **SI (6 indices)** `[0]=leads,[1]=closers,[2]=switches,[3]=chargers,[4]=attackers,[5]=consistency` | **NO EXISTE** | Solo en overall -- confirmado cruzado con 3 endpoints x 3 pokemon (9 matches exactos al decimal, 2026-12-06) |
| `types[]` | **NO EXISTE** | **NO EXISTE** | Viene del gamemaster/pokemon.json |
| `stats` | SI | NO | Solo en overall |
| `counters[].rating` | SI (number) | SI (number) | El service actual lo descartaba |
| `opRating` en matchups/counters | OPCIONAL | OPCIONAL | Solo cuando el rival aparece en el mismo ranking |

### Prueba de concepto ejecutada -- resultado real

Inventario simulado: mimikyu, registeel, swampert, altaria, trevenant, medicham, galarian_stunfisk, lickitung

**Hallazgo de alias:** PVPoke usa `stunfisk_galarian`, no `galarian_stunfisk`. Cruce falla silenciosamente si no se normaliza.

**Scores por rol de owned (top-500):**

| Pokemon | lead score | switch score | closer score |
|---|---|---|---|
| mimikyu | 100.0 | 100.0 | 100.0 |
| galarian_stunfisk | 92.3 | ~85 | 91.2 |
| registeel | ~78 | ~80 | 89.6 |
| altaria | ~75 | ~72 | ~70 |

**Top equipo sugerido:**

| Rol | Pokemon | Score |
|---|---|---|
| Lead | galarian_stunfisk | 92.3 |
| Switch | mimikyu | 100.0 |
| Closer | registeel | 89.6 |
| **Score final** | | **0.770 / 1.0** |

Equipo competitivo GL valido. Algoritmo funciona con datos reales.

### Hallazgos que modifican el plan

1. `scores[]` NO existe en endpoints de rol (leads/switches/closers) -- pero SI existe en `overall/` con 6 indices confirmados. leadScore = `scores[0]`, closerScore = `scores[1]`, switchScore = `scores[2]`. No es necesario fetchear 3 endpoints separados para obtener scores de rol -- `overall/` los tiene todos.
2. `types[]` no esta en rankings -- viene de `pokemon.json` del gamemaster
3. Top-500 necesario -- con top-20, 5 de 8 pokemon quedan con score 0 (pool colapsado)
4. Alias `stunfisk_galarian` vs `galarian_stunfisk` -- normalizar en el service

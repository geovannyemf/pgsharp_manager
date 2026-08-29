# BUG-SP5-002 -- Feeds no respeta orden visual de busqueda manual

**Sprint:** 5
**Status:** Closed
**Severity:** High
**Reported:** 2026-08-25

---

## Description

Al agregar feeds desde "Busqueda manual > Importar lista", el orden en que aparecen en la
pagina Feeds Pokemon no coincide con el orden visual de la tabla (chips de agrupacion,
botones de sort, ni drag & drop de grupos).

## Reproduction

1. Importar lista: Lickilicky, Lickitung, Quagsire, Corviknight, Walrein, Sandslash,
   Annihilape, Primeape, Togekiss, Metagross con chips GL, UL, UNLIM, 100KM, MED, MAX
2. Agrupar por LIGA + DIST + NIVEL -- el orden visual muestra GL/UNLIM/MAX primero
3. Hacer drag & drop para mover grupo UL antes de GL
4. Clic en "Agregar a Feeds"
5. Actual: en Feeds Pokemon el orden no refleja el drag ni los chips

**Expected result:** Feeds aparecen en el mismo orden que se ve en la tabla (UL primero, luego GL, etc.)

---

## Root Cause

`addToFeeds()` iteraba `this.pendingFeeds()` directamente -- el signal crudo en orden de
insercion -- ignorando `groupedBlocks()` que es el computed que aplica el orden visual
(chips de agrupacion, sort, y `groupOrder` del drag & drop de grupos).

El drag & drop de items individuales si actualizaba `pendingFeeds`, pero el drag de grupos
completos solo actualizaba `groupOrder`, que solo afecta `groupedBlocks()` sin tocar
`pendingFeeds`. Resultado: el orden de grupos nunca llegaba a Feeds.

Archivo: `src/app/pages/pvp-generator/manual-search.component.ts:1711`

---

## Fix

| File | Change |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | `addToFeeds()` reescrito para iterar `groupedBlocks()` en orden visual, construyendo cada `Feed` directamente desde `FeedRow` (incluye `label`, `levelMin`, `lvmax`, `dist`, IVs, `notif`). Se elimina la dependencia de `buildFeedRows` en este flujo. |

---

## Closure Criteria

- [x] Drag & drop de grupo UL antes de GL -> Feeds muestra UL primero (verificado con DevTools)
- [x] Chips de agrupacion LIGA/DIST/NIVEL respetan orden al agregar
- [x] TypeScript compila sin errores
- [x] Evidencia positiva: `["x2 UL 3 - UNLIM - BAS", "Lick UL NR - UNLIM - BAS", "Anni GL 151 - UNLIM - BAS", ...]`

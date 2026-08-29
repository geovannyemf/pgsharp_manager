# BUG-PVP-003 -- UL Retro Cup (bfretro) no carga rankings y aparece en GL

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-14
**Severidad:** Media -- cups UL/ML especificas fallan silenciosamente

---

## Sintoma

Al seleccionar "UL Retro Cup" y pulsar "Obtener Ranking":

```
pvp-ranking.service.ts:48 Failed to fetch bfretro: CupNotAvailableError: Cup not available: bfretro
```

Ademas, `bfretro` aparecia en el grupo Great League en vez de Ultra League.

---

## Causa raiz

En PVPoke gamemaster, varias cups especiales no tienen campo `league`. El codigo en
`pvp-level.service.ts` resuelve el CP con:

```ts
const league: number = c.league ?? CUP_CP_FALLBACK[c.name] ?? 1500;
```

`bfretro` no tenia entrada en `CUP_CP_FALLBACK`, por lo que defaulteaba a `1500`.
Consecuencias en cadena:

1. `resolveGroup(1500)` → `'great'` -- aparecia en GL
2. `rankingsUrl('bfretro', 1500)` intentaba fetch de `rankings/bfretro/overall/rankings-1500.json`
3. Ese archivo no existe en PVPoke (el real es `rankings-2500.json`) → **404** → `CupNotAvailableError`

El mismo problema afectaba a `ligaultra` (2500), `battlefrontiermaster` (10000),
`coupedusillage` (10000), y `spellcraft` (tenia 2500 en fallback pero el real es 1500).

---

## Archivos afectados

| Archivo | Linea | Problema |
|---------|-------|----------|
| `src/app/services/pvp-generator/pvp-level.service.ts` | 18-36 | `CUP_CP_FALLBACK` incompleto/incorrecto |

---

## Fix aplicado

Actualizar `CUP_CP_FALLBACK` con los CP reales verificados contra los archivos existentes
en el repo de PVPoke (`src/data/rankings/{cup}/overall/rankings-{cp}.json`):

```ts
// Agregados
bfretro:  2500,
ligaultra: 2500,
battlefrontiermaster: 10000,
coupedusillage: 10000,

// Corregido (tenia 2500, el archivo real es rankings-1500.json)
spellcraft: 1500,
```

---

## Validacion

CP verificados consultando directamente la API de GitHub Contents:
- `bfretro/overall/` → `rankings-2500.json` ✅
- `ligaultra/overall/` → `rankings-2500.json` ✅
- `battlefrontiermaster/overall/` → `rankings-10000.json` ✅
- `coupedusillage/overall/` → `rankings-10000.json` ✅
- `spellcraft/overall/` → `rankings-1500.json` ✅

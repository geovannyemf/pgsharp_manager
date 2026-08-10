# BUG-PVP-004 -- Farm spot muestra "Rank ?" cuando el Pokemon no rankea en PVPoke

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-24
**Severidad:** Media -- nombre del feed incorrecto, confunde al usuario

---

## Sintoma

Al agregar un Pokemon desde Manual Search que no aparece en el ranking de PVPoke para
una liga (ej. Delphox en GL, Infernape en GL), el nombre del farm spot generado
muestra `Rank ?`:

```
Delphox GL Rank ? - Unlimited
Infernape GL Rank ? - Unlimited
```

---

## Causa raiz

En `pvp-manual-search.service.ts`, el rank se obtenia como:

```ts
const rank = match?.scores?.[0]?.rank ?? 0;
```

Cuando `match` es `undefined` (Pokemon no aparece en el JSON de PVPoke para esa liga),
`rank` queda en `0`. Luego en el nombre:

```ts
name: `${speciesName} ${league.key} Rank ${rank || '?'}`
```

`0 || '?'` evalua a `'?'` porque `0` es falsy.

**Por que `match` es undefined:** el JSON de PVPoke GL (`rankings-1500.json`) solo
contiene ~151 Pokemon competitivos. Pokemon que no tienen moveset viable para esa liga
directamente no aparecen en el archivo.

---

## Archivos afectados

| Archivo | Linea | Problema |
|---------|-------|----------|
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | 69 | `rank \|\| '?'` falsy con 0 |

---

## Fix aplicado

```ts
// antes
name: `${speciesName} ${league.key} Rank ${rank || '?'}`,

// despues
name: `${speciesName} ${league.key}${rank ? ` Rank ${rank}` : ' - No rankea'}`,
```

Ahora cuando el Pokemon no aparece en el ranking de esa liga, el nombre es explicito:
`"Infernape GL - No rankea - Unlimited"`.

---

## Validacion

- Infernape buscado en Manual Search con GL+UL+ML activos
- GL muestra `"Infernape GL - No rankea"` ✅
- UL muestra rank correcto si aparece ✅
- ML siempre muestra `"Rank 1"` (hardcoded, no depende de PVPoke) ✅

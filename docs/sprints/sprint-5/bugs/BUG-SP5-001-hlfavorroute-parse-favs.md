# BUG-SP5-001 -- hlfavorRoute bloquea parseo de favoritos

**Sprint:** 5
**Status:** Fixed
**Severity:** High
**Reported:** 2026-08-25

---

## Description

Al cargar un `.dat` original de PGSharp que contiene rutas guardadas, la seccion
`hlfavorRoute` aparece antes de `hlfavor` en el buffer. El parser buscaba `hlfavor`
y lo encontraba como prefijo de `hlfavorRoute`, parseando su JSON (`[{"points":[...]}]`)
como si fuera el array de favoritos. Resultado: se mostraba 1 elemento con nombre
"Routes" en lugar de los favoritos reales del usuario.

## Reproduction

1. Cargar un `.dat` de PGSharp que tenga rutas guardadas (ej. `PGSData12Agosto.dat`)
2. Navegar a Favoritos
3. **Resultado actual:** 1 favorito llamado "Routes", lat/lng vacios
4. **Resultado esperado:** los N favoritos reales del usuario (`{name, lat, lng, tz}`)

---

## Root Cause

`parseDat` en `state.service.ts` buscaba las claves en este orden:
`hlfeedsquest` > `hlfeedsraid` > `hlfavor` > `hlfeeds`.

El `.dat` de PGSharp contiene dos entradas separadas:
- `hlfavorRoute` (byte ~1711): JSON con estructura `[{"points":[[lat,lng,alt],...]}]`
- `hlfavor` (byte ~2970): JSON con array real de favoritos `[{"name":"...","lat":...}]`

`String.indexOf('hlfavor')` encuentra primero `hlfavorRoute` porque aparece antes en
el buffer. El JSON parseado es el de la ruta (1 objeto), no los puntos favoritos.

---

## Fix

| File | Change |
|------|--------|
| `src/app/services/state.service.ts` | Agregar `{ key: 'hlfavorRoute', field: null }` antes de `hlfavor` en el array `sections` de `parseDat`. El `field: null` consume el rango sin almacenar nada, bloqueando que `hlfavor` lo reutilice. |

Cambio en `parseDat`:
```ts
{ key: 'hlfavorRoute', field: null },  // blocker: must precede 'hlfavor'
{ key: 'hlfavor',      field: 'favs' },
```

La firma del array se ajusto a `{ key: string; field: keyof AppState | null }[]`
y el loop saltea el almacenamiento cuando `field === null`.

---

## Closure Criteria

- [x] Cargar `PGSData12Agosto.dat` muestra 29 favoritos correctos
- [x] `hlfavorRoute` no contamina el estado de `favs`
- [ ] Verificar en dispositivo Android con APK debug

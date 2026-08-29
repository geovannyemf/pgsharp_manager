# BUG-UL-002 — Crash en favoritos: `hlfavor` parseaba datos de `hlfavorRoute`

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-13
**Severidad:** Critica — Pokemon Go se cierra al tocar el icono de favoritos/hot points

---

## Sintoma

Al exportar con la app y cargar el `.dat` en Pokemon Go, dar click en el icono de estrella
(favoritos / hot points) cierra la aplicacion inesperadamente. Los feeds funcionan correctamente.

---

## Causa raiz

`findKeyIndex()` en `parseDat()` no tenia el mismo check de tipo que `findKeyIndexInBytesWithExclusion()` en `exportDat()`.

En el `.dat`, el layout de keys relevantes es:

```
offset 1713: hlfavorRoute  t  [{"points":[[...           <- datos de rutas
offset 2975: hlfavor       t  [{"name":"Brazil",...      <- datos de favoritos reales
```

`text.indexOf('hlfavor')` retorna offset 1713 porque `hlfavorRoute` contiene `hlfavor` como prefijo. El char despues de la key en esa posicion es `R`, no `t`.

`findKeyIndex()` no verificaba el char siguiente, por lo que aceptaba el match en 1713 y parseaba el array de coordenadas de rutas como si fueran favoritos. Al exportar, ese array incorrecto quedaba escrito bajo la key `hlfavor`. Pokemon Go recibe un formato inesperado y crashea.

`exportDat()` ya tenia el check `buf[idx + keyBytes.length] === 0x74` (FIX-9 anterior), por eso los feeds si funcionaban pero los favoritos no.

---

## Archivos afectados

| Archivo | Linea | Problema |
|---------|-------|----------|
| `src/app/services/state.service.ts` | 293-302 | `findKeyIndex()` sin verificacion de char post-key |

---

## Fix aplicado

**FIX-9 (text mode):** Agregar `&& text[idx + key.length] === 't'` en `findKeyIndex()`.

```typescript
// Antes
if (!occupied) return idx;

// Despues (state.service.ts:298)
if (!occupied && text[idx + key.length] === 't') return idx;
```

El char `t` es el marcador de tipo String en Java serialization (0x74). Toda key valida del `.dat` va inmediatamente seguida de este byte. Un prefijo de otra key mas larga (como `hlfavorRoute`) tiene una letra diferente despues del prefijo (`R`), por lo que el check lo descarta.

---

## Validacion

Simulacion Python del parseo corregido sobre `PGSData12Julio.dat`:

```
hlfavor: found at 2975, json[:80]: '[{"name":"Brazil","lat":-23.584411,...'
```

Correcto: ahora apunta al array de favoritos reales, no al de rutas.

**Para verificar en produccion:** cargar `PGSData12Julio.dat` en la app, exportar, y probar en Pokemon Go que los favoritos no crashean.

---

## Relacion con fixes anteriores

- FIX-9 previo (en `findKeyIndexInBytesWithExclusion`) resolvio la colision en modo bytes (exportDat)
- Este fix aplica el mismo criterio en modo texto (parseDat)
- La asimetria entre ambas funciones era la causa del bug latente

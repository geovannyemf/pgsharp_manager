# BUG-SP4-001 -- exportDat corrompe bytes de longitud en hlfavor/hlfeeds

**Fecha:** 2026-08-12
**Rama:** feature/mobile-android-sprint-4
**Archivo:** [src/app/services/state.service.ts](../../../src/app/services/state.service.ts)
**Estado:** RESUELTO

---

## Sintoma

Al cargar un `.dat` exportado por la app (`PGSharp_export.dat`) en PGSharp,
la app mostraba "Import failed, unknown error".

El `.dat` original de PGSharp cargaba correctamente; el problema aparecia
solo en archivos re-exportados por el manager.

---

## Causa raiz

`exportDat()` hardcodeaba la posicion de los 2 bytes de longitud (Java
serialization) como:

```typescript
// state.service.ts (antes)
const lengthBytePos = idx + keyBytes.length + 1;  // FIX-7, incorrecto
```

Esto asume que el marcador de tipo `0x74` ('t') siempre esta 1 byte despues
del fin de la key. Pero la estructura varia por seccion:

| Key | Bytes entre keyEnd y '[' | tOffset real |
|-----|--------------------------|--------------|
| `hlfeedsquest` | `t [hi][lo] [` | 0 |
| `hlfeedsraid` | `t [hi][lo] [` | 0 |
| `hlfavor` | `R o u t e t [hi][lo] [` | 5 |
| `hlfeeds` | `r a i d t [hi][lo] [` | 4 |

Para `hlfavor` los 2 bytes de longitud se escribian sobre `"Rout"` en lugar
de sobre `[hi][lo]`, corrompiendo la estructura del archivo.

**Evidencia binaria (hlfavor):**

```
Original:  52 6f 75 74 65 74 02 9f 5b  =  R o u t e t [02][9f] [
Export32:  52 02 9f 74 65 74 02 9f 5b  =  R [02][9f] t e t [02][9f] [
```

---

## Fix

Los 2 bytes de longitud (`[hi][lo]`) siempre estan exactamente 2 posiciones
antes del inicio del JSON (`[` o `{`). No depende de la key.

```typescript
// state.service.ts (despues) -- linea ~281
const lengthBytePos = jsonByteStart - 2;
```

---

## Verificacion

Script Node confirma que los headers binarios son byte-a-byte identicos
al original para todos los .dat de prueba:

```
hlfeedsquest: Header match PASS
hlfeedsraid:  Header match PASS
hlfavor:      Header match PASS  (este era el caso que fallaba)
hlfeeds:      Header match PASS
```

---

## Contexto historico

- FIX-7 (introducido en sesion anterior) resolvio un problema de offsets en
  `exportDat` pero asumio incorrectamente un offset fijo de +1 para el marcador
  de tipo Java.
- FIX-9 (revertido en esta misma sesion) habia roto `parseDat` con un check
  `=== 't'` que bloqueaba `hlfavor` y `hlfeeds`. Ese fix fue revertido
  restaurando la busqueda por `occupiedRanges` solamente.

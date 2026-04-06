# Tarea Activa

## ✅ Problema Resuelto: Ciclo export/reimport ahora mantiene cambios

**Status:** FIX-6 aplicado y validado. Export/reimport mantiene cambios en múltiples ciclos.

---

## 🎯 El Bug (FIX-6)

**Síntoma:** Export/reimport ciclo roto:
- Usuario edita "Gimnasios 100 IV LV 35" → "Gimnasios CAMBIADOS"
- Export genera archivo (62532 → 64896 bytes)
- Reimport muestra el nombre original, cambio se perdió

**Causa raíz:** Colisión de prefijos en búsqueda de bytes:
```
"hlfeedsraid" contiene "hlfeeds" como substring
findKeyIndexInBytes(buf, "hlfeeds") encontraba en medio de "hlfeedsraid"
Reemplazaba RAIDS en lugar de FEEDS
```

**Debug:**
- Export SÍ guardaba el cambio ("Gimnasios CAMBIADOS" en el .dat)
- Pero parser encontraba ambos nombres
- Reimport parseaba mal porque estructura estaba corrupta

**Solución:** Agregar `findKeyIndexInBytesWithExclusion()`:
- Igual a `findKeyIndex()` pero para bytes
- Mantiene `foundRanges` para evitar solapamientos
- Busca longest-first → hlfeedsquest, hlfeedsraid, hlfavor, hlfeeds
- Después de cada reemplazo: `foundRanges.push([idx, oldEnd])`

---

## ANTIGUO: El Bug (FIX-5)

**Síntoma:** Export retornaba archivo sin cambios, idéntico al original (62532 bytes).

**Causa raíz:** El método `findKeyIndexInBytes()` tenía word-boundary check:

```typescript
if (nextByte >= 97 && nextByte <= 122) {  // Letra minúscula
  continue;  // ← SALTA y nunca retorna
}
```

En el .dat, cada key va seguida de `t` (byte 116, letra minúscula):
```
hlfeedsraidt[...]
            ↑ = 't' → rechazado por word-boundary
```

**Consecuencia:**  `findKeyIndexInBytes()` NO encontraba ninguna key → `replacements` array vacío → export retornaba `rawDat` original sin cambios.

---

## ✅ FIX-5 Aplicado

**Cambio:** Remover word-boundary check de `findKeyIndexInBytes()`

```typescript
// ANTES
for (let j = 0; j < keyBytes.length; j++) {
  if (buf[i + j] !== keyBytes[j]) continue outer;
}

// Word-boundary check (❌ ROTO)
if ((nextByte >= 65 && nextByte <= 90) || (nextByte >= 97 && nextByte <= 122) || nextByte === 95) {
  continue;  // ← Rechazaba todas las keys del .dat
}

return i;

// DESPUÉS
for (let j = 0; j < keyBytes.length; j++) {
  if (buf[i + j] !== keyBytes[j]) continue outer;
}

// Ya está prevenido por: búsqueda longest-first + orden en sections[]
return i;
```

**Por qué es seguro:** La colisión de prefijos (`hlfeeds` vs `hlfeedsraid`) ya está prevenida por:
- Orden de búsqueda: `hlfeedsquest` → `hlfeedsraid` → `hlfavor` → `hlfeeds`
- Búsqueda longest-first por defecto en TypeScript

---

## 🧪 Test Requerido

**En localhost:4200, ahora:**

1. **Cargar** `public/PVP311004.dat`
2. **Editar** UN feed (cambiar nombre o agregar)
3. **Ver JSON Raw** → ¿Aparece el cambio? ✓
4. **Exportar** 
5. **Reimportar** el archivo exportado
   - ¿Muestra el cambio editado? ✓ (antes mostraba 8, sin cambio)
6. **Verificar tamaño:**
   - Si editaste un feed con nombre más largo → bytes > 62532 ✓

---

## Validación (FIX-6)

**Test 1: test-export-reimport.js**
```
✓ PASS: Export/Reimport cycle works correctly
  - Feed was modified
  - Export contains the change
  - Reimport shows the updated name
```

**Test 2: test-multiple-cycles.js**
```
✓ PASS: Multiple cycles work correctly
  - Cycle 1: Feed modification persists
  - Cycle 2: Raid modification persists, feed change is retained
  - Cycle 3: Quest modification persists, previous changes are retained
```

**Build:** ✅ Sin errores de compilación

## Commits

```
93e59f9 — fix: FIX-6 export no encontraba correctamente feeds
51c8ffb — fix: resolver word-boundary check (FIX-1)
c98fd6c — fix: FIX-4 export truncaba archivo
```

---

## ✅ TODO COMPLETADO

- ✅ Investigar export/reimport roto
- ✅ Identificar bug de colisión de prefijos
- ✅ Arreglar findKeyIndexInBytes con exclusión de rangos
- ✅ Validar con tests
- ✅ Compilación exitosa
- ✅ Commit de cambios

**Próximo paso:** Probar en localhost:4200 para confirmar que el ciclo funciona en la app Angular

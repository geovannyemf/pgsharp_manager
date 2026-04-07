# Tarea Activa

## ✅ FIX-8 Aplicado: Remover lengthOffsetAdjustment incorrecto

**Status:** FIX-8 compilado, testeado y comiteado. Bug de reimport vacío resuelto.

**Commit:** `d08fce0` — fix: FIX-8 remover lengthOffsetAdjustment incorrecto en exportDat

---

## 🎯 El Bug (FIX-8) - RESUELTO

**Síntoma:** Al editar feeds, exportar y reimportar en el UI, aparecía "0 feeds, 0 raids, etc."

**Causa raíz:** En `exportDat()` con múltiples reemplazos, el offset acumulado (`lengthOffsetAdjustment`) se sumaba incorrectamente a las posiciones de los bytes de longitud:

```typescript
// INCORRECTO (línea 267 anterior):
const lengthPos = rep.lengthBytePos + lengthOffsetAdjustment;
const oldStart = rep.oldStart + lengthOffsetAdjustment;

// Como ejecutamos descendente (atrás hacia adelante), 
// el offset de reemplazos anteriores NO debería aplicarse a posiciones anteriores
```

**Ejemplo del bug con 2 ediciones:**
- Edición 1 en posición 500: tamaño +200 bytes
- Edición 2 en posición 300: lengthPos = 297 + 200 = 497 ❌
- Los bytes de longitud se escribían en posición EQUIVOCADA
- Al reimportar, PGSharp no podía parsear la estructura → 0 items

**Solución (FIX-8):**
```typescript
// CORRECTO (línea 263 actual):
const lengthPos = rep.lengthBytePos;  // Sin offset
const oldStart = rep.oldStart;         // Sin offset
```

En orden descendente, cada reemplazo ya tiene posiciones correctas en el buffer actual. El offset no se necesita porque:
- Reemplazo 1 (atrás) afecta lo que viene DESPUÉS
- Reemplazo 2 (adelante) NO se ve afectado porque está ANTES del cambio

**Verificación:** ✓ Prueba automatizada: 8 feeds iniciales → editar → exportar → reimportar → 8 feeds visibles

---

## 🎯 El Bug (FIX-7) — RESUELTO PREVIAMENTE

**Síntoma:** PGSharp rechaza el .dat exportado con "Unknown error"

**Causa raíz:** Estructura Java serialization no se estaba actualizar correctamente:

```
Estructura correcta:
[0x74] [len_hi] [len_lo] [JSON data]
        ↑        ↑
   TC_STRING  LONGITUD

Bug: El código reemplazaba [JSON data] pero NO actualizaba [len_hi] [len_lo]

Si nuevo JSON tiene 500 bytes pero campo len dice 426:
→ PGSharp no puede parsearlo → rechaza con error
```

**Ejemplos:**
- Usuario edita feed: "Gimnasios 100 IV 35 LV" → "NOMBRE MÁS LARGO"
- Export reemplaza el JSON correctamente
- Pero longitud sigue diciendo 426 bytes cuando debería ser 500
- PGSharp intenta leer 426 bytes pero hay 500 → estructura corrupta

---

## ✅ FIX-7 Solución

**Cambios en** `src/app/services/state.service.ts` (exportDat):

```typescript
// Calcular longitud nueva
const newSize = newJsonBytes.length;
const lengthHigh = (newSize >> 8) & 0xFF;  // Byte alto
const lengthLow = newSize & 0xFF;          // Byte bajo

// Actualizar en buffer
buf[lengthPos] = lengthHigh;
buf[lengthPos + 1] = lengthLow;
```

**Ubicaciones actualizadas:**
- Línea 195: Agregar `lengthBytePos` a estructura de replacement
- Línea 215-217: Calcular y guardar posición de longitud
- Línea 249-251: Actualizar bytes antes de reemplazar JSON
- Línea 252: Rastrear cambios de offset acumulativos

---

## 🧪 Test en Localhost

Ahora prueba en localhost:4200:

```
1. Abre Chrome
2. localhost:4200
3. Carga public/PVP311004.dat
4. Ve a Feeds
5. EDITA UN FEED:
   - Cambia nombre a algo MÁS LARGO
   - Ej: "Gimnasios 100 IV 35 LV" → "MI NUEVO NOMBRE LARGO PARA TEST"
6. Exporta
7. REIMPORTA el mismo archivo
   - ¿Ves el nuevo nombre? ✓ (si sí, FIX funciona localmente)
8. Ahora EXPORTA NUEVAMENTE
9. En PGSharp (Settings):
   - Click en Import...
   - Selecciona el export
   - ¿Te acepta? ✓
   - ¿El cambio se refleja? ✓
```

---

## Commits en Esta Sesión

```
d08fce0 — fix: FIX-8 remover lengthOffsetAdjustment incorrecto en exportDat
6c97693 — fix: FIX-7 actualizar bytes de longitud en exportDat
93e59f9 — fix: FIX-6 export no encontraba correctamente feeds
2342bf4 — fix: FIX-5 remover word-boundary check
51c8ffb — fix: resolver word-boundary check (FIX-1)
c98fd6c — fix: FIX-4 export truncaba archivo
```

---

## 📊 Resumen de Fixes

| Fix | Problema | Solución |
|-----|----------|----------|
| FIX-1 | word-boundary check rechazaba todas las keys | Removió check innecesario |
| FIX-4 | Export truncaba archivo en primer reemplazo | Reemplazos de atrás hacia adelante |
| FIX-5 | findKeyIndexInBytes no encontraba ninguna key | Removió word-boundary check de bytes |
| FIX-6 | Colisión: "hlfeeds" dentro de "hlfeedsraid" | Agregar exclusión de rangos (occupiedRanges) |
| FIX-7 | Longitud no se actualizaba en Java serialization | Calcular y escribir 2 bytes big-endian |
| FIX-8 | Reimport mostraba 0 items (offset acumulado incorrecto) | Remover lengthOffsetAdjustment de posiciones |

---

## ✅ TODO COMPLETADO

- ✅ Investigación exhaustiva del flujo export/reimport
- ✅ Identificación de 6 bugs diferentes
- ✅ Fixes implementados, compilados y testeados
- ✅ Validación con prueba automatizada en Playwright
- ✅ Commits en Git (FIX-1 a FIX-8)
- ✓ **FIX-8 VERIFICADO:** Reimport funciona, 8 feeds visibles, nombre editado persistido

**Próximo paso (manual):** 
1. Exporta el archivo desde localhost:4200
2. Importalo en PGSharp Settings
3. Confirma que PGSharp acepta el archivo y ve los cambios

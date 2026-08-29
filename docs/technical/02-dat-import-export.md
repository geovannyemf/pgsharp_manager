# Guía: Importar, Editar y Re-importar el .dat sin errores

Este documento concentra todo lo aprendido durante la investigación y los 8 fixes aplicados al parser. Es la referencia definitiva para entender **por qué el flujo funciona** y qué condiciones deben cumplirse.

---

## El problema original

El archivo `.dat` de PGSharp es una **serialización Java binaria** que contiene un `HashMap<String, String>`. Los valores del mapa son JSON en texto plano. La app Angular necesita:

1. Leer ese binario y extraer los JSON
2. Permitir editar los datos en el UI
3. Reemplazar los JSON en el binario original y devolver un `.dat` válido para PGSharp

Cada paso tiene trampas que descubrimos en la práctica.

---

## Estructura real del archivo .dat

```
[Magic: AC ED 00 05]  ← Java serialization header
...bytes binarios...
[0x74] [len_hi] [len_lo] "hlfeedsquest" [0x74] [len_hi] [len_lo] [JSON array]
...bytes binarios...
[0x74] [len_hi] [len_lo] "hlfeedsraid"  [0x74] [len_hi] [len_lo] [JSON array]
...bytes binarios...
[0x74] [len_hi] [len_lo] "hlfavor"      [0x74] [len_hi] [len_lo] [JSON array]
...bytes binarios...
[0x74] [len_hi] [len_lo] "hlfeeds"      [0x74] [len_hi] [len_lo] [JSON array]
...bytes binarios...
```

Donde:
- `0x74` = **TC_STRING** (marcador de tipo Java)
- `[len_hi][len_lo]` = longitud de la cadena siguiente, big-endian (2 bytes)
- La **key** es la cadena de texto
- Inmediatamente después viene `[0x74][len_hi][len_lo]` para el **valor** JSON

---

## Paso 1: Importar el .dat (parseDat)

### Cómo funciona

```
parseDat(Uint8Array)
  ↓
TextDecoder.decode() → string UTF-8 (errores ignorados)
  ↓
Para cada key [hlfeedsquest, hlfeedsraid, hlfavor, hlfeeds]:
  findKeyIndex(text, key, occupiedRanges)  → posición en el string
  findJsonStart(after)                     → primer '[' o '{' en 50 chars
  findJsonEnd(js, openChar)               → cierra brackets contando profundidad
  JSON.parse()                             → array de objetos
  occupiedRanges.push([inicio, fin])       → bloquear para siguientes búsquedas
```

### Regla crítica: orden longest-first

Las keys **deben buscarse en este orden** para evitar que `hlfeeds` se encuentre dentro de `hlfeedsraid` o `hlfeedsquest`:

```
1. hlfeedsquest  (13 chars)
2. hlfeedsraid   (11 chars)
3. hlfavor       (7 chars)
4. hlfeeds       (7 chars)   ← tiene que ir ÚLTIMO
```

Al buscar `hlfeedsquest` y `hlfeedsraid` primero, sus rangos quedan bloqueados en `occupiedRanges`. Cuando llegamos a `hlfeeds`, el parser salta cualquier posición que caiga dentro de un rango ya ocupado.

### Bug pasado (FIX-1)

Se agregó un word-boundary check que hacía que el parser rechazara TODAS las keys porque el carácter siguiente a la key en el binario no es una letra — es `0x74` (byte del TC_STRING). Ese check fue removido; la colisión se previene exclusivamente con `occupiedRanges`.

---

## Paso 2: Editar en el UI

El UI modifica el estado en memoria a través de `StateService`. Cada cambio llama a `saveLocal()` y persiste en `localStorage['pgsharp_mgr']`.

El `rawDat` (el binario original) también se persiste en localStorage como Base64. Esto permite exportar aunque el usuario cierre y vuelva a abrir el navegador sin necesidad de recargar el archivo.

**Condición necesaria:** El `rawDat` original **siempre debe estar cargado** antes de exportar. La app lo lee de localStorage automáticamente.

---

## Paso 3: Exportar el .dat (exportDat)

### El flujo correcto

```
exportDat()
  ↓
FASE 1 — Encontrar TODAS las secciones en el buffer ORIGINAL
  Para cada key [hlfeedsquest, hlfeedsraid, hlfavor, hlfeeds]:
    findKeyIndexInBytesWithExclusion()  → posición en Uint8Array (bytes reales)
    Buscar primer 91('[') o 123('{') en los 50 bytes siguientes
    Contar brackets para encontrar el fin del JSON
    Guardar: { idx, oldStart, oldEnd, newJsonBytes, lengthBytePos }
    occupiedRanges.push([idx, oldEnd])
  ↓
FASE 2 — Reemplazar de atrás hacia adelante
  Ordenar replacements por oldStart DESCENDENTE
  Para cada replacement:
    Actualizar [len_hi][len_lo] en buf[lengthBytePos] y buf[lengthBytePos+1]
    Construir nuevo buffer: [antes] + [newJSON] + [después]
```

### Por qué buscar en BYTES y no en string (FIX-3)

El archivo contiene bytes binarios que no son UTF-8 válidos. `TextDecoder` los convierte a `\uFFFD` (1 char cada uno), pero eso puede desalinear los offsets:

```
Buffer:    ... 0xFF 0xFE 0x74 'h' 'l' 'f' 'e' 'e' 'd' 's' ...
Offset:    100  101  102  103  104 105 106 107 108 109 110

TextDecoder: "...??th lfeeds..."
String idx: 100  101  102 103  104 ...
```

Si hay más bytes inválidos antes de la key, el índice en el string ≠ índice en el buffer. Buscar directamente en bytes garantiza offsets exactos.

### Por qué reemplazar de ATRÁS hacia ADELANTE (FIX-4)

Cuando reemplazamos una sección y el JSON nuevo es más grande o más pequeño, el buffer cambia de tamaño. Si reemplazamos de adelante hacia atrás, los índices de las secciones siguientes se desplazan y apuntan al lugar equivocado.

Al hacerlo de atrás hacia adelante, cada reemplazo solo afecta lo que ya procesamos; los índices de las secciones pendientes (que están más adelante en el buffer original) siguen siendo válidos.

### Por qué NO se debe acumular el offset (FIX-8)

Este fue el bug más sutil. El código tenía:

```typescript
const lengthPos = rep.lengthBytePos + lengthOffsetAdjustment;
const oldStart = rep.oldStart + lengthOffsetAdjustment;
```

La idea era ajustar posiciones si el buffer creció. Pero en **orden descendente**, cada iteración opera sobre el buffer ya modificado de los pasos anteriores. Como los reemplazos anteriores están en posiciones **más altas** del buffer (atrás), las posiciones de los reemplazos actuales (adelante) **no se ven afectadas** por esos cambios.

El resultado de sumar el offset era escribir los bytes de longitud en una posición incorrecta, lo que corrompía la estructura para PGSharp.

**Regla:** En orden descendente, usar las posiciones originales sin ajuste. El buffer actual ya tiene las posiciones correctas.

### Cálculo de los bytes de longitud (FIX-7)

Cada JSON en el .dat tiene 2 bytes de longitud big-endian inmediatamente antes:

```
Posición: [idx_key + len(key) + 1]  → byte alto (len_hi)
Posición: [idx_key + len(key) + 2]  → byte bajo (len_lo)
```

El `+1` salta el byte `0x74` (TC_STRING marker) que está entre la key y su longitud.

```typescript
const lengthBytePos = idx + keyBytes.length + 1;
// ...
buf[lengthBytePos]     = (newSize >> 8) & 0xFF;  // len_hi
buf[lengthBytePos + 1] = newSize & 0xFF;          // len_lo
```

Si esta actualización no se hace, PGSharp rechaza el archivo con "Unknown error" porque la longitud declarada no coincide con los bytes reales del JSON.

---

## Checklist de validación

Antes de dar por válido cualquier cambio al parser o exportación:

```
IMPORTACIÓN
✓ 8 feeds cargados en Feeds (no aparecen quests como "Venuzaur 10km")
✓ 3 raids cargados en Raids
✓ 10 quests cargados en Quests
✓ 14 favoritos cargados en Favs

EDICIÓN
✓ Se puede cambiar el nombre de un feed
✓ El cambio se ve en el UI inmediatamente
✓ Al recargar el navegador (sin volver a cargar el .dat), los cambios persisten

EXPORTACIÓN Y REIMPORT EN UI
✓ Exportar → guardar archivo
✓ Importar el archivo exportado en la misma app
✓ Se muestran los mismos datos (no 0 items)
✓ El feed editado tiene el nombre nuevo

IMPORTACIÓN EN PGSHARP
✓ PGSharp acepta el archivo (no da "Unknown error")
✓ El cambio editado es visible en PGSharp
```

---

## Errores comunes y su causa

| Síntoma | Causa probable |
|---------|---------------|
| 0 feeds después de reimport | FIX-8: offset acumulado incorrecto en múltiples reemplazos |
| "Unknown error" en PGSharp | FIX-7: bytes de longitud big-endian no actualizados |
| "Unknown error" en PGSharp (busqueda manual) | FIX-9: `findKeyIndexInBytesWithExclusion` encontraba `hlfavor` dentro del JSON de raids (falso positivo). Fix: verificar `buf[idx + keyLen] === 0x74` antes de aceptar match |
| Archivo exportado más corto de lo esperado | FIX-4: reemplazos en orden incorrecto (adelante→atrás) |
| Feeds contienen quests (ej: "Venuzaur 10km") | FIX-1/5: word-boundary check activo en findKeyIndex |
| Export solo tiene 1 sección, las demás vacías | FIX-6: colisión "hlfeeds" dentro de "hlfeedsraid" |
| No puedo exportar sin recargar el .dat | FIX-2: rawDat no persistía en localStorage |

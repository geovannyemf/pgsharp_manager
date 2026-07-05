# Análisis del Parser Actual — Cómo lee el .dat

Comparación entre lo que el código espera vs lo que el archivo contiene realmente.

---

## Cómo el parser actual funciona

Código en [state.service.ts:parseDat](../src/app/services/state.service.ts#L124-L153):

```typescript
parseDat(data: Uint8Array) {
  // 1. Decodificar bytes a string UTF-8 (ignora bytes inválidos)
  const text = new TextDecoder('utf-8', { fatal: false }).decode(data);
  
  // 2. Para cada key, en orden específico
  const sections = [
    { key: 'hlfeedsquest', field: 'quests' },
    { key: 'hlfeedsraid',  field: 'raids' },
    { key: 'hlfavor',      field: 'favs' },
    { key: 'hlfeeds',      field: 'feeds' },
  ];
  
  // 3. Para cada key:
  //    a. findKeyIndex() → text.indexOf(key) salteando rangos bloqueados
  //    b. findJsonStart() → busca '[' o '{' en los 50 chars siguientes
  //    c. findJsonEnd()   → cuenta brackets hasta cerrar
  //    d. JSON.parse() del substring
  //    e. Registrar rango [inicio, fin] para bloquear futuros matches
}
```

---

## Problema 1: Offsets texto ≠ offsets bytes

### Lo que pasa

```
bytes: 0000...9800[h][l][f][e][e][d][s][r][a][i][d]
       └─ 9800 en buffer

text después TextDecoder: "...Ⓕ..." (bytes inválidos = Ⓕ = \uFFFD)
       └─ findKeyIndex('hlfeedsraid') devuelve posición ~9796 (4 chars menos)
```

El decodificador convierte bytes no-UTF8 a caracteres `\uFFFD` (1 char cada uno), pero puede comprimir o expandir la cadena si hay secuencias UTF-8 válidas de múltiples bytes.

**Síntoma**: cuando luego intenta reemplazar en `exportDat()`, los offsets están desalineados → corrompe el buffer.

### Solución

Buscar siempre **en el buffer de bytes**, no en el string decodificado:

```typescript
private findKeyIndexInBytes(bytes: Uint8Array, keyStr: string): number {
  const keyBytes = new TextEncoder().encode(keyStr);
  let pos = 0;
  while (pos < bytes.length) {
    const idx = bytes.indexOf(keyBytes[0], pos);
    if (idx === -1) return -1;
    // Verificar que los siguientes bytes coinciden
    let match = true;
    for (let i = 0; i < keyBytes.length; i++) {
      if (bytes[idx + i] !== keyBytes[i]) { match = false; break; }
    }
    if (match) return idx;
    pos = idx + 1;
  }
  return -1;
}
```

---

## Problema 2: Colisión de keys y rangos ocupados

### Lo que pasa

Orden de búsqueda actual:

```
1. hlfeedsquest (13 chars)
   → Encontrado en byte 16757 ✓
   → Rango registrado: [16757, 16757+13+...] bloqueado

2. hlfeedsraid (11 chars)
   → Encontrado en byte 9800 ✓
   → Rango registrado: [9800, 9800+11+...] bloqueado

3. hlfavor (7 chars)
   → Encontrado en byte 15558 ✓
   → Rango registrado: [15558, 15558+7+...] bloqueado

4. hlfeeds (7 chars)
   → findKeyIndex busca 'hlfeeds'
   → Encuentra en byte 9800 (DENTRO de 'hlfeedsraid' que es 'hlfeeds' + 'raid')
   → ¿Está en rango bloqueado [9800, ~9811]? SÍ ✓
   → Sigue buscando...
   → Encuentra en byte 16757 (DENTRO de 'hlfeedsquest')
   → ¿Está en rango bloqueado [16757, ~16770]? SÍ ✓
   → Sigue buscando...
   → Encuentra en byte 17730 (REAL, no bloqueado) ✓
```

**Esto funciona correctamente** cuando todas las keys anteriores se encuentran. Pero si `hlfeedsquest` o `hlfeedsraid` no se encuentran, los rangos no se registran y el siguiente `hlfeeds` mata los datos.

### Cuándo falla

Si un archivo `.dat` tiene una estructura diferente donde falta `hlfeedsquest`:

```
hlfeedsraid [JSON raids]
hlfavor [JSON favs]
hlfeeds [JSON feeds]  ← No hay hlfeedsquest antes
```

Entonces:
1. `hlfeedsquest` → no encontrado
2. `hlfeedsraid` → encontrado ✓, rango bloqueado
3. `hlfavor` → encontrado ✓, rango bloqueado
4. `hlfeeds` → **primera búsqueda encuentra byte 9800 (dentro de hlfeedsraid)**
   - Está en rango bloqueado [9800, ...] → sigue
   - Segunda búsqueda encuentra byte 17730 ✓ (real) → usa este

Funciona por suerte. Pero si el orden es diferente o `hlfeedsraid` viene después, falla.

### Solución verdadera

Usar **word-boundary check**: validar que el carácter **después** de la key no sea una letra:

```typescript
// En findKeyIndex, después de encontrar idx:
const nextChar = text[idx + key.length];
const isPartOfLongerWord = /[a-zA-Z]/.test(nextChar || '');
if (isPartOfLongerWord) {
  start = idx + 1; // seguir buscando
  continue;
}
```

Esto garantiza que `hlfeeds` + `raid` ≠ `hlfeeds` real.

---

## Problema 3: Bug en BUG-02 (rawDat no persiste)

### Lo que pasa

En `setRawDat()`:

```typescript
setRawDat(dat: Uint8Array) { 
  this._state.update(s => ({ ...s, rawDat: dat })); 
  // NO LLAMA A saveLocal()
}
```

Y `saveLocal()` tampoco persiste `rawDat`:

```typescript
saveLocal() {
  const s = this._state();
  localStorage.setItem('pgsharp_mgr', JSON.stringify({ 
    favs: s.favs, feeds: s.feeds, raids: s.raids, quests: s.quests
    // rawDat NO está aquí
  }));
}
```

### Síntoma

1. Usuario carga `.dat` → `rawDat` queda en memoria
2. Usuario cierra pestaña
3. Usuario abre pestaña → `rawDat` es `null`
4. Usuario intenta exportar → "Carga primero un .dat original"

### Solución

```typescript
setRawDat(dat: Uint8Array) { 
  this._state.update(s => ({ ...s, rawDat: dat }));
  this.saveLocal(); // ← Agregar esto
}

saveLocal() {
  const s = this._state();
  const data = { 
    favs: s.favs, feeds: s.feeds, raids: s.raids, quests: s.quests
  };
  
  // Persistir rawDat como Base64 (Uint8Array no es serializable a JSON)
  if (s.rawDat) {
    let binary = '';
    const chunk = 65536;
    for (let i = 0; i < s.rawDat.length; i += chunk) {
      binary += String.fromCharCode(...s.rawDat.slice(i, i + chunk));
    }
    data.rawDat = btoa(binary);
  }
  
  localStorage.setItem('pgsharp_mgr', JSON.stringify(data));
}

loadLocal() {
  // ...
  if (p.rawDat) {
    const binaryString = atob(p.rawDat);
    rawDat = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      rawDat[i] = binaryString.charCodeAt(i);
    }
  }
  // ...
}
```

---

## Problema 4: BUG-01 manifestándose

### El síntoma reportado

"En Feeds aparece 'Venuzaur 10km' que es una investigación de Mega Energía"

### La causa

Según el diccionario real (`dat-dictionary.md`):
- `hlfeeds` contiene 8 feeds correctos (Gimnasios 100IV, Megas 100IV, Riolu, Mimikyu...)
- `hlfeedsquest` contiene 10 quests, siendo el primero "Venuzaur 10 km"

**Si aparece Venuzaur en Feeds, significa que el parser está leyendo `hlfeedsquest` cuando debería leer `hlfeeds`.**

### Por qué sucede

Sin hacer word-boundary check, cuando busca `hlfeeds`:

```
Primer indexOf('hlfeeds') en el string decodificado
  → Puede encontrarse en byte 9800 (hlfeedsraid) o 16757 (hlfeedsquest)
  → Si se ignora el rango de raid, sigue buscando...
  → Encuentra en 16757 (hlfeedsquest) ← Lee quests como feeds
  → Solo si sigue buscando, llega a 17730 (el real)
```

Pero según el código, **debería** registrar el rango de quest y saltar. Esto sugiere que hay un bug en cómo se calculan los rangos.

### Verificación necesaria

```
¿Cuántos bytes lee findJsonEnd() desde hlfeedsquest?
  Inicio: byte 16757 + 13 (key) + 3 (prefijo) = 16773
  El JSON es: [{"r_type":12,"r_i":3,...},...]
  Fin esperado: búsqueda de ']' final
  
¿Se registra el rango completo en foundRanges?
```

---

## Plan de reparación (en orden de importancia)

### 1. Agregar Word-Boundary Check (crítico)

Modificar `findKeyIndex()` para validar que el siguiente carácter después de la key no sea letra:

```typescript
private findKeyIndex(text: string, key: string, occupiedRanges: [number, number][]): number {
  let start = 0;
  while (true) {
    const idx = text.indexOf(key, start);
    if (idx === -1) return -1;
    const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
    if (!occupied) {
      // NEW: Validar que no sea prefijo de palabra más larga
      const nextChar = text[idx + key.length];
      if (nextChar && /[a-zA-Z_]/.test(nextChar)) {
        start = idx + 1;
        continue;
      }
      return idx;
    }
    start = idx + 1;
  }
}
```

### 2. Persistir rawDat (crítico para BUG-02)

Habilitar persistencia en localStorage con Base64.

### 3. Buscar en bytes, no en string (recomendado)

Para `exportDat()`, buscar directamente en el buffer Uint8Array para evitar problemas de offset.

### 4. Validar con el .dat real

Una vez parcheado, probar que:
- ✅ Los 3 raids se cargan correctamente
- ✅ Los 14 favs se cargan correctamente
- ✅ Los 10 quests se cargan correctamente
- ✅ Los 8 feeds se cargan correctamente (sin Venuzaur)

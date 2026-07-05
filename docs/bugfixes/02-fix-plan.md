# Plan de Acción — Arreglar BUG-01 y BUG-02

Basado en el análisis detallado del archivo `public/PVP311004.dat` (ver [parser-analysis.md](parser-analysis.md)).

---

## BUG-01: Feeds mostrados con datos de Quests

**Síntoma:** "Venuzaur 10km" (investigación) aparece en la sección Feeds Pokémon

**Causa raíz:** `findKeyIndex('hlfeeds')` encuentra la key dentro de `hlfeedsquest` (que es `hlfeeds` + `quest`) porque no hay validación de límite de palabra

**Severidad:** CRÍTICA — Datos completamente mezclados

---

## BUG-02: rawDat no persiste entre sesiones

**Síntoma:** Cada vez que cierro y abro el navegador, pierdo el .dat cargado

**Causa raíz:** `setRawDat()` no llama a `saveLocal()`, y `saveLocal()` no almacena rawDat

**Severidad:** ALTA — Fuerza recargar el .dat cada sesión

---

## Fix 1: Agregar Word-Boundary Check a `findKeyIndex`

**Archivo:** [src/app/services/state.service.ts](../src/app/services/state.service.ts#L187-L202)

**Cambio mínimo:**

```typescript
private findKeyIndex(text: string, key: string, occupiedRanges: [number, number][]): number {
  let start = 0;
  while (true) {
    const idx = text.indexOf(key, start);
    if (idx === -1) return -1;
    const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
    if (!occupied) {
      // ✨ NUEVO: Validar que no sea prefijo de palabra más larga
      const nextChar = text[idx + key.length];
      const isWordContinuation = nextChar !== undefined && /[a-zA-Z_]/.test(nextChar);
      if (!isWordContinuation) return idx;
    }
    start = idx + 1;
  }
}
```

**Por qué funciona:**
- `hlfeeds` + `quest` → nextChar = 'q' → isWordContinuation = true → continúa buscando ✓
- `hlfeeds` + `raid` → nextChar = 'r' → isWordContinuation = true → continúa buscando ✓
- `hlfeeds` + `[` (real) → nextChar = '[' → isWordContinuation = false → retorna ✓

**Testing post-fix:**
```
Cargar PVP311004.dat → Feeds debe tener 8 elementos (sin Venuzaur)
```

---

## Fix 2: Persistir rawDat en localStorage

**Archivo:** [src/app/services/state.service.ts](../src/app/services/state.service.ts#L71-L88)

### 2a. Modificar `setRawDat()` para guardar

```typescript
setRawDat(dat: Uint8Array) { 
  this._state.update(s => ({ ...s, rawDat: dat })); 
  this.saveLocal();  // ← Agregar
}
```

### 2b. Modificar `saveLocal()` para codificar rawDat

```typescript
saveLocal() {
  try {
    const s = this._state();
    const data: any = { favs: s.favs, feeds: s.feeds, raids: s.raids, quests: s.quests };
    
    // Persistir rawDat como Base64 (en chunks para evitar stack overflow)
    if (s.rawDat) {
      let binary = '';
      const chunk = 65536;
      for (let i = 0; i < s.rawDat.length; i += chunk) {
        binary += String.fromCharCode(...s.rawDat.slice(i, i + chunk));
      }
      data.rawDat = btoa(binary);
    }
    
    localStorage.setItem('pgsharp_mgr', JSON.stringify(data));
  } catch {}
}
```

### 2c. Modificar `loadLocal()` para decodificar rawDat

```typescript
loadLocal() {
  try {
    const raw = localStorage.getItem('pgsharp_mgr');
    if (raw) {
      const p = JSON.parse(raw);
      let rawDat: Uint8Array | null = null;
      
      // Decodificar rawDat desde Base64
      if (p.rawDat) {
        try {
          const binaryString = atob(p.rawDat);
          rawDat = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            rawDat[i] = binaryString.charCodeAt(i);
          }
        } catch {
          rawDat = null;  // Si se corrompe, ignora
        }
      }
      
      this._state.update(s => ({ ...s, favs: p.favs || [], feeds: p.feeds || [], raids: p.raids || [], quests: p.quests || [], rawDat }));
    }
  } catch {
    localStorage.removeItem('pgsharp_mgr');  // Limpiar si se corrompe
  }
}
```

**Testing post-fix:**
```
1. Cargar PVP311004.dat
2. F5 (recargar página)
3. "Exportar .dat" debe funcionar sin pedir cargar el archivo
4. Comparar bytes del .dat exportado con el original
```

---

## Fix 3 (Opcional): Mejorar exportDat() para buscar en bytes

**Archivo:** [src/app/services/state.service.ts](../src/app/services/state.service.ts#L155-L185)

**Por qué:** Evita problemas de offset entre string decodificado y buffer original

**Implementación:** Crear método auxiliar que busque keys en el buffer Uint8Array en lugar de en el string:

```typescript
private findKeyIndexInBytes(bytes: Uint8Array, keyStr: string): number {
  const keyBytes = new TextEncoder().encode(keyStr);
  let pos = 0;
  
  while (pos <= bytes.length - keyBytes.length) {
    // Buscar el primer byte de la key
    let matchIdx = -1;
    for (let i = pos; i <= bytes.length - keyBytes.length; i++) {
      if (bytes[i] === keyBytes[0]) {
        matchIdx = i;
        break;
      }
    }
    if (matchIdx === -1) return -1;
    
    // Verificar que todos los bytes siguientes coinciden
    let match = true;
    for (let i = 1; i < keyBytes.length; i++) {
      if (bytes[matchIdx + i] !== keyBytes[i]) {
        match = false;
        break;
      }
    }
    
    if (match) return matchIdx;
    pos = matchIdx + 1;
  }
  return -1;
}
```

**Cuándo activar:** Solo si después del Fix 1 aún hay problemas de offset en exportDat()

---

## Checklist de validación

Después de aplicar los fixes, verificar:

- [ ] **Carga del .dat** → Los 35 elementos (3+14+10+8) se cargan correctamente
  - [ ] 3 raids en la sección Raids
  - [ ] 14 favoritos en la sección Favs
  - [ ] 10 quests en la sección Misiones
  - [ ] 8 feeds en la sección Feeds (NO contiene "Venuzaur")

- [ ] **Edición y persistencia** → Editamos un feed, recargamos página, cambio persiste

- [ ] **Exportación** → Exportamos .dat, lo comparamos con el original
  - [ ] Bytes del archivo son idénticos si no se edita nada
  - [ ] Si se edita 1 feed, solo cambia esa sección, resto igual

- [ ] **rawDat persiste** → Sin cargar .dat, podemos aún exportar (en sesión 2)

---

## Orden recomendado de aplicación

1. **Primero Fix 1** (word-boundary check) — más simple, menor riesgo
2. **Luego Fix 2** (rawDat persistence) — independiente de Fix 1
3. **Finalmente Fix 3** (buscar en bytes) — solo si hay residuos

**Ramas git:**
- `feature/fix-dat-parser` — rama actual, hace los 3 fixes
- PR → `main` cuando todos pasen validación

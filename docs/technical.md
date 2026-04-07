# Datos Técnicos — Cómo funciona

## Parseo del archivo .dat

El `.dat` de PGSharp es un archivo binario propietario que embebe secciones JSON identificadas por claves de texto plano.

### Algoritmo de parseo (`parseDat`)

```
1. Decodificar Uint8Array → string con TextDecoder('utf-8', {fatal: false})
   (fatal: false para ignorar bytes inválidos en la parte binaria)

2. Para cada sección (orden: hlfeedsquest, hlfeedsraid, hlfavor, hlfeeds):
   a. findKeyIndex(text, key, foundRanges)
      → text.indexOf(key) salteando rangos ya ocupados
   b. Desde la posición encontrada + len(key), buscar el primer '[' o '{'
      en una ventana de 50 caracteres (findJsonStart)
      → Los bytes entre la key y el JSON son datos binarios del .dat
   c. Desde ese '[' o '{', recorrer char a char contando profundidad
      de brackets para encontrar el cierre (findJsonEnd)
   d. JSON.parse() del substring resultante
   e. Registrar el rango [inicio, fin] en foundRanges para no reusar

3. _state.update({ rawDat: data, ...parsed_sections })
```

### Por qué se buscan las claves en orden largo → corto

`hlfeeds` es prefijo de `hlfeedsraid` y `hlfeedsquest`. Si se busca `hlfeeds` primero, `indexOf` lo encontraría dentro de `hlfeedsquest`, leyendo datos de misiones como si fueran feeds de pokémon.

Al procesar `hlfeedsquest` y `hlfeedsraid` primero, sus rangos quedan en `foundRanges`. Cuando después se busca `hlfeeds`, el primer match (dentro de `hlfeedsquest`) está bloqueado, y `indexOf` sigue buscando hasta encontrar el `hlfeeds` real.

**Bug conocido**: si el archivo no contiene `hlfeedsquest` (el match inicial falla), el rango no se registra y `hlfeeds` puede picar dentro del texto de `hlfeedsquest`. Ver BUG-01 en backlog.

---

## Exportación del archivo .dat

### Algoritmo de exportación (`exportDat`)

```
Para cada sección (mismo orden largo → corto):
  1. Decodificar el buffer actual a texto
  2. Localizar la clave y el JSON original (igual que parseDat)
  3. Calcular el offset absoluto del JSON en el buffer de bytes (no en chars)
  4. Construir nuevo buffer:
     [ bytes antes ] + [ JSON nuevo en UTF-8 ] + [ bytes después ]
  5. Repetir con el buffer resultante para la siguiente sección

Retornar Uint8Array final → Blob → descarga
```

**Importante**: el reemplazo se hace sobre el buffer de bytes, no sobre el texto. `TextEncoder.encode(JSON.stringify(data))` convierte el nuevo JSON a bytes UTF-8 antes de insertarlo.

---

## Búsqueda de pokémon (`pokemon.data.ts`)

```typescript
searchPokemon(query: string): number[]
```

- Normaliza el query (minúsculas, sin tildes)
- Recorre `POKEMON_NAMES` (array de 1010 nombres, índice = ID - 1)
- Retorna los primeros 20 IDs que hacen match parcial
- El `PokemonPickerComponent` muestra un dropdown con estos resultados

---

## Persistencia en localStorage

```
Key: 'pgsharp_mgr'
Value: JSON.stringify({ favs, feeds, raids, quests })
```

- Se guarda en cada mutación (add/update/delete/set de cualquier sección)
- Se carga en el constructor de `StateService`
- `rawDat` (el binario) **no se persiste** — el usuario debe cargar el `.dat` en cada sesión para poder exportar

---

## Angular Signals — patrón usado

```typescript
// Signal privado de escritura
private _state = signal<AppState>(initial)

// Computed signals públicos de lectura (los componentes se suscriben a estos)
readonly feeds = computed(() => this._state().feeds)

// Mutación siempre via update()
updateFeed(idx, feed) {
  this._state.update(s => {
    const feeds = [...s.feeds]
    feeds[idx] = feed
    return { ...s, feeds }
  })
  this.saveLocal()
}
```

Los componentes usan `state.feeds()` directamente en templates — Angular detecta cambios automáticamente sin necesidad de `ChangeDetectorRef` ni `async` pipe.

---

## Comandos de desarrollo

```bash
npm install          # instalar dependencias
npm start            # servidor de desarrollo (http://localhost:4200)
npm run build        # build de producción en /dist
```

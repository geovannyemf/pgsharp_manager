# Lógica de Negocio — PGSharp Manager

## Propósito de la aplicación

PGSharp Manager es una herramienta web para editar el archivo de configuración (`.dat`) de PGSharp — una app de Pokémon GO que permite spoofing de ubicación. El `.dat` contiene las reglas de filtrado que PGSharp usa para mostrar notificaciones al usuario (qué pokémon, raids y misiones son de interés).

El flujo completo es:

```
Exportar .dat desde PGSharp
        ↓
Cargar en PGSharp Manager
        ↓
Editar: feeds, raids, quests, favoritos
        ↓
Exportar .dat modificado
        ↓
Importar en PGSharp
```

---

## Las 4 secciones del .dat

| Sección | Key en .dat | Descripción |
|---------|-------------|-------------|
| Feeds | `hlfeeds` | Filtros de pokémon salvajes con condiciones complejas |
| Raids | `hlfeedsraid` | Filtros de incursiones en gimnasios |
| Quests | `hlfeedsquest` | Filtros de misiones de campo con recompensas |
| Favoritos | `hlfavor` | Ubicaciones guardadas con zona horaria |

---

## Feeds de Pokémon

Un feed es un filtro que PGSharp evalúa en tiempo real contra cada pokémon que aparece en el mapa. Si el pokémon cumple TODAS las condiciones del feed, PGSharp muestra una notificación.

### Campos del modelo `Feed`

| Campo | Tipo | Rango / Valores | Significado |
|-------|------|-----------------|-------------|
| `name` | string | libre | Nombre descriptivo del filtro |
| `checkAll` | boolean | true/false | `true` = aplica a cualquier pokémon; `false` = solo a los de `pokemons[]` |
| `pokemons` | number[] | IDs pokémon | Pokémon específicos cuando `checkAll = false` |
| `level` | number | 1–35 | Nivel mínimo del pokémon |
| `lvmax` | number | 1–36 | Nivel máximo; `36` significa "35+" en PGSharp |
| `minIV` / `maxIV` | number | 0–100 | Rango de IV total (%) |
| `minatk` / `maxatk` | number | 0–15 | Rango del stat individual de Ataque |
| `mindef` / `maxdef` | number | 0–15 | Rango del stat individual de Defensa |
| `minsta` / `maxsta` | number | 0–15 | Rango del stat individual de Stamina |
| `attrMode` | number | 0, 1 | `0` = AND de stats (todos deben cumplirse); `1` = modo PvP |
| `gender` | number | 0–3 | `0`=todos, `1`=macho, `2`=hembra, `3`=sin género |
| `form` | number | 0–4 | `0`=todas, `1`=normal, `2`=alolan, `3`=galarian, `4`=hisuian |
| `size` | number | 0–4 | `0`=todos, `1`=XXS, `2`=XS, `3`=XL, `4`=XXL |
| `onlyShiny` | boolean | true/false | Solo notifica si es shiny |
| `shiny` | boolean | true/false | Incluye shinies en resultados normales |
| `notif` | boolean | true/false | Activa notificaciones push para este filtro |
| `distance` | number | km | Distancia máxima; `0` = ilimitada |
| `priority` | number | 0, 1 | `0` = ordenar por tiempo; `1` = ordenar por distancia |
| `sortValue` / `sortDirection` | number | — | Ordenamiento interno de PGSharp (no editar manualmente) |

### Regla de evaluación

PGSharp evalúa un pokémon contra un feed así:

1. Si `checkAll = false`, el pokémon debe estar en `pokemons[]`
2. El nivel debe estar en `[level, lvmax]`
3. El IV% debe estar en `[minIV, maxIV]`
4. Si `attrMode = 0`: ATK ∈ `[minatk, maxatk]` AND DEF ∈ `[mindef, maxdef]` AND STA ∈ `[minsta, maxsta]`
5. Si `attrMode = 1`: modo PvP (lógica propia de PGSharp)
6. Gender, form, size deben coincidir si no son 0
7. Si `onlyShiny = true`: solo shiny
8. Si `notif = true`: genera notificación

---

## Raids (Incursiones)

Un raid es un filtro para incursiones en gimnasios.

### Campos del modelo `Raid`

| Campo | Tipo | Significado |
|-------|------|-------------|
| `name` | string | Nombre descriptivo |
| `levels` | number[] | Niveles de raid deseados (ej: `[5, 6]` para legendarios y mega) |
| `boost` | boolean | Solo raids con clima favorecido |
| `ex` | boolean | Incluir raids EX (exclusivos) |
| `team` | number | `0`=todos los equipos, `1`=Valor (rojo), `2`=Mística (azul), `3`=Instinto (amarillo) |
| `distance` | number | Distancia en km; `0` = ilimitada |
| `priority` | number | `0`=tiempo, `1`=distancia |

---

## Quests (Misiones de Campo)

Un quest es un filtro para misiones de investigación de campo con recompensas específicas.

### Campos del modelo `Quest`

| Campo | Tipo | Significado |
|-------|------|-------------|
| `name` | string | Nombre descriptivo |
| `r_type` | number | Tipo de recompensa; `12` = encuentro con pokémon |
| `r_i` | number | ID del pokémon recompensa (cuando `r_type = 12`) |
| `r_i2` | number | Cantidad o nivel de la recompensa |
| `distance` | number | Distancia en km; `0` = ilimitada |
| `priority` | number | `0`=tiempo, `1`=distancia |

---

## Favoritos

Un favorito es una ubicación guardada a la que el usuario puede "saltar" en PGSharp.

### Campos del modelo `Fav`

| Campo | Tipo | Significado |
|-------|------|-------------|
| `name` | string | Nombre de la ubicación |
| `lat` | number | Latitud |
| `lng` | number | Longitud |
| `tz` | string | Timezone IANA (ej: `America/Mexico_City`) |

---

## Reglas de exportación

1. El `.dat` exportado **reemplaza** únicamente el JSON de cada sección dentro del archivo binario original. Todos los demás bytes se preservan intactos.

2. Si una sección no está presente en el `.dat` original, **no se inserta** — solo se reemplazan secciones existentes.

3. El orden de búsqueda y reemplazo siempre es **longest-first**:
   ```
   hlfeedsquest → hlfeedsraid → hlfavor → hlfeeds
   ```
   Esto evita que `hlfeeds` (prefijo) se confunda con `hlfeedsraid` o `hlfeedsquest`.

4. Los reemplazos se aplican **de atrás hacia adelante** (posición descendente en el buffer). Esto garantiza que al modificar una sección, los índices de las secciones anteriores no se invalidan.

5. Después de reemplazar el JSON, se actualizan los **2 bytes de longitud big-endian** en la estructura Java serialization. Sin esta actualización, PGSharp rechaza el archivo.

---

## Persistencia en el navegador

La app usa `localStorage['pgsharp_mgr']` para mantener el estado entre sesiones:

```json
{
  "favs": [...],
  "feeds": [...],
  "raids": [...],
  "quests": [...],
  "rawDat": "<base64 del archivo .dat original>"
}
```

El `rawDat` se guarda como Base64 para poder serializar el `Uint8Array` en JSON. Se usa chunks de 65536 bytes para evitar stack overflow en archivos grandes.

---

## Modelo de datos completo

```typescript
interface AppState {
  favs: Fav[];
  feeds: Feed[];
  raids: Raid[];
  quests: Quest[];
  rawDat: Uint8Array | null;
}

interface Fav {
  name: string;
  lat: number;
  lng: number;
  tz: string;
}

interface Feed {
  name: string;
  checkAll: boolean;
  pokemons: number[];
  level: number;
  lvmax: number;
  minIV: number;
  maxIV: number;
  minatk: number;
  maxatk: number;
  mindef: number;
  maxdef: number;
  minsta: number;
  maxsta: number;
  attrMode: number;
  gender: number;
  form: number;
  size: number;
  onlyShiny: boolean;
  shiny: boolean;
  notif: boolean;
  distance: number;
  priority: number;
  sortValue: number;
  sortDirection: number;
}

interface Raid {
  name: string;
  levels: number[];
  boost: boolean;
  ex: boolean;
  team: number;
  distance: number;
  priority: number;
}

interface Quest {
  name: string;
  r_type: number;
  r_i: number;
  r_i2: number;
  distance: number;
  priority: number;
}
```

---

## Invariantes del sistema

Estas condiciones deben cumplirse siempre:

1. **rawDat nunca se modifica** — el buffer original es inmutable. `exportDat()` crea un nuevo buffer con los cambios.
2. **occupiedRanges previene colisiones** — una vez encontrada una sección, su rango queda bloqueado para búsquedas posteriores.
3. **El orden de búsqueda es fijo** — siempre longest-first. Cambiar el orden puede romper el parser.
4. **Los reemplazos son de atrás hacia adelante** — cambiar el orden invalida los índices.
5. **Los bytes de longitud se actualizan con cada reemplazo** — son parte de la estructura binaria, no metadatos opcionales.

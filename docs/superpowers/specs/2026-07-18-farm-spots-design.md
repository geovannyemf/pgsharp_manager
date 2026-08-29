# Farm Spots — Design Spec
**Fecha:** 2026-07-18
**Branch:** feature/pvp-generator-sprint-1 (o nuevo branch)
**Mockup:** `docs/mockups/favs/mockupfav.html`

---

## Objetivo

Agregar una pagina "Farm Spots" que liste los mejores lugares para farmear en Pokemon GO (gyms, nidos, raids, pokeparadas). El usuario puede ver una lista curada por defecto, agregar sus propios spots manualmente o via importacion JSON, marcarlos como favoritos (que los copia al sistema de Favoritos existente para exportar al .dat de PGSharp).

---

## Modelos de datos

### `FarmSpot` (extiende `Fav`)

```ts
// state.model.ts
export interface FarmSpotMeta {
  stops: number;       // cantidad de pokeparadas
  gyms: number;        // cantidad de gyms
  spawnRate: number;   // 1-5
  community: number;   // 1-5
  country: string;     // ej: "Mexico"
  peakHours: string;   // ej: "17:00-21:00"
  types: SpotType[];   // ["nido", "gyms", "raids", "stops"]
}

export type SpotType = 'nido' | 'gyms' | 'raids' | 'stops';

export interface FarmSpot {
  name: string;        // campo PGSharp
  lat: number;         // campo PGSharp
  lng: number;         // campo PGSharp
  tz: string;          // campo PGSharp
  isFav: boolean;      // true = copiado a Favs
  source: 'curated' | 'custom';
  meta: FarmSpotMeta;
}
```

`AppState` agrega `farmSpots: FarmSpot[]`.

### Persistencia

- **Curated list:** `src/assets/data/farm-spots.json` — array de `FarmSpot` con `source: 'curated'`
- **Spots del usuario:** `localStorage` via `StateService`, key `farmSpots`
- Al iniciar la app: se carga el JSON curado + se mergean los del usuario desde localStorage

### Hora local

Campo calculado en runtime a partir de `tz` usando `Intl.DateTimeFormat`. No se persiste.

---

## Arquitectura

### Archivos nuevos

| Archivo | Rol |
|---------|-----|
| `src/assets/data/farm-spots.json` | Lista curada default |
| `src/app/models/farm-spot.model.ts` | Interfaces `FarmSpot`, `FarmSpotMeta`, `SpotType` |
| `src/app/services/farm-spots.service.ts` | Logica: cargar curated, CRUD custom, merge a Favs |
| `src/app/pages/farm-spots/farm-spots.component.ts` | Pagina principal |
| `src/app/pages/farm-spots/farm-spots.component.html` | Template |
| `src/app/pages/farm-spots/farm-spots.component.css` | Estilos locales |

### Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `src/app/models/state.model.ts` | Agrega `farmSpots: FarmSpot[]` a `AppState` |
| `src/app/services/state.service.ts` | Agrega signals y metodos para farmSpots |
| `src/app/app.component.ts` | Agrega ruta/nav "Farm Spots" |
| `src/app/app.routes.ts` | Nueva ruta `/farm-spots` |

---

## Comportamiento por pagina

### Pagina Farm Spots

**Toolbar:**
- Buscador por nombre o pais
- Filtros pill: Todos / Gyms / Nidos / Raids / Stops
- Boton "+ Agregar spot" → abre modal
- Boton "Importar JSON" → modal paste (igual al de Favs)

**Tabla — dos secciones:**
1. "Curated — spots recomendados" (source: curated)
2. "Mis spots — agregados manualmente" (source: custom) — solo visible si hay al menos uno

**Columnas:** checkbox | Fav | Nombre + tags de tipo | Pais | Coords | Stops | Gyms | Spawns (dots 1-5) | Comunidad (dots 1-5) | Hora pico | Hora local | Acciones (editar / eliminar)

**Columna Fav:** badge `★ fav` en amarillo si `isFav: true`, vacio si no.

**Multiseleccion:**
- Al marcar ≥1 checkbox aparece el **bulk action bar** sobre la tabla
- Acciones disponibles: "⭐ Agregar a Favoritos" | "🗑️ Eliminar" | "✕ Cancelar"
- "Agregar a Favoritos": copia `{name, lat, lng, tz}` de cada spot seleccionado a `state.favs()`, setea `isFav: true` en el spot. Si ya existe en Favs (mismo name+lat+lng) no duplica.

**Editar/Eliminar individual:** botones en columna Acciones. Solo spots `source: 'custom'` pueden eliminarse. Los curated solo se pueden editar su metadata.

### Modal agregar/editar

Dos secciones separadas por divider:
1. **Datos PGSharp** (se exportan): nombre, pais, lat, lng, zona horaria, hora pico
2. **Metadata app** (no se exporta): pokeparadas, gyms, spawn rate (slider 1-5), comunidad (slider 1-5), tipos (checkboxes: Nido / Gyms / Raids / Stops)

### Export al .dat

Sin cambios en la logica de export existente. Los Farm Spots llegan a Favs via el flujo de "Agregar a Favoritos" — el export ya toma `state.favs()` normalmente.

---

## Datos curados iniciales

El JSON incluira al menos 8-10 spots globales conocidos (CDMX Chapultepec, Central Park NYC, Parque Olimpico SP, Shinjuku Gyoen, etc.) con todos los campos de `FarmSpotMeta` completos.

---

## Fuera de scope (esta iteracion)

- Imagenes/fotos de spots
- Mapa visual con pins
- Sincronizacion con fuente externa / comunidad
- Filtro por pais
- Ordenamiento de columnas

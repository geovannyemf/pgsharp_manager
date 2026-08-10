# Farm Spots — Table UX Redesign
**Fecha:** 2026-07-22
**Branch:** feature/pvp-generator-sprint-1

---

## Objetivo

Homologar la tabla de Farm Spots para que todas las fuentes (imported, curated, custom) tengan la misma estructura de columnas. Mover los datos secundarios a un detail colapsable por fila. Reemplazar el checkbox cuadrado por una estrella (★/☆) que sirve simultaneamente como selector bulk y como indicador visual de fav. Eliminar filtros de tipo que no son clasificatorios.

---

## Cambios de UI

### 1. Columnas unificadas

Todas las secciones (imported, curated, custom) usan exactamente las mismas columnas:

| Columna | Descripcion |
|---------|-------------|
| `★/☆` | Seleccion bulk + indicador de fav. Estrella llena = seleccionado/fav. Estrella vacia = no seleccionado. |
| Nombre | Nombre del spot. |
| Coords | lat, lng en monospace. |
| Hora | Hora local segun tz del spot — formato `jue 23 de jul · 05:29`. |
| Acciones | Botones editar / eliminar segun source. |

Se eliminan las columnas: Pais, Stops, Gyms, Spawns, Comunidad, Hora pico.

### 2. Detail colapsable por fila

Cada fila tiene un panel de detalle debajo de ella con la informacion secundaria.

**Contenido del detail:**
- Tipo(s): badges nido / gyms / raids / stops
- Pais
- # Pokeparadas
- # Gyms
- Nivel de spawn (dots 1-5)
- Nivel de comunidad (dots 1-5)
- Hora pico

**Para `source === 'imported'`:** todos los campos del detail muestran "Sin informacion" — no se inventan datos.

**Comportamiento:**
- Por default: **expandido**
- Click en la fila → colapsa/expande ese renglon individualmente
- Boton en toolbar "Colapsar todo / Expandir todo" → afecta todos los renglones a la vez

### 3. Estrella como selector bulk + indicador de fav

Se eliminan: la columna "Fav" separada y el checkbox cuadrado de seleccion bulk. La estrella `★/☆` cumple ambas funciones en una sola columna.

| Estado | Visual | Significado |
|--------|--------|-------------|
| `★` | llena, color acento | Seleccionado / es fav |
| `☆` | vacia, gris | No seleccionado / no es fav |

**Comportamiento por source:**
- `imported`: estrella llena por default al importar del .dat (syncIsFav ya lo hace)
- `curated` / `custom`: estrella vacia por default, el usuario la activa manualmente

**Header de columna `★`:** click selecciona/deselecciona todos los visibles (analogo al "select all" anterior).

**Bulk bar:** sigue apareciendo cuando hay spots con estrella marcada (`selCount() > 0`). Las acciones bulk (Agregar a Favoritos, Reemplazar Favoritos, Eliminar) operan sobre los spots marcados con estrella.

**Sincronizacion con feeds:** los spots con `isFav === true` se sincronizan directamente al feed de favoritos de PGSharp (via syncIsFav / replaceFavsFromSpots).

### 4. Sorting

**En header de columna (click directo):**
- `Nombre` → A-Z / Z-A
- `Hora` → asc / desc por timestamp absoluto

**En toolbar como chips (reemplazan filtros eliminados):**
- `Pais` → A-Z / Z-A sobre `meta.country`
- `Stops` → asc / desc sobre `meta.stops`
- `Gyms` → asc / desc sobre `meta.gyms`
- `Spawn` → asc / desc sobre `meta.spawnRate`

Un solo campo de sort activo a la vez. Click en chip activo invierte la direccion. Click en chip distinto cambia el campo y resetea a asc.

### 5. Filtros eliminados

Se eliminan los pills: Todos / Gyms / Nidos / Raids / Stops.

Razon: un farm spot es un hot spot (lugar importante para jugar). Gyms, stops, nidos son datos informativos del lugar, no categorias excluyentes.

---

## Lo que NO cambia

- Barra de busqueda por nombre o pais
- Bulk bar (ahora se activa cuando hay estrellas marcadas)
- Modales de agregar/editar
- Modal de importar JSON
- Stats row (Total, Paises, Del .dat, Recomendados, Mis spots)
- Section labels (Favoritos del .dat / Recomendados / Mis spots)

---

## Modelo de datos

No requiere cambios en `FarmSpot` ni `FarmSpotMeta`. El campo `isFav` ya existe y cubre el toggle de estrella.

---

## Dependencia — TanStack Table

La implementacion usa `@tanstack/angular-table` (headless). TanStack maneja:
- Sort por columna header (`Nombre`, `Hora`) y por chips de toolbar (`Pais`, `Stops`, `Gyms`, `Spawn`)
- Global filter (reemplaza la busqueda manual actual)
- Expand/collapse por fila y global (`table.toggleAllRowsExpanded()`)

Los estilos y el template HTML siguen siendo propios del proyecto (variables CSS existentes).

**Instalar:** `npm install @tanstack/angular-table @tanstack/table-core`

---

## Observaciones de revision (2026-07-22)

1. **Sort Nombre/Hora en header** — no van como chips en toolbar; el click va directo en el `<th>` de cada columna con flecha indicadora.
2. **Favs del .dat persisten** — al marcar/desmarcar estrella en un `imported`, se actualiza `spot.isFav` en StateService (que ya persiste en localStorage). La seleccion bulk se sincroniza desde `isFav`.
3. **Spots sin datos van al final** — en sort de `Pais/Stops/Gyms/Spawn`, si el campo es vacio o cero, el spot va al ultimo independiente de la direccion del sort.
4. **Detail de imported = una linea** — el panel colapsable de spots `source === 'imported'` muestra un solo mensaje: "Sin informacion adicional para spots importados del .dat."

---

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `package.json` | Agregar `@tanstack/angular-table`, `@tanstack/table-core` |
| `src/app/pages/farm-spots/farm-spots.component.html` | Reescritura con TanStack template (headless) |
| `src/app/pages/farm-spots/farm-spots.component.ts` | Reemplazar signals manuales de sort/expand/filter por `injectTable()` de TanStack; mantener logica de estrella/bulk/modales |
| `src/app/pages/farm-spots/farm-spots.component.css` | Estilos detail row, estrella toggle (sin cambios de layout — TanStack no impone CSS) |

# SPEC-2026-11-25 -- Componentes Compartidos Reutilizables

**Ubicacion:** `src/app/shared/`
**Fecha:** 2026-11-25
**Estado:** Vigente

---

## Catalogo

### 1. `app-modal` -- `modal.component.ts`

**Proposito:** Dialogo superpuesto de proposito general con backdrop y boton cerrar.

| API | Tipo | Default | Descripcion |
|-----|------|---------|-------------|
| `open` | `input<boolean>` | `false` | Muestra u oculta el modal |
| `title` | `input<string>` | `''` | Titulo del header |
| `closed` | `output<void>` | — | Emite al cerrar (X o click en backdrop) |

**Contenido:** via `<ng-content>` (proyeccion libre).
**Consumidores:** favs, feeds, raids, quests, manual-search, pvp-generator, pvp-inventory.

---

### 2. `app-notif` -- `notif.component.ts`

**Proposito:** Toast de notificacion temporal (ok/error) manejado por `NotifService`.

| API | Tipo | Descripcion |
|-----|------|-------------|
| — | — | Sin inputs/outputs. Se suscribe directamente a `NotifService` |

**Uso:** instanciar una vez en `app.component`. El servicio expone `show(message, ok?)`.
**Consumidores:** `app.component` (unica instancia global).

---

### 3. `app-pokemon-picker` -- `pokemon-picker.component.ts`

**Proposito:** Selector de pokemon por nombre con autocomplete y multi-seleccion por chips.

| API | Tipo | Descripcion |
|-----|------|-------------|
| `searchQuery` | `signal<string>` | Query de busqueda (interno) |
| `selected` | `signal<number[]>` | IDs dex seleccionados (interno, accesible via referencia) |
| `isOpen` | `signal<boolean>` | Estado del dropdown (interno) |

**Nota:** no expone `@Input`/`@Output` formales. El padre accede via `@ViewChild` para leer `selected()`.
**Consumidores:** favs, feeds, raids, quests.

---

### 4. `app-stats-bar` -- `stats-bar/stats-bar.component.ts`

**Proposito:** Barra de estadisticas de feeds PVP con contadores por liga e import/export.

| API | Tipo | Default | Descripcion |
|-----|------|---------|-------------|
| `stats` | `@Input() FeedStats` | requerido | Contadores: total, gl, ul, ml, owned, missing, perfectIv |
| `exportDisabled` | `@Input() boolean` | `false` | Deshabilita boton Export |
| `importClick` | `@Output() void` | — | Emite al presionar Import |
| `exportClick` | `@Output() void` | — | Emite al presionar Export |

**CSS:** `stats-bar.component.css` (estilos propios). Mismas reglas existen en `shared.css` -- pendiente limpiar duplicado (ver deuda tecnica).
**Consumidores:** `pvp-generator.component`, `manual-search.component`.

---

### 5. `app-bottom-nav` -- `bottom-nav.component.ts`

**Proposito:** Navegacion inferior para mobile con 5 tabs y badges de conteo.

| API | Tipo | Descripcion |
|-----|------|-------------|
| — | — | Sin inputs/outputs. Lee `AppStateService` directamente para badges |

**Tabs:** Favs / Feeds / Raids / Quests / PVP Generator.
**Visibilidad:** controlado por `app.component` segun `isMobile()`.
**Consumidores:** `app.component`.

---

## Deuda tecnica asociada

| Deuda | Archivo | Descripcion |
|-------|---------|-------------|
| CSS duplicado | `shared.css` lineas 140-160 vs `stats-bar.component.css` | Mismos selectores en dos lugares. Eliminar de `shared.css` cuando `StatsBarComponent` sea la unica fuente |
| `PokemonPickerComponent` sin API formal | `pokemon-picker.component.ts` | No expone outputs -- el padre usa `@ViewChild`. Candidato a refactor con `output<number[]>()` |

---

## Reglas de uso

- Nunca importar un componente shared directamente en un modulo -- todos son `standalone: true`
- `app-notif`: una sola instancia en `app.component`. No instanciar en paginas.
- `app-modal`: el contenido va como `ng-content`, nunca como `@Input`
- `app-stats-bar`: requiere `FeedStats` completo -- no pasar objeto parcial

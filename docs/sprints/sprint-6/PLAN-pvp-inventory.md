# Plan de Implementacion -- PVP Inventory (Sprint 6)

**Feature:** `feature/pvp-inventory`
**Branch base:** `sprint-6`
**US cubiertas:** US-045, US-046, US-047, US-048, US-049

---

## Orden de implementacion

### Fase 1 -- Servicio base (prerequisito de todo)

**`PvpInventoryService`** (`src/app/services/pvp-generator/pvp-inventory.service.ts`)

- [ ] Crear servicio singleton (`providedIn: 'root'`)
- [ ] Signal `inventory` con modelo `Record<string, { name: string, timestamp: number }>`
- [ ] Persistencia en localStorage (clave `pvp_inventory`)
- [ ] Metodo `add(dex: string, liga: string, name: string)`
- [ ] Metodo `bulkAdd(pairs: {dex, liga, name}[])` -- omite duplicados automaticamente
- [ ] Metodo `remove(key: string)` -- key = `dexNumber_liga`
- [ ] Metodo `isOwned(dex: string, liga: string): boolean`
- [ ] Computed `countByLiga()` -- retorna `{GL, UL, ML, total}`

---

### Fase 2 -- Sub-tabs en PVP (US-045)

**Archivos:** `pvp-generator.component.ts/html`, `shared.css`

- [ ] Signal `activeSubTab: 'generator' | 'inventory'` en el componente
- [ ] HTML: barra de sub-tabs con "Generator" e "Inventario"
- [ ] CSS: `.pvp-subtab` base + `.pvp-subtab.active` con `border-bottom: 2px solid var(--accent)` y color `--accent`
- [ ] Sub-tab inactivo usa `--muted`
- [ ] Al cambiar de sub-tab el estado del generator no se pierde
- [ ] Topbar muestra "PVP" (no "PVP Generator") cuando sub-tabs estan visibles
- [ ] Desktop: tabs horizontales en la parte superior del contenido

---

### Fase 3 -- Componente inventario + alta por busqueda (US-046)

**Archivos:** `pvp-inventory.component.ts/html`, `shared.css`

- [ ] Crear `PvpInventoryComponent`
- [ ] Empty state con CTA de agregar cuando inventario vacio
- [ ] Boton/trigger que abre modal de alta
- [ ] Modal con dos tabs internos: "Busqueda" e "Importar lista"
- [ ] Tab Busqueda: autocomplete contra Pokedex (reusar `PvpManualSearchService`)
- [ ] Pokemon seleccionados aparecen como chips con X individual
- [ ] Chips GL / UL / ML multiselect (minimo 1 para habilitar siguiente paso)
- [ ] Counter reactivo: "Se generaran N entradas (X pokemon x Y ligas)"
- [ ] Boton "Ver preview ->" habilitado solo si hay al menos 1 liga seleccionada
- [ ] Al confirmar: guardar via `PvpInventoryService.bulkAdd()`

---

### Fase 4 -- Importacion y preview (US-047)

**Archivos:** `pvp-inventory.component.ts/html`, `pvp-inventory.service.ts`

- [ ] Tab "Importar lista": textarea acepta nombres separados por comas
- [ ] Chips "Reconocidos (N)" aparecen reactivamente mientras se tipea
- [ ] Chips GL/UL/ML y counter igual que tab Busqueda
- [ ] Preview (pantalla dentro del modal) con filas `pokemon x liga` + status
  - [ ] "Nuevo" -- color `--accent`
  - [ ] "Ya existe" -- color `--warn`
  - [ ] "No encontrado" -- color `--muted` (se omite al confirmar)
- [ ] Resumen: "N nuevas + M duplicados seran omitidos automaticamente"
- [ ] Checkbox "Incluir cadena evolutiva" -- reusar `getEvolutionChainDexes()` de US-037
- [ ] Boton "← Editar" vuelve al modal sin cerrar
- [ ] Boton "Agregar a inventario" agrega solo pares con status "Nuevo"

---

### Fase 5 -- Vista de lista (US-048)

**Archivos:** `pvp-inventory.component.ts/html`, `shared.css`

- [ ] Stats row: contadores GL / UL / ML / Total via computed signal
- [ ] Lista agrupada: seccion GL > UL > ML (orden fijo)
- [ ] Header por seccion: dot de color + nombre liga + contador
- [ ] Fila por pokemon: sprite emoji, nombre, numero dex, boton eliminar (x)
- [ ] Eliminar remueve de localStorage y actualiza contadores en tiempo real
- [ ] Si queda vacio tras eliminar -- mostrar empty state de Fase 3
- [ ] Chips de filtro GL/UL/ML multiselect -- oculta/muestra secciones
- [ ] Busqueda por nombre filtra inline dentro de la lista visible
- [ ] Verificar en `shared.css` antes de agregar: `.league-section`, `.league-header`, `.pkmn-row`

---

### Fase 6 -- Integracion en Generator (US-049)

**Archivos:** `manual-search.component.ts/html`, `pvp-generator.component.ts/html`, `shared.css`

- [ ] B-2: `.owned-tag` inline en busqueda manual por pokemon (ligas owned en `--accent2` azul)
  - [ ] Computed en `ManualSearchComponent`: ligas owned por dex desde `PvpInventoryService`
- [ ] B-3: Badge `INV` en feed items cuyo pokemon esta en inventario para esa liga
  - [ ] Badge reactivo via Signal -- se actualiza sin refresh
- [ ] B-4: Modal "Ya los tienes" al agregar a feeds con duplicados
  - [ ] Detectar duplicados en `onAddToFeeds()` antes de agregar
  - [ ] Seccion "En tu inventario" con borde izquierdo `--warn`
  - [ ] Seccion "Sin duplicado" con borde izquierdo `--accent`
  - [ ] Modal es solo lectura -- no modifica inventario
  - [ ] Boton "Omitir duplicados" -- agrega solo nuevos
  - [ ] Boton "Agregar todos" -- en color `--warn`
- [ ] `.owned-tag` y badge `INV` en `shared.css` si no existen

---

## Notas transversales

- `PvpInventoryService` debe ser singleton para que el Signal sea compartido entre componentes
- Badge `INV` usa `--accent2` (azul), nunca `--accent` (cyan) -- diferenciacion visual clave
- Clave de inventario: `dexNumber_liga` (ej. `057_GL`) -- duplicados imposibles por diseno
- Logica cadena evolutiva: verificar si `getEvolutionChainDexes()` ya existe como servicio compartido; si no, extraerla antes de US-047
- Reusar `.liga-badge.gl/ul/ml` ya existentes para chips de liga

---

## Checklist de cierre

- [ ] Todas las US-045..049 con criterios marcados en sus archivos
- [ ] No hay refs a `pvp_inventory` en localStorage fuera de `PvpInventoryService`
- [ ] Badge INV reactivo probado: agregar/quitar del inventario actualiza feeds sin refresh
- [ ] Build Android sin errores (`npm run android`)
- [ ] Merge `feature/pvp-inventory` -> `sprint-6`

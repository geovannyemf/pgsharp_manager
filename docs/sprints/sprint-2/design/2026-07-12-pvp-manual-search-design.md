# PVP Manual Pokemon Search — Design Spec
**Date:** 2026-07-12
**Branch:** feature/pvp-generator-sprint-1
**Status:** Approved
**Extendido por:** [US-018](../../sprint-3/us/US-018.md) (distance chips), [US-019](../../sprint-3/us/US-019.md) + [spec](../../sprint-3/design/2026-07-23-pvp-import-list-design.md) (import batch)

---

## Resumen

Nueva tab "Busqueda Manual" dentro de `/pvp-generator`. Permite buscar cualquier Pokemon del Pokedex (1025), seleccionarlo, y generar sus feeds Rank 1 para GL (1500 CP) y UL (2500 CP) incluyendo pre-evoluciones — identico al flujo del generador principal pero disparado por seleccion manual en lugar de batch por ligas.

Caso de uso: el usuario quiere agregar Pokemon que no aparecen en el top de las ligas, o quiere armar feeds personalizados sin correr el generador completo.

---

## Arquitectura

### Tabs en PvpGeneratorComponent

El componente actual (`pvp-generator.component.ts`) pasa a tener dos tabs:

| Tab | Contenido actual |
|-----|-----------------|
| **Generador** | Todo lo que existe hoy (ligas, opciones, tabla, JSON output) |
| **Busqueda Manual** | Nuevo componente `ManualSearchComponent` |

El switcher de tabs vive en el template de `pvp-generator.component.html`. Estado de tab activa: signal local `activeTab: 'generator' | 'manual'`.

### Nuevo componente: ManualSearchComponent

`src/app/pages/pvp-generator/manual-search.component.ts`

Responsabilidades:
1. Autocomplete de los 1025 Pokemon (reutiliza `searchPokemon()` de `pokemon.data.ts`)
2. Al seleccionar un Pokemon: fetch Rank 1 GL + UL via `PvpApiService` (ya existente)
3. Resolver pre-evoluciones del resultado via `evolutionChainDexes` que ya devuelve la API
4. Acumular feeds pendientes en un signal local `pendingFeeds: signal<ManualFeed[]>`
5. Boton "Agregar a Feeds" — llama `state.addFeed()` identico a `onAddToFeeds()` en el componente padre

### Servicio: PvpManualSearchService

`src/app/services/pvp-generator/pvp-manual-search.service.ts`

Metodo unico:
```
searchPokemonForFeeds(speciesName: string): Promise<ManualFeed[]>
```

Internamente:
1. Llama `PvpApiService.getLeagueRankings('great', 1500, topN=500)` y `getLeagueRankings('ultra', 2500, topN=500)` en paralelo (reutiliza cache de `PvpRankingsService`)
2. Busca el Pokemon por `speciesName` (case-insensitive, fuzzy) en ambos resultados
3. Si encuentra rank en GL: genera `ManualFeed` para GL con `evolutionChainDexes`
4. Si encuentra rank en UL: genera `ManualFeed` para UL con `evolutionChainDexes`
5. Si no encuentra en alguna liga: genera feed con rank=0 / IVs 0/0/0 como fallback (Pokemon igual se agrega, sin rank especifico)

---

## Modelo de datos

```typescript
// Nuevo, local al componente/servicio
interface ManualFeed {
  pokemonName: string;       // "Tyranitar"
  league: 'GL' | 'UL';
  rank: number;              // 0 si no aparece en rankings
  evolutionChain: number[];  // dex numbers, ej: [246, 247, 248]
  feedData: FeedData;        // modelo existente, para pasar directo a state.addFeed()
}
```

`FeedData` ya existe en `pvp-ranking.model.ts` — no se toca.

---

## Flujo detallado

```
Usuario escribe "tyranitar"
  → autocomplete muestra resultados filtrados (searchPokemon())
  → usuario hace click en "Tyranitar (#248)"
  → PvpManualSearchService.searchPokemonForFeeds("Tyranitar")
      → fetch GL rankings (cache hit si ya corrió el generador)
      → fetch UL rankings (cache hit)
      → encuentra Tyranitar en GL rank X, evolutionChainDexes = [246, 247, 248]
      → encuentra Tyranitar en UL rank Y, evolutionChainDexes = [246, 247, 248]
      → devuelve [ManualFeed(GL), ManualFeed(UL)]
  → pendingFeeds.update(feeds => [...feeds, ...nuevos])
  → UI muestra lista acumulada agrupada por Pokemon

Usuario hace click "Agregar a Feeds"
  → pendingFeeds().forEach(f => state.addFeed(f.feedData))
  → notif.show('X feeds agregados')
  → pendingFeeds.set([])  // limpia la lista
```

---

## UI — ManualSearchComponent

```
[ Buscar Pokemon...  🔍 ]
  ↓ dropdown (max 20 resultados, misma logica que PokemonPickerComponent)

[ Lista de feeds pendientes ]
  Tyranitar ─────────────────────
  [GL] Tyranitar GL Rank 5    Larvitar · Pupitar · Tyranitar  [x]
  [UL] Tyranitar UL Rank 12   Larvitar · Pupitar · Tyranitar  [x]

  [Agregar a Feeds]  [Limpiar lista]   "4 feeds listos"
```

- El dropdown cierra al seleccionar y limpia el input (listo para buscar otro)
- La lista es acumulativa en la sesion (puede buscar N Pokemon antes de exportar)
- Cada feed tiene boton X para quitar individualmente
- "Limpiar lista" vacia `pendingFeeds`
- Loading spinner en el campo mientras resuelve GL+UL (fetch puede tardar si no hay cache)

---

## Reutilizacion de codigo existente

| Necesidad | Reutiliza |
|-----------|-----------|
| Autocomplete/search | `searchPokemon()` de `pokemon.data.ts` |
| Fetch rankings | `PvpApiService.getLeagueRankings()` + cache de `PvpRankingsService` |
| Pre-evoluciones | `evolutionChainDexes` ya viene en la respuesta de la API |
| Generar FeedData | `PvpExporterService.generateFeedsJson()` adaptado |
| Agregar a state | `StateService.addFeed()` identico al flujo actual |
| Notificaciones | `NotifService` |

No se crean modelos nuevos salvo `ManualFeed` (interfaz local).

---

## Archivos a crear/modificar

### Crear
- `src/app/pages/pvp-generator/manual-search.component.ts`
- `src/app/services/pvp-generator/pvp-manual-search.service.ts`

### Modificar
- `src/app/pages/pvp-generator/pvp-generator.component.html` — agregar tab switcher y condicional
- `src/app/pages/pvp-generator/pvp-generator.component.ts` — signal `activeTab`, importar nuevo componente

### No tocar
- `pvp-exporter.service.ts`, `pvp-ranking.service.ts`, `pvp-rankings.service.ts`, modelos existentes

---

## Criterios de aceptacion

- [ ] Tab "Busqueda Manual" visible en PVP Generator, independiente del generador de ligas
- [ ] Autocomplete filtra los 1025 Pokemon por nombre (mismo comportamiento que PokemonPickerComponent)
- [ ] Al seleccionar un Pokemon se generan 2 feeds (GL + UL) con pre-evoluciones correctas
- [ ] La lista acumula multiples Pokemon en la sesion
- [ ] Boton X quita feeds individuales
- [ ] "Agregar a Feeds" empuja al StateService y limpia la lista
- [ ] Si el Pokemon no aparece en rankings, igual se agrega (sin IVs especificos)
- [ ] Loading state visible durante el fetch
- [ ] No rompe el flujo existente del generador de ligas

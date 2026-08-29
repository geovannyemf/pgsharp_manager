# PVP Manual Search: Importar Lista — Design Spec

**Fecha:** 2026-07-23
**Branch:** feature/pvp-generator-sprint-1
**US:** [US-019](../us/US-019.md)
**Extiende:** [pvp-manual-search-design.md](../../sprint-2/design/2026-07-12-pvp-manual-search-design.md)
**Estado:** Aprobado

---

## Problema

La busqueda manual actual requiere seleccionar cada Pokemon individualmente desde un dropdown. Para armar una lista de 9+ Pokemon (ej: starters de gen 1-3) el flujo es lento y repetitivo.

---

## Solucion

Panel colapsable dentro de `ManualSearchComponent` con textarea de texto libre. El usuario pega nombres separados por coma/salto de linea, presiona "Analizar", revisa una preview con estado de cada nombre, y confirma el import. Los Pokemon se procesan en paralelo con progreso visible por liga.

---

## Flujo de estados

```
Estado 1: Panel cerrado
  [🔍 Buscar...] [+ Importar lista ▾]

Estado 2: Panel abierto
  [🔍 Buscar...] [+ Importar lista ▲]
  textarea: "Venusaur, Charizard, ..."
  [Analizar lista]

Estado 3: Preview
  ✓ Venusaur       #003
  ✓ Charizard      #006
  ? Ferligatr  →  [Feraligatr #160 ▼]  quisiste decir?
  ✗ Swmpert        no encontrado
  [Importar 8 Pokemon] [Cancelar]   8 OK · 1 sugerido · 1 error

Estado 4: Procesando
  barra de progreso  3 / 8
  Venusaur    GL ✓  UL ✓  ML ✓
  Meganium    GL ✓  UL ⟳  ML ...
  Typhlosion  GL ⟳  UL ...  ML ...

Estado 5: Lista pendiente normal (sin cambios vs flujo existente)
```

---

## Logica de matching (parse + match)

```
input → split(',', '\n', ';') → trim → filter empty → dedup (case-insensitive)

para cada token:
  1. buscar exact match en POKEMON_NAMES (toLowerCase)
  2. si no: searchPokemon(token) → tomar primer resultado como sugerencia
  3. si searchPokemon devuelve []: marcar no encontrado (excluir del import)

resultado: ParsedItem[]
  { raw: string, status: 'ok' | 'suggest' | 'notfound', dex?: number, suggestion?: number }
```

El usuario puede cambiar la sugerencia via `<select>` con los primeros 5 resultados de `searchPokemon()`. El item sugerido se incluye en el import como si fuera `ok`.

---

## Procesamiento en paralelo

```typescript
// Para cada ParsedItem confirmado (ok + suggest resuelto):
const results = await Promise.allSettled(
  confirmed.map(item => Promise.all([
    manualSearch.searchPokemonForFeeds(getName(item.dex), item.dex, activeLeagues()),
    new Promise(r => setTimeout(r, 350)), // delay minimo para visibilidad del progreso
  ]))
);
// Actualizar estado por item a medida que resuelven (via signal por index)
// Al finalizar: agregar exitosos a pendingFeeds, ignorar rejected con log
```

El progreso se trackea con un signal `batchProgress: signal<BatchItemState[]>` donde cada item tiene `{ name, gl, ul, ml }` con valores `'pending' | 'loading' | 'done' | 'error'`.

---

## Arquitectura — cambios minimos

**No se crea ningun archivo nuevo.** Todo el estado y logica vive en `ManualSearchComponent`.

### Signals nuevos en ManualSearchComponent

```typescript
importPanelOpen = signal(false);
importText = signal('');
parsedItems = signal<ParsedItem[]>([]);
batchProgress = signal<BatchItemState[]>([]);
isBatchLoading = signal(false);
isAnalyzing = signal(false); // true durante los 600ms de loading al analizar
```

### Metodo nuevo en PvpManualSearchService

```typescript
// Solo un helper de parsing — la llamada a la API reutiliza searchPokemonForFeeds() existente
parseImportText(text: string): ParsedItem[]
```

---

## Decisiones

| Decision | Razon |
|----------|-------|
| Panel colapsable, no modal | Menos friccion, el usuario ve la lista pendiente mientras importa |
| `Promise.allSettled` no `Promise.all` | Un fallo de API en un Pokemon no cancela el resto del batch |
| Sugerencia como `<select>` preseleccionado | Cero clicks extra si la sugerencia es correcta; permite corregir sin retipear |
| No se agrega `parseImportText` al servicio | Es logica de UI pura (string -> array), no necesita ser injectable |
| Progreso por liga, no solo por Pokemon | Feedback mas granular para batches grandes donde GL/UL/ML tardan distinto |

---

## Archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Signals de estado del panel, logica de parse, template del panel + preview + progress bar |

### Sin cambios

- `pvp-manual-search.service.ts` — `searchPokemonForFeeds()` se reutiliza sin modificacion
- `pokemon.data.ts` — `searchPokemon()` se reutiliza sin modificacion
- Modelo `ManualFeed` — no se toca
- `StateService`, `NotifService` — no se tocan

---

## Mockup

`docs/mockups/pvpgenerator/us019-import-list.html` — 5 estados del flujo completo con diseno final aprobado.

# Sprint 3 — PVP Manual Search Extensions

**Branch:** `feature/pvp-generator-sprint-1`
**Estado:** Completado ✅

## Objetivo

Extender la busqueda manual del PVP Generator con funcionalidades de productividad: distancia por liga (US-018) e importacion masiva de Pokemon en una sola operacion (US-019).

## User Stories

| ID | Descripcion | Estado |
|----|-------------|--------|
| [US-018](us/US-018.md) | Distance chips en manual search (Unlim/5/10/50km) | Completado |
| [US-019](us/US-019.md) | Importar lista de Pokemon en batch con preview y progreso | Completado ✅ |

## Mejoras adicionales (post-US)

| Feature | Archivos | Doc |
|---------|----------|-----|
| Agrupamiento multi-criterio (Liga/Dist/Pokemon) | `manual-search.component.ts`, `results-table.component.*` | feat(grouping) commits |
| Feed name format 28 chars con NR y pad espacios | `pvp-exporter.service.ts`, `pvp-manual-search.service.ts` | feat(feed-name) commits |
| UX redesign busqueda manual (tabs, config inline, 100km) | `manual-search.component.ts` | [ENH-001](enhancements/ENH-001-manual-search-ux-redesign.md) |
| BUG-PVP-006: IVs incorrectos rank > 500 | `pvp-rankings.service.ts` | fix en commits |
| Agrupar IVs toggle + chips nivel Base/Medio/Max | `manual-search.component.ts`, `pvp-exporter.service.ts` | [ENH-002](enhancements/ENH-002-agrupar-ivs-nivel-chips.md) |
| Tabla feeds: header, col IVs, sort IVs, evo names, expand/collapse, DnD, groupByIvs preview | `manual-search.component.ts` | [ENH-003](enhancements/ENH-003-tabla-feeds-ux.md) |
| Migracion Android con Capacitor — NativeFileService, carpeta android/ | `native-file.service.ts`, `capacitor.config.ts` | [ENH-004](enhancements/ENH-004-capacitor-android-migration.md) |

Spec de agrupamiento: [2026-07-24-pvp-grouping-design.md](../sprint-2/design/2026-07-24-pvp-grouping-design.md)

## Decisiones de diseno

- El feature de importacion vive dentro de `ManualSearchComponent` como panel colapsable — no requiere componente nuevo ni ruta nueva
- El matching de nombres usa `searchPokemon()` existente; el fuzzy-match (sugerencias) se resuelve tomando el primer resultado de `searchPokemon()` cuando no hay match exacto
- El procesamiento en paralelo usa `Promise.allSettled()` para que fallos individuales no detengan el batch
- Feed name: `formatFeedName(pokemon, league, rank, dist)` exportada desde `pvp-exporter.service.ts`, usada en 3 puntos; rank=0 → `NR`

## Mockups

- [us019-import-list.html](../../mockups/pvpgenerator/us019-import-list.html) — 5 estados del flujo de importacion

# ENH-002 — Agrupar IVs + Chips de Nivel

**Sprint:** 3
**Status:** Completado
**Componente:** `manual-search.component.ts`, `pvp-exporter.service.ts`

---

## Objetivo

Permitir al usuario combinar pokemon con los mismos IVs en un solo feed al exportar, y elegir el nivel de busqueda (Base / Medio / Max).

## Funcionalidades

### Toggle Agrupar IVs
- Signal `groupByIvs` en `ManualSearchComponent`
- Cuando ON: al ejecutar `addToFeeds()`, agrupa feeds con mismo `league|minAtk|minDef|minSta` en un unico feed combinado
- El feed combinado incluye todos los `pokemons[]` del grupo, usa el rank minimo del grupo, y el lvmax minimo
- Nombre del feed agrupado via `formatFeedNameGrouped(count, league, rank, dist)`

### Chips de Nivel (Base / Medio / Max)
- Signal `levelModes: Set<'base'|'mid'|'max'>` — al menos uno activo siempre
- `base`: level=1, lvmax=opt
- `mid`: level=ceil(opt/2), lvmax=ceil(opt/2)
- `max`: level=opt, lvmax=opt
- Chips visuales con color violeta/accent cuando activos

### formatFeedNameGrouped
- Exportada desde `pvp-exporter.service.ts`
- Formato: `[Liga] x{count} Rank #{rank} {dist}` (maximo 28 chars)
- Usada tanto en `addToFeeds()` como en el preview de lista pendientes

## Archivos modificados
- `src/app/pages/pvp-generator/manual-search.component.ts`
- `src/app/services/pvp-generator/pvp-exporter.service.ts`

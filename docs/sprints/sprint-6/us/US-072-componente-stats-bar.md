# US-072 -- Componente stats-bar

**Sprint:** 6
**Story Points:** 3
**Priority:** Low
**Status:** Pending
**Dependencies:** --

---

## User Story

> As a developer, I want a shared stats-bar component for league counts, so that the display logic exists in one place and both contexts stay visually consistent.

---

## Problem

El bloque HTML `.inv-toolbar-stats` con tarjetas GL/UL/ML/INV/N-INV/100IVS es estructuralmente 100% identico en 2 templates:
- `manual-search.component.ts` lineas 1124-1166
- `pvp-generator.component.html` lineas 49-91

La unica diferencia son las variables que alimentan los conteos (nombres distintos, misma estructura).

---

## Acceptance Criteria

- [ ] Existe `<app-stats-bar [stats]="obj">` que renderiza conteos GL/UL/ML/INV/N-INV/100IVS
- [ ] El input `stats` recibe un objeto agregado (no inputs individuales por liga)
- [ ] Ambos templates origen usan el componente en lugar del HTML inline
- [ ] El render visual es identico al anterior en ambos contextos
- [ ] Los botones Import/Export dentro de la barra se manejan via `@Output()` o content projection

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/components/stats-bar/stats-bar.component.ts` (nuevo) | Crear componente con `@Input() stats: FeedStats` |
| `src/app/shared/components/stats-bar/stats-bar.component.html` (nuevo) | Template del bloque stats |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Reemplazar HTML inline por `<app-stats-bar>` |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Reemplazar HTML inline por `<app-stats-bar>` |

---

## Notes

Precondicion: confirmar que los datos de conteo pueden agruparse en un objeto `FeedStats` antes de iniciar. Si los dos contextos no pueden producir ese objeto sin refactor adicional, posponer esta US. No usar mas de 2 `@Output()` -- si se necesitan mas, usar content projection para las acciones.

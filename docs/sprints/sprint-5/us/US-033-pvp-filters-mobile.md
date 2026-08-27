# US-033 -- PVP Generator: Filtros Mobile

**Sprint:** 5
**Story Points:** 3
**Priority:** High
**Status:** In Progress
**Dependencies:** US-032

---

## User Story

> As a mobile user, I want to see the PVP Generator filters (leagues, distance, level, group IVs) in a vertical stack optimized for touch, so that I can configure and trigger a search without horizontal scrolling.

---

## Problem

En mobile los filtros del PVP Generator (`options-form`) quedan en una fila horizontal que se desborda. El selector de ligas usa un layout de grid que se comprime y es dificil de tocar. El boton "Buscar" queda cortado.

---

## Acceptance Criteria

- [ ] El selector de ligas muestra un grid 3x3 de chips con icono + nombre; touch target minimo 44x44px
- [ ] Los chips de liga tienen estado activo por color: GL=rojo, UL=cyan, ML=dorado
- [ ] La fila de Dist muestra pills horizontales con label "Dist" a la izquierda (44px fijo)
- [ ] La fila de Nivel muestra pills horizontales con label "Nivel" a la izquierda
- [ ] El toggle "Agrupar IVs" conserva su card verde con descripcion y toggle identico al desktop
- [ ] El boton "Buscar Pokemon Disponibles" ocupa 100% del ancho disponible
- [ ] En desktop (> 768px) el layout actual no cambia
- [ ] Cero scroll horizontal en la pagina -- `.league-grid` no desborda su contenedor (BUG-SP5-004)

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/pvp-generator/league-selector.component.html` | Agregar bloque `@if (isMobile)` con grid 3x3 de `.league-chip` |
| `src/app/pages/pvp-generator/league-selector.component.css` | Agregar `.league-section`, `.league-grid`, `.league-chip` + estados activos dentro de `@media (max-width: 768px)` |
| `src/app/pages/pvp-generator/options-form.component.html` | Agregar bloque mobile con `.options-strip` + `.opt-row` por cada filtro |
| `src/app/pages/pvp-generator/options-form.component.css` | Agregar `.options-strip`, `.opt-row`, `.opt-label`, `.pill-group` dentro de `@media (max-width: 768px)` |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Inyectar `BreakpointObserver`; exponer `isMobile$` observable |

---

## Layout mobile de filtros

```
[ SELECCIONA LAS LIGAS DE PVP ]
[ 🏆 GL ] [ ⭐ UL ] [ 👑 ML ]
[ ⚡ Battle... ] [ ⚡ Battle... ] [ 🌿 Spring ]
[ 🎭 Fantasy ] [ 🌊 Silph ] [ ⚡ Sinnoh ]

Dist  [ ✓ UNLIM ] [ 5km ] [ 10km ] [ 50km ]
Nivel [ ✓ BASE ] [ MEDIO ] [ MAX ]

[ Agrupar IVs ON | descripcion | toggle ]

[ 🔍 BUSCAR POKEMON DISPONIBLES (100% ancho) ]
```

Clases nuevas (CSS mobile-only):
- `.league-section` -- wrapper con padding 12px 14px
- `.league-grid` -- `grid-template-columns: repeat(3, 1fr); gap: 5px`
- `.league-chip` -- chip con `.lc-icon` (icono bloque) + texto; estados `active-gl/ul/ml`
- `.options-strip` -- `flex-direction: column; gap: 10px`
- `.opt-row` -- `display: flex; align-items: center; gap: 8px`
- `.opt-label` -- `width: 44px; flex-shrink: 0; font-family: var(--mono)`

Las clases `.pill`, `.pill-dist`, `.pill-nivel`, `.pill-on` son existentes -- NO modificar.
La clase `.group-ivs-card` es existente -- NO modificar, solo asegurar que se renderiza correctamente en columna.

---

## Notes

- Referencia visual: `docs/mockups/prototypes/01-mobile-ui.html` -- seccion `.league-section` y `.options-strip`
- El estado de seleccion de ligas/dist/nivel lo maneja el componente TS existente; solo cambia el template HTML mobile
- **BUG-SP5-004 abierto:** `.league-chip` sin `min-width: 0` causa que `repeat(3,1fr)` no se respete -- el grid desborda 203px. Fix: `min-width: 0` en `.league-chip` dentro del `@media (max-width: 768px)` de `league-selector.component.css`
- **BUG-SP5-005 derivado:** header PVP desborda derecha (mismo origen)
- **BUG-SP5-006 derivado:** tab "Busqueda manual" cortada (mismo origen)

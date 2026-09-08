# US-042 -- Raids mobile (tabla -> lista)

**Sprint:** 6
**Story Points:** 2
**Priority:** High
**Status:** Done
**Dependencies:** US-032 (bottom-nav), `BreakpointObserver` CDK

---

## User Story

> Como usuario mobile, quiero ver mis feeds de raids como lista vertical con dot de nivel coloreado, para identificar rapidamente el tier sin scroll horizontal.

---

## Problem

La tabla de Raids tiene 6 columnas (nombre, niveles, boost, ex gym, distancia, acciones). En mobile produce scroll horizontal. Los chips de nivel son pequenos y dificiles de tocar.

---

## Acceptance Criteria

- [x] `@if (isMobile())` bifurca template: tabla en desktop, `.raids-list` en mobile
- [x] `.raids-list` muestra todos los raids de `state.raids()`
- [x] `.raid-item` por cada raid: dot de nivel + info + acciones
- [x] `.raid-lvl-dot` color segun nivel dominante del raid:
  - Solo T1/T1+ = `.t1` verde `#00e676`
  - Solo T3/T3+ = `.t3` azul `#0099ff`
  - T5/T5+ (con o sin otros) = `.t5` rojo `#ef4444`
  - Mega/Mega+ (con o sin otros) = `.mega` purpura `#a855f7`
  - Mezcla sin T5/Mega = `.mix` gris
- [x] `.raid-name` nombre del feed visible
- [x] Niveles como tags individuales en `.raid-meta`
- [x] Boost visible: tag verde "Si" o tag gris "No"
- [x] Ex Gym visible: tag naranja "Si" o tag gris "No"
- [x] Distancia visible: valor o "Libre"
- [x] Botones editar y eliminar en cada fila
- [x] Boton `+ Nuevo raid` abre `modalOpen`
- [x] Botones Import/Export con `tb-action-btn` + SVG (mismo estilo que favs/feeds)
- [x] Search text con `searchQ` signal + `filtered()` computed (desktop y mobile)
- [x] Icono trash SVG inline en boton eliminar (desktop tabla y mobile cards)
- [x] `doExport()` descarga `raids.json`
- [x] Stat row visible: total feeds / con boost / ex gym
- [x] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [x] Zero regresion en desktop

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/raids.component.ts` | Agregar `isMobile` signal, bifurcar template, agregar bloque mobile |
| `src/styles.css` | Agregar `.raids-list`, `.raid-item`, `.raid-lvl-dot` y modificadores `.t1/.t3/.t5/.mega/.mix`, `.raid-info`, `.raid-name`, `.raid-meta`, `.raid-actions` dentro de `@media (max-width: 768px)` |

---

## Notes

- Logica de nivel dominante: helper privado `getRaidDotClass(levels: number[]): string`.
- Mockup de referencia: `docs/mockups/prototypes/02-mobile-epic.html` -- screen "Raids".
- Patron `.raid-item` es la base para US-043 (quests) -- definir en `styles.css` como clase compartida.

# US-042 -- Raids mobile (tabla -> lista)

**Sprint:** 6
**Story Points:** 2
**Priority:** High
**Status:** Pending
**Dependencies:** US-032 (bottom-nav), `BreakpointObserver` CDK

---

## User Story

> Como usuario mobile, quiero ver mis feeds de raids como lista vertical con dot de nivel coloreado, para identificar rapidamente el tier sin scroll horizontal.

---

## Problem

La tabla de Raids tiene 6 columnas (nombre, niveles, boost, ex gym, distancia, acciones). En mobile produce scroll horizontal. Los chips de nivel son pequenos y dificiles de tocar.

---

## Acceptance Criteria

- [ ] `@if (isMobile())` bifurca template: tabla en desktop, `.raids-list` en mobile
- [ ] `.raids-list` muestra todos los raids de `state.raids()`
- [ ] `.raid-item` por cada raid: dot de nivel + info + acciones
- [ ] `.raid-lvl-dot` color segun nivel dominante del raid:
  - Solo T1/T1+ = `.t1` verde `#00e676`
  - Solo T3/T3+ = `.t3` azul `#0099ff`
  - T5/T5+ (con o sin otros) = `.t5` rojo `#ef4444`
  - Mega/Mega+ (con o sin otros) = `.mega` purpura `#a855f7`
  - Mezcla sin T5/Mega = `.mix` gris
- [ ] `.raid-name` nombre del feed visible
- [ ] Niveles como tags individuales en `.raid-meta`
- [ ] Boost visible: tag verde "Si" o tag gris "No"
- [ ] Ex Gym visible: tag naranja "Si" o tag gris "No"
- [ ] Distancia visible: valor o "Libre"
- [ ] Botones editar y eliminar en cada fila
- [ ] Boton `+ Nuevo raid` abre `modalOpen`
- [ ] Boton `Pegar JSON` abre `pasteOpen`
- [ ] Stat row visible: total feeds / con boost / ex gym
- [ ] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [ ] Zero regresion en desktop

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

# US-043 -- Misiones mobile (tabla -> lista)

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-032 (bottom-nav), US-042 (patron `.raid-item` compartido)

---

## User Story

> Como usuario mobile, quiero ver mis misiones como lista vertical con el ID del pokemon recompensa visible, para gestionar mis quests sin scroll horizontal.

---

## Problem

La tabla de Misiones tiene 5 columnas (nombre, pokemon ID, distancia, prioridad, acciones). En mobile produce scroll horizontal y los valores de columna son dificiles de leer.

---

## Acceptance Criteria

- [x] `@if (isMobile())` bifurca template: tabla en desktop, `.quests-list` en mobile
- [x] `.quests-list` muestra todos los quests de `state.quests()`
- [x] `.quest-item` por cada mision: badge pokemon + info + acciones
- [x] `.quest-pkmn-badge` muestra `#{{ q.r_i }}` del pokemon recompensa (color `var(--accent2)`)
- [x] `.quest-name` nombre de la mision con ellipsis
- [x] Distancia visible: valor en km o "Libre"
- [x] Prioridad visible: `Prio {{ q.priority || 0 }}`
- [x] Botones editar y eliminar en cada fila
- [x] Boton `+ Nueva mision` abre `modalOpen`
- [x] Boton `Pegar JSON` abre `pasteOpen`
- [x] Stat row visible: total misiones / con distancia / alta prioridad (priority >= 1)
- [x] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [x] Zero regresion en desktop
- [x] Search text input con lupa SVG (paridad raids/favs/feeds) -- desktop y mobile
- [x] Boton eliminar usa SVG trash inline (paridad raids/feeds) -- desktop y mobile
- [x] Botones Import/Export con diseno `tb-action-btn` + SVG (paridad raids); `doExport()` descarga quests.json

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/quests.component.ts` | Agregar `isMobile` signal, bifurcar template, agregar bloque mobile |
| `src/styles.css` | Agregar `.quests-list`, `.quest-item`, `.quest-pkmn-badge`, `.quest-info`, `.quest-name`, `.quest-meta`, `.quest-meta-lbl`, `.quest-actions` dentro de `@media (max-width: 768px)` |

---

## Notes

- Patron visual identico a US-042 (raids); solo cambia el dot por `.quest-pkmn-badge` rectangular.
- Mockup de referencia: `docs/mockups/prototypes/02-mobile-epic.html` -- screen "Misiones".
- "Alta prioridad" en stat row = `state.quests().filter(q => (q.priority || 0) >= 1).length`.

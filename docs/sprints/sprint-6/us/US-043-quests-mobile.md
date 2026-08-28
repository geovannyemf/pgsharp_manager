# US-043 -- Misiones mobile (tabla -> lista)

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-032 (bottom-nav), US-042 (patron `.raid-item` compartido)

---

## User Story

> Como usuario mobile, quiero ver mis misiones como lista vertical con el ID del pokemon recompensa visible, para gestionar mis quests sin scroll horizontal.

---

## Problem

La tabla de Misiones tiene 5 columnas (nombre, pokemon ID, distancia, prioridad, acciones). En mobile produce scroll horizontal y los valores de columna son dificiles de leer.

---

## Acceptance Criteria

- [ ] `@if (isMobile())` bifurca template: tabla en desktop, `.quests-list` en mobile
- [ ] `.quests-list` muestra todos los quests de `state.quests()`
- [ ] `.quest-item` por cada mision: badge pokemon + info + acciones
- [ ] `.quest-pkmn-badge` muestra `#{{ q.r_i }}` del pokemon recompensa (color `var(--accent2)`)
- [ ] `.quest-name` nombre de la mision con ellipsis
- [ ] Distancia visible: valor en km o "Libre"
- [ ] Prioridad visible: `Prio {{ q.priority || 0 }}`
- [ ] Botones editar y eliminar en cada fila
- [ ] Boton `+ Nueva mision` abre `modalOpen`
- [ ] Boton `Pegar JSON` abre `pasteOpen`
- [ ] Stat row visible: total misiones / con distancia / alta prioridad (priority >= 1)
- [ ] `isMobile` via `BreakpointObserver('(max-width: 768px)')`
- [ ] Zero regresion en desktop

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

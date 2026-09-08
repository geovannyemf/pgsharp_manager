# US-060 -- Feeds Mobile: Cards Expandibles, Chips y Multiseleccion

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Done
**Dependencies:** US-035

---

## User Story

> As a mobile user, I want each feed card to show key info at a glance with chips, expand on tap to see stats, and support bulk deletion via long-press selection, so that I can manage my feeds efficiently without visual clutter.

---

## Problem

US-035 implemento la lista vertical basica. Los datos se mostraban como texto plano sin jerarquia (todo el mismo peso visual), el usuario no distinguia que dato era que, y no habia forma de eliminar varios feeds a la vez en mobile.

---

## Acceptance Criteria

- [x] Card colapsada muestra: dot-liga + nombre + chevron + chips (IV, Nivel, Distancia, Notif, pkm count)
- [x] Chips tienen icono SVG 9px + valor, tokens del design system (--accent, --muted, --border)
- [x] Tap en card expande/colapsa seccion de detalle con grid ATK/DEF/STA + botones Editar/Eliminar
- [x] Detalle expandido tiene label "Stats minimos" como titulo de seccion
- [x] Long-press (500ms) activa modo seleccion -- dot reemplazado por circulo check
- [x] En modo seleccion: tap = toggle check; barra contextual muestra X / contador / Todos / papelera
- [x] Deseleccionar el ultimo item sale del modo seleccion automaticamente
- [x] Liga dots homologados al patron PVP: borde + fondo rgba .10 (GL=#ff3d6b, UL=#00e5ff, ML=#c6a500)
- [x] Icono notificacion usa SVG inline (campana), no emoji -- compatible con Android
- [x] Chip pokemon count usa --accent (cyan-verde), no naranja
- [x] Audit design system: todos los tokens son canonicos (--border, --accent, --warn, no --border2/--surface3)

---

## Files Modified

| File | Action |
|---|---|
| `src/app/pages/feeds.component.ts` | Template mobile completo + signals `expanded`, `selectMode`, metodos `tapItem`, `startLongPress`, `toggleExpand`, `exitSelectMode` |
| `src/styles.css` | `.feed-league-dot` rediseñado: chip pill borde+rgba .10, patron PVP |

---

## Design Reference

- `docs/design/DESIGN.md` seccion 8.13 (actualizada)
- `docs/mockups/01-mobile-ui.md` seccion Feeds Pokemon (actualizada)

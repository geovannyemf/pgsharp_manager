# US-032 -- Bottom Nav Mobile

**Sprint:** 5
**Story Points:** 3
**Priority:** High
**Status:** Done
**Dependencies:** --

---

## User Story

> As a mobile user, I want a bottom navigation bar instead of the sidebar, so that I can switch between sections with one thumb tap without losing screen space.

---

## Problem

El sidebar ocupa 220px de ancho en desktop. En mobile queda oculto o comprimido y no es accesible con el pulgar. No hay navegacion principal en mobile.

---

## Acceptance Criteria

- [x] El sidebar desaparece completamente en `max-width: 768px`
- [x] Aparece un bottom-nav sticky de 56px con 5 items: Favoritos / Feeds / Raids / Misiones / PVP
- [x] Cada item tiene icono + label + badge de conteo (cuando aplica)
- [x] El item activo se resalta con `var(--accent2)` (cyan)
- [x] El bottom-nav no tapa el contenido expandido -- `.card-list-mobile` tiene `padding-bottom: 60px`
- [x] En desktop (> 768px) el bottom-nav no aparece y el sidebar funciona igual

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/app.component.html` | Agregar `<app-bottom-nav>` fuera del grid principal; ocultar `.sidebar` con media query |
| `src/styles.css` | Agregar `@media (max-width: 768px) { .sidebar { display: none; } }` |
| `src/app/shared/bottom-nav.component.ts` | Crear componente nuevo con template + CSS |

---

## Layout del bottom-nav

```
[ ⭐ Favoritos ] [ 📋 Feeds 30 ] [ 🗺 Raids 8 ] [ 📌 Misiones 16 ] [ ⚔ PVP ]
```

Clases nuevas (ver mockup para estilos exactos):
- `.bottom-nav` -- `display: flex; height: 56px; background: var(--surface); border-top: 1px solid var(--border); position: sticky; bottom: 0; z-index: 20`
- `.bnav-item` -- `flex: 1; flex-direction: column; align-items: center`
- `.bnav-badge` -- pill rojo absoluto sobre el icono, `top: 8px; right: calc(50% - 16px)`
- `.bnav-item.active .bnav-label` -- color `var(--accent2)`

---

## Notes

- `isMobile` via `BreakpointObserver` de `@angular/cdk/layout`: `'(max-width: 768px)'`
- El componente bottom-nav debe recibir los mismos badges/counts que el sidebar (Feeds count, Raids count, Misiones count)
- Referencia visual: `docs/mockups/prototypes/01-mobile-ui.html` -- seccion bottom-nav

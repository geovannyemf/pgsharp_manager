# US-035 -- Feeds Pokemon: Lista Vertical Mobile

**Sprint:** 5
**Story Points:** 2
**Priority:** Medium
**Status:** In Progress
**Dependencies:** US-032

---

## User Story

> As a mobile user, I want to see my Feeds Pokemon as a vertical list with league indicator, feed name, evo chain, and count, so that I can review all feeds without horizontal scrolling.

---

## Problem

La pantalla de Feeds Pokemon usa una tabla o layout horizontal que en mobile requiere scroll lateral. La cadena evolutiva y el contador de pokemons quedan fuera de pantalla.

---

## Acceptance Criteria

- [ ] En mobile la tabla/grid de feeds desaparece; aparece `.feeds-list` con una fila por feed
- [ ] Cada fila muestra: dot de liga (GL/UL/ML con color) + nombre del feed (ellipsis) + evo chain (mono, muted) + contador (pill redondeado)
- [ ] El dot de liga usa los estilos `.fld-gl`, `.fld-ul`, `.fld-ml` (circulo 28px con texto de liga)
- [ ] Header de seccion con label "Feeds Pokemon" + count total
- [ ] En desktop (> 768px) el layout actual no cambia

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/feeds-pokemon/feeds-pokemon.component.html` | Agregar `@if (isMobile)` con `.feeds-list`; mantener tabla en `@else` |
| `src/app/pages/feeds-pokemon/feeds-pokemon.component.css` | Agregar clases nuevas dentro de `@media (max-width: 768px)` |
| `src/app/pages/feeds-pokemon/feeds-pokemon.component.ts` | Inyectar `BreakpointObserver`; exponer `isMobile` |

---

## Estructura HTML

```html
<div class="feeds-section-header">
  <span class="fsh-label">Feeds Pokemon</span>
  <span class="fsh-count">{{ feeds.length }} feeds</span>
</div>

<div class="feeds-list">
  <div class="feed-item" *ngFor="let feed of feeds">
    <div class="feed-league-dot" [class]="'fld-' + feed.league.toLowerCase()">
      {{ feed.league }}
    </div>
    <div class="feed-info">
      <div class="feed-name">{{ feed.name }}</div>
      <div class="feed-meta">{{ feed.evoChain }}</div>
    </div>
    <span class="feed-count">{{ feed.count }}</span>
  </div>
</div>
```

---

## Clases nuevas (mobile-only)

| Clase | Descripcion |
|---|---|
| `.feeds-section-header` | Header flex row: label (flex: 1) + count |
| `.feeds-list` | `flex-direction: column; gap: 1px; background: var(--border)` |
| `.feed-item` | Flex row: dot + info + count, padding 12px 14px |
| `.feed-league-dot` | Circulo 28px, texto GL/UL/ML |
| `.fld-gl` | `background: rgba(255,61,107,.15); color: var(--gl); border: 1.5px solid rgba(255,61,107,.35)` |
| `.fld-ul` | `background: rgba(0,229,255,.1); color: var(--ul); border: 1.5px solid rgba(0,229,255,.3)` |
| `.fld-ml` | `background: rgba(198,165,0,.12); color: var(--ml); border: 1.5px solid rgba(198,165,0,.3)` |
| `.feed-info` | Flex: 1, min-width: 0 (para ellipsis) |
| `.feed-name` | Oxanium bold, text-overflow ellipsis |
| `.feed-meta` | Space Mono, muted2, evo chain |
| `.feed-count` | Pill redondeado, surface2 + border, mono |

---

## Notes

- Referencia visual: `docs/mockups/prototypes/01-mobile-ui.html` -- seccion screen-feeds.
- Si el componente de Feeds no existe con ese nombre exacto, buscar el componente que lista los feeds en el sidebar o en la pagina principal.

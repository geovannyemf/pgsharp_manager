# US-034 -- PVP Generator: Tabla → Cards Expandibles Mobile

**Sprint:** 5
**Story Points:** 5
**Priority:** High
**Status:** In Progress
**Dependencies:** US-033

---

## User Story

> As a mobile user, I want the PVP results to appear as expandable cards instead of a horizontal table, so that I can see rank, IVs, CP, level, and feeds without scrolling sideways.

---

## Problem

La tabla de resultados (`results-table`) tiene 7+ columnas (checkbox, rank, pokemon, IVs, nivel, CP, feeds, acciones). En mobile produce scroll horizontal inevitable y los botones de accion quedan fuera de la pantalla.

---

## Acceptance Criteria

- [x] En mobile la tabla desaparece; en su lugar aparece `.card-list-mobile` con una card por fila
- [x] Cada card muestra en la fila principal: rank badge + nombre + IVs coloreados (ATK/DEF/HP) + chevron
- [ ] La subtitulo de la card muestra: `CP XXXX · LV XX`
- [x] Una franja lateral de 3px indica la liga via CSS custom property `--card-lc`
- [ ] Rank badges: `rank-1` (dorado), `rank-2` (plata), `rank-3` (bronce), `rank-other` (gris) -- clases existentes
- [x] Al tocar la card se expande y muestra: grid 3 celdas (CP / Nivel / Rank) + feeds como tags + botones "Detalle" y "Agregar a Feeds"
- [x] Al tocar de nuevo la card se colapsa
- [x] Los group block headers (agrupados por liga/cup) se conservan identicos al desktop
- [ ] La selection toolbar (checkbox "Feeds a agregar") aparece encima de la lista
- [ ] `.card-list-mobile` tiene `padding-bottom: 60px` para no quedar tapado por bottom-nav
- [x] En desktop (> 768px) la tabla original funciona sin cambios

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/pvp-generator/results-table.component.html` | Agregar `@if (isMobile)` con bloque `.card-list-mobile`; mantener tabla en `@else` |
| `src/app/pages/pvp-generator/results-table.component.css` | Agregar todas las clases nuevas dentro de `@media (max-width: 768px)` |
| `src/app/pages/pvp-generator/results-table.component.ts` | Inyectar `BreakpointObserver`; exponer `isMobile` signal/observable |

---

## Estructura HTML de cada card

```html
<!-- contenedor -->
<div class="card-list-mobile">

  <!-- group header (existente, sin cambios) -->
  <div class="group-block-header">
    <div class="group-block-meta">
      <div class="gb-dot"></div>
      <span class="group-block-label">Battle Frontier Cup</span>
      <span class="group-block-count">5 encontrados</span>
    </div>
    <span class="group-block-chevron">▾</span>
  </div>

  <!-- card -->
  <div class="poke-card" [style]="'--card-lc: var(--' + leagueColor + ')'"
       [class.expanded]="card.expanded" (click)="toggleCard(card)">
    <div class="card-main">
      <div class="rank-badge" [class]="rankClass(card.rank)">{{ card.rank }}</div>
      <div class="card-info">
        <div class="card-name">{{ card.pokemon }}</div>
        <div class="card-sub">CP {{ card.cp }} · LV {{ card.level }}</div>
      </div>
      <div class="card-right">
        <div class="iv-row">
          <span class="iv-val atk">{{ card.atk }}</span>
          <span class="iv-val def">{{ card.def }}</span>
          <span class="iv-val hp">{{ card.hp }}</span>
        </div>
        <span class="card-expand">▾</span>
      </div>
    </div>
    <div class="card-detail">
      <div class="detail-stats">
        <div class="dstat"><div class="dstat-label">CP</div><div class="dstat-val">{{ card.cp }}</div></div>
        <div class="dstat"><div class="dstat-label">Nivel</div><div class="dstat-val">{{ card.level }}</div></div>
        <div class="dstat"><div class="dstat-label">Rank</div><div class="dstat-val">#{{ card.rank }}</div></div>
      </div>
      <div class="detail-feeds-label">Feeds disponibles</div>
      <div class="feed-tags">
        <span class="feed-tag" *ngFor="let f of card.feeds">{{ f }}</span>
      </div>
      <div class="detail-actions">
        <button class="da-btn ghost">Detalle</button>
        <button class="da-btn primary">Agregar a Feeds</button>
      </div>
    </div>
  </div>

</div>
```

---

## Clases nuevas (mobile-only)

| Clase | Descripcion |
|---|---|
| `.card-list-mobile` | Contenedor, `flex-direction: column; gap: 1px; background: var(--border); padding-bottom: 60px` |
| `.poke-card` | Card individual, `padding-left: 18px` para la franja lateral |
| `.poke-card::before` | Franja 3px izquierda, color via `var(--card-lc, var(--border))` |
| `.poke-card.expanded` | `background: var(--surface)` |
| `.card-main` | Flex row alineado |
| `.card-info` | Flex: 1, nombre + subtitulo |
| `.card-right` | Align-end: iv-row + chevron |
| `.iv-row` | Flex row de pills iv-val |
| `.card-expand` | Chevron, `rotate(180deg)` al expandir |
| `.card-detail` | `display: none` → `display: block` en `.expanded` |
| `.detail-stats` | Grid 3 columnas de `.dstat` |
| `.dstat` / `.dstat-label` / `.dstat-val` | Celda con label uppercase + valor mono |
| `.detail-feeds-label` | Label de seccion feeds |
| `.feed-tags` / `.feed-tag` | Flex wrap de tags mono |
| `.da-btn.ghost` / `.da-btn.primary` | Botones de accion en card expandida |

---

## Helper TS

```typescript
rankClass(rank: number): string {
  if (rank === 1) return 'rank-1';
  if (rank === 2) return 'rank-2';
  if (rank === 3) return 'rank-3';
  return 'rank-other';
}
```

---

## Notes

- La logica de seleccion (checkbox), agrupacion y expansion de grupos ya existe en el componente TS -- no duplicar.
- `--card-lc` es una CSS custom property inline por card; el valor depende de la liga del grupo: `var(--gl)`, `var(--ul)`, `var(--ml)`.
- Referencia visual: `docs/mockups/prototypes/01-mobile-ui.html` -- seccion screen-pvp cards.

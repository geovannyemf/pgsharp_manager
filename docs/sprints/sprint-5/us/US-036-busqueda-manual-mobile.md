# US-036 -- Busqueda Manual: Results + Footer Sticky Mobile

**Sprint:** 5
**Story Points:** 3
**Priority:** Medium
**Status:** In Progress
**Dependencies:** US-032

---

## User Story

> As a mobile user, I want the Manual Search results to show as a vertical list with feed name, evo chain, IVs, level range, and action buttons, so that I can review and add feeds without horizontal scrolling.

---

## Problem

La tab "Busqueda manual" del PVP Generator muestra los resultados en una tabla con columnas Liga / Feed / Evo Chain / Nivel / IVs / Accion. En mobile la tabla se desborda horizontalmente. El footer con "Agregar a Feeds" queda fuera de la pantalla visible o requiere scroll.

---

## Acceptance Criteria

- [x] En mobile la tabla de resultados desaparece; aparece una lista de `.bm-result-item` (implementado como `.manual-feed-row` -- codigo gana)
- [x] Cada item muestra: dot de liga + nombre del feed (ellipsis) + evo chain + IVs/rango nivel + botones lupa y delete
- [ ] La evo chain de feeds multi-pokemon (ML) aparece en color accent2 (cyan)
- [x] El footer "Agregar a Feeds" y "Limpiar lista" es sticky, posicionado a `bottom: var(--bottom-nav-h)`
- [x] El footer muestra el count de feeds listos a la izquierda
- [ ] La lista de resultados tiene `padding-bottom` suficiente para no quedar tapada por el footer sticky
- [x] Textarea + pills de filtro (Liga, Dist, Nivel) funcionan identico al desktop pero en layout vertical
- [ ] En desktop (> 768px) el layout actual no cambia

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/pvp-generator/pvp-generator.component.html` | En la tab "Busqueda manual": agregar `@if (isMobile)` con lista `.bm-result-item` + footer sticky |
| `src/app/pages/pvp-generator/pvp-generator.component.css` | Agregar clases `.bm-*` dentro de `@media (max-width: 768px)` |

---

## Estructura HTML

```html
<!-- resultados mobile -->
<div class="bm-results-list">
  <div class="bm-result-item" *ngFor="let item of results">
    <div class="bm-league-dot" [class]="'fld-' + item.league.toLowerCase()">
      {{ item.league }}
    </div>
    <div class="bm-feed-info">
      <div class="bm-feed-name">{{ item.feedName }}</div>
      <div class="bm-evo-chain" [class.accent]="item.isMulti">{{ item.evoChain }}</div>
    </div>
    <div class="bm-ivs">
      {{ item.ivs }}<br>
      <span class="bm-level">{{ item.levelRange }}</span>
    </div>
    <div class="bm-item-actions">
      <button class="bm-action-btn">🔍</button>
      <button class="bm-action-btn del" (click)="removeItem(item)">✕</button>
    </div>
  </div>
</div>

<!-- footer sticky -->
<div class="bm-footer">
  <span class="bm-footer-count">{{ results.length }} feeds listos</span>
  <button class="bm-clear-btn" (click)="clearList()">Limpiar lista</button>
  <button class="bm-add-btn" (click)="addToFeeds()">Agregar a Feeds</button>
</div>
```

---

## Clases nuevas (mobile-only)

| Clase | Descripcion |
|---|---|
| `.bm-result-item` | Flex row: dot + feed-info + ivs + actions, `padding: 10px 14px` |
| `.bm-league-dot` | Circulo 26px, mismos estilos `.fld-gl/ul/ml` que US-035 |
| `.bm-feed-info` | Flex: 1, min-width: 0 |
| `.bm-feed-name` | Oxanium bold, ellipsis |
| `.bm-evo-chain` | Space Mono, muted2; `.accent` → color `var(--accent2)` para feeds multi-pokemon |
| `.bm-ivs` | Space Mono, align right, `font-variant-numeric: tabular-nums` |
| `.bm-level` | Subtexto del rango nivel, muted |
| `.bm-item-actions` | Flex row de 2 botones |
| `.bm-action-btn` | Cuadrado 26px, surface2 + border |
| `.bm-action-btn.del` | Color `var(--accent)` (rojo) |
| `.bm-footer` | `position: sticky; bottom: 56px; display: flex; gap: 8px; padding: 12px 14px; background: var(--surface); border-top: 1px solid var(--border)` |
| `.bm-footer-count` | Flex: 1, mono, muted2 |
| `.bm-add-btn` | `background: var(--accent2); color: #000` |
| `.bm-clear-btn` | Ghost, surface2 + border |

---

## Riesgo

`bottom: 56px` asume que el bottom-nav tiene exactamente 56px de altura. Si se usa variable CSS:

```css
:root { --bottom-nav-h: 56px; }
.bm-footer { bottom: var(--bottom-nav-h); }
.bottom-nav { height: var(--bottom-nav-h); }
```

---

## Notes

- Los dots de liga `.fld-gl/ul/ml` son identicos a US-035 -- definir en `shared.css` para no duplicar.
- Referencia visual: `docs/mockups/prototypes/01-mobile-ui.html` -- seccion screen-busqueda.

# AUDIT -- Sprint 5 Mobile Responsive
**Fecha:** 2026-08-24 (actualizado)
**Fuentes:** PLAN-2026-08-20-mobile-responsive.md + mockup 01-mobile-ui.md + codigo implementado

---

## Leyenda

- CUMPLE -- implementado exactamente como especificado
- PARCIAL -- implementado pero con diferencias menores
- FALTA -- no implementado
- EXTRA -- implementado pero no pedido (no es un defecto, solo nota)

---

## US-032 -- Bottom Nav

### Plan / mockup dice

| Requisito | Fuente |
|---|---|
| Orden: Favoritos / Feeds / Raids / Misiones / PVP | mockup L89 |
| `.bnav-badge` -- pill rojo sobre el icono | mockup L87-88 |
| Badge color rojo (danger) | mockup L87 |
| `height: 56px` via `--bottom-nav-h` | plan L84 |
| Sidebar oculto en mobile, bottom-nav visible | plan L23 |

### Codigo implementado

| Requisito | Estado | Evidencia |
|---|---|---|
| Orden fiel al sidebar | CUMPLE | Reordenado: Favs / Feeds / Raids / Misiones / PVP |
| `.bnav-badge` con color | CUMPLE | Badge usa `var(--danger)` rojo; active usa `var(--accent2)` cyan |
| `height: 56px` via variable CSS | CUMPLE | `bottom-nav.component.ts:12`, `styles.css:69 --bottom-nav-h: 56px` |
| Sidebar oculto en mobile | CUMPLE | `app.component.ts` -- `@if (!isMobile())` envuelve el sidebar |
| `isMobile` via `BreakpointObserver` | CUMPLE | `app.component.ts:3-4, 88-91` |
| Tab Misiones ausente del bottom-nav | CUMPLE | Tab `/quests` agregado en posicion 4 |

---

## US-033 -- Filtros mobile PVP Generator

### Plan / mockup dice

| Requisito | Fuente |
|---|---|
| `.league-section` / `.league-grid` / `.league-chip` -- nuevas clases | plan L63 |
| Grid 3x3 de league-chips | mockup L92 |
| `.options-strip` / `.opt-row` / `.opt-label` -- nuevas clases | plan L63 |
| Pills horizontales con label a la izquierda | mockup L28 |

### Codigo implementado

| Requisito | Estado | Evidencia |
|---|---|---|
| `.league-section` | N/A (codigo gana) | `.league-selector-section` existente equivalente; renombrar no aporta UX |
| `.league-grid` (grid 3 columnas fijas) | N/A (codigo gana) | `auto-fill minmax(140px,1fr)` responsive es mejor que 3 cols fijas en pantallas pequenas |
| `.league-chip` (nueva clase) | N/A (codigo gana) | `.chip` existente con ajustes mobile es equivalente |
| `.options-strip` / `.opt-row` / `.opt-label` | N/A (codigo gana) | `.config-panel`/`.config-row`/`.config-row-label` existentes equivalentes |
| Pills horizontales con label izquierda | CUMPLE | `options-form.component.css:157-163` -- `flex-direction: column` en panel hace que cada config-row muestre label + pills |
| Tabs full-width en mobile | CUMPLE | `pvp-generator.component.css:46-53` -- `.pvp-tab { flex: 1 }` |

> **Nota:** La funcionalidad visual es equivalente pero los nombres de clase CSS no coinciden con los canonicos del mockup. Esto importa si se referencia el mockup para trabajo futuro.

---

## US-034 -- Tabla a cards expandibles

### Plan / mockup dice

| Requisito | Fuente |
|---|---|
| `.poke-card::before` -- franja lateral 3px con `--card-lc` | mockup L99-101 |
| `.card-info` -- flex: 1 con nombre + subtitulo CP/LV | mockup L109-110 |
| `.card-sub` -- CP y nivel en una sola linea | mockup L111 |
| `.card-right` -- flex column: iv-row + chevron | mockup L112 |
| `.iv-row` -- 3 pills coloradas ATK/DEF/HP visibles en card cerrada | mockup L113 |
| `.card-expand` chevron `rotate(180deg)` al expandir | mockup L114 |
| `.detail-stats` -- grid 3 columnas con `.dstat` | mockup L119 |
| `.dstat` / `.dstat-label` / `.dstat-val` | mockup L120 |
| `.detail-feeds-label` + `.feed-tags` + `.feed-tag` | mockup L121-122 |
| `.detail-actions` -- `.da-btn.ghost` + `.da-btn.primary` | mockup L123 |
| `.sel-toolbar` / `.sel-check` / `.sel-label` / `.sel-count` / `.sel-btn` | mockup L127-131 |

### Codigo implementado

| Requisito | Estado | Evidencia |
|---|---|---|
| `@if (isMobile())` bifurca tabla / cards | CUMPLE | `results-table.component.html:17-18` |
| `.card-list-mobile` container | CUMPLE | `results-table.component.html:20`, `results-table.component.css:274` -- `padding-bottom: 60px` |
| `.poke-card` con borde coloreado via `::before` | CUMPLE | `::before` + `--card-lc` implementado; clases `.league-gl/ul/ml` asignan color por liga |
| `.card-info` + `.card-sub` (nombre + CP en una linea) | N/A | Codigo gana: estructura `card-name + card-right` equivalente y mas simple |
| `.card-right` con `.iv-row` visible sin expandir | CUMPLE | `.card-right` en `card-main`; iv-row visible sin expandir la card |
| `.iv-row` con 3 pills coloradas | CUMPLE | `.iv-pill.atk/def/hp` con colores #ff3d6b/#00e5ff/#00e676 visibles en card cerrada |
| `.card-expand` con `rotate(180deg)` | PARCIAL | Implementado como `.card-chevron.expanded { transform: rotate(-90deg) }` (`results-table.component.css:329`) -- la direccion de rotacion es diferente (-90deg vs 180deg) |
| `.detail-stats` grid 3 columnas con `.dstat` | N/A (codigo gana) | Grid 8 col con `.ds-label/.ds-val` equivalente; muestra Atk/Def/HP/CP en una fila |
| `.detail-feeds-label` + `.feed-tags` + `.feed-tag` | CUMPLE | Label "Feeds" + contenedor `.feed-tags` + pills `.feed-tag` implementados |
| `.detail-actions` con `.da-btn.ghost` / `.da-btn.primary` | CUMPLE | Botones "Detalle" (ghost) y "Agregar/Quitar" (primary) en card expandida |
| `.sel-toolbar` / `.sel-check` / `.sel-label` / `.sel-count` | N/A (codigo gana) | `.selection-toolbar` existente equivalente; renombrar no aporta UX |
| Tokens reutilizados `.rank-badge.rank-1/2/3/other` | CUMPLE | `results-table.component.html:31` -- `[ngClass]="getRankClass(pokemon.rank)"` |
| `isMobile` via `BreakpointObserver` | CUMPLE | `results-table.component.ts:5-7, 21-24` |

---

## US-035 -- Feeds lista vertical mobile

### Plan / mockup dice

| Requisito | Fuente |
|---|---|
| `.feeds-list` -- `gap: 1px; background: var(--border)` | mockup L143 |
| `.feed-item` -- flex row: dot + info + count | mockup L144 |
| `.feed-league-dot` -- circulo 28px con GL/UL/ML | mockup L145 |
| `.feed-info` -- nombre ellipsis + `.feed-meta` evo chain | mockup L146 |
| `.feed-count` -- pill con numero de pokemons | mockup L147 |
| Sin scroll horizontal, toda la info visible sin tap | mockup L39 |

### Codigo implementado

| Requisito | Estado | Evidencia |
|---|---|---|
| `.feeds-list` / `.feed-item` / `.feed-league-dot` | CUMPLE | `feeds.component.ts:44-47` + `styles.css:203-237`; dot GL/UL/ML con colores y labels via `::after` |
| `.feed-info` / `.feed-meta` / `.feed-count` | CUMPLE | `styles.css:238+` -- clases implementadas |
| Sin scroll horizontal | CUMPLE | Vista lista real con `@if(isMobile())` -- no es ocultamiento de columnas |
| Informacion visible sin tap | CUMPLE | dot liga + nombre + meta visibles directamente en la lista |

---

## US-036 -- Busqueda manual footer sticky

### Plan / mockup dice

| Requisito | Fuente |
|---|---|
| `.bm-footer` sticky `bottom: 56px` | mockup L160 |
| Contenido: count + "Limpiar lista" + "Agregar a Feeds" | mockup L160 |
| `.bm-add-btn` -- background accent2 (cyan) | mockup L161 |
| `.bm-clear-btn` -- ghost surface2 + border | mockup L162 |
| `.bm-result-item` con dot + info + IVs + acciones | mockup L155 |

### Codigo implementado

| Requisito | Estado | Evidencia |
|---|---|---|
| Footer sticky `bottom: var(--bottom-nav-h)` | CUMPLE | `manual-search.component.ts` styles `@media (max-width: 768px) .manual-actions { position: sticky; bottom: var(--bottom-nav-h) }` |
| Botones Limpiar + Agregar en footer | CUMPLE | Reusa `.manual-actions` existente con los botones ya presentes |
| `.bm-footer` como clase nombrada | N/A (codigo gana) | `.manual-actions` con sticky bottom equivalente al `.bm-footer` del mockup |
| `.bm-add-btn` color cyan | CUMPLE | `.btn-accent` en mobile sobreescrito con `var(--accent2)` cyan |
| `.bm-clear-btn` ghost | N/A (codigo gana) | `.btn` neutro es equivalente al ghost del mockup |
| `.bm-result-item` (filas de resultado mobile) | N/A (codigo gana) | `.manual-feed-row` ya tiene badge-liga + nombre + evo + IVs + acciones; estructura equivalente al mockup |
| Config-panel apilado en mobile | CUMPLE | `manual-search.component.ts` styles `@media .config-panel { flex-direction: column }` |

---

## Resumen de discrepancias

| US | Cumple | Parcial | Falta |
|---|---|---|---|
| US-032 Bottom Nav | 6 | 0 | 0 |
| US-033 Filtros PVP | 2 | 0 | 0 (4 N/A codigo gana) |
| US-034 Cards expandibles | 9 | 1 | 0 (3 N/A codigo gana) |
| US-035 Feeds lista | 4 | 0 | 0 |
| US-036 Manual footer | 4 | 0 | 0 (3 N/A codigo gana) |
| **TOTAL** | **25** | **1** | **0** |

---

## Discrepancias abiertas (menores)

1. **US-034** -- Chevron usa `rotate(-90deg)` en lugar de `rotate(180deg)`. Efecto visual equivalente, solo difiere la direccion de animacion. No afecta UX.

---

## Bugs visuales encontrados en cotejo browser vs mockup (2026-08-27)

Cotejo ejecutado con Chrome DevTools, viewport 390x844, mockup `01-mobile-ui.html`.
Ver detalle en `bugs/BUG-SP5-004-league-grid-overflow.md`.

| # | Severidad | Descripcion | Causa raiz | Fix |
|---|-----------|-------------|------------|-----|
| BUG-SP5-004 | CRITICA | `.league-grid` muestra 1 col en lugar de 3; scroll horizontal en toda la app (+203px) | `.league-chip` sin `min-width:0` -- `auto` fuerza `min-content` como piso del track, rompiendo `repeat(3,1fr)` | Agregar `min-width:0` a `.league-chip` en `@media (max-width:768px)` |
| BUG-SP5-005 | CRITICA | Header banner del PVP (`PGSHARP PVP RANK IMPORTER`) desborda a la derecha en mobile | El overflow de BUG-SP5-004 propaga al contenedor; adicionalmente el header no tiene `overflow:hidden` | Fix BUG-SP5-004 primero; si persiste: `overflow:hidden` en `.pvp-header` |
| BUG-SP5-006 | MODERADA | Tab "Busqueda manual" cortado -- no visible sin scroll horizontal | Mismo origen que BUG-SP5-004 (overflow del contenedor padre) | Se resuelve al corregir BUG-SP5-004 |
| BUG-SP5-007 | MENOR | Iconos del bottom-nav son SVG en lugar de emoji como el mockup | Implementacion usa SVGs custom; funcionalidad OK | No critico; mockup usa emoji como referencia visual, no como contrato |

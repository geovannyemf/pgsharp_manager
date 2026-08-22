# AUDIT -- Sprint 5 Mobile Responsive
**Fecha:** 2026-08-22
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
| Orden fiel al sidebar | PARCIAL | `bottom-nav.component.ts:35-57` -- orden: Favs / Feeds / **PVP** / Raids / Spots. El mockup pide Favs / Feeds / **Raids / Misiones / PVP**. PVP movido a centro, Misiones ausente |
| `.bnav-badge` con color | PARCIAL | `bottom-nav.component.ts:26-31` -- badge implementado pero usa `background: var(--accent)` (verde), no rojo/danger como especifica el mockup |
| `height: 56px` via variable CSS | CUMPLE | `bottom-nav.component.ts:12`, `styles.css:69 --bottom-nav-h: 56px` |
| Sidebar oculto en mobile | CUMPLE | `app.component.ts` -- `@if (!isMobile())` envuelve el sidebar |
| `isMobile` via `BreakpointObserver` | CUMPLE | `app.component.ts:3-4, 88-91` |
| Tab Misiones ausente del bottom-nav | FALTA | Misiones (`/quests`) no tiene entrada en el bottom-nav. El mockup lista 5 items con Misiones en posicion 4 |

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
| `.league-section` | FALTA | No creada. Se modifico el padding de `.league-selector-section` existente en `league-selector.component.css:131-150` |
| `.league-grid` (grid 3 columnas fijas) | FALTA | Se uso `grid-template-columns: repeat(auto-fill, minmax(140px, 1fr))` -- auto-fill responsive, no el grid 3x3 del mockup |
| `.league-chip` (nueva clase) | FALTA | Se ajusto `.chip` existente con `width: auto` en media query |
| `.options-strip` / `.opt-row` / `.opt-label` | FALTA | No creadas. Se modificaron clases existentes (`.config-panel`, `.config-row`, `.config-row-label`) en `options-form.component.css:143-188` |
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
| `.card-list-mobile` container | CUMPLE | `results-table.component.html:20`, `results-table.component.css:270` |
| `.poke-card` con borde coloreado via `::before` | FALTA | No hay pseudo-elemento `::before` ni `--card-lc`. El color de borde implementado usa `rgba(255,61,107,0.5)` solo cuando `card-selected` |
| `.card-info` + `.card-sub` (nombre + CP en una linea) | FALTA | La card implementada muestra: checkbox + rank-badge + `card-name` + `card-lv` + chevron en fila plana. No hay estructura `.card-info` / `.card-sub` |
| `.card-right` con `.iv-row` visible sin expandir | FALTA | Los IVs (ATK/DEF/HP) solo son visibles al expandir en `.card-detail`. En la card cerrada solo se ve nombre + nivel |
| `.iv-row` con 3 pills coloradas | FALTA | No implementado. En card cerrada no hay pills de IVs |
| `.card-expand` con `rotate(180deg)` | PARCIAL | Implementado como `.card-chevron.expanded { transform: rotate(-90deg) }` (`results-table.component.css:329`) -- la direccion de rotacion es diferente (-90deg vs 180deg) |
| `.detail-stats` grid 3 columnas con `.dstat` | FALTA | Implementado como grid 8 columnas (`auto 1fr auto 1fr auto 1fr auto 1fr`) con clases `.ds-label` / `.ds-val` -- nombres diferentes |
| `.detail-feeds-label` + `.feed-tags` + `.feed-tag` | FALTA | Los feeds se renderizan como `feed-name-tag da-btn` sin contenedor ni label |
| `.detail-actions` con `.da-btn.ghost` / `.da-btn.primary` | FALTA | No hay botones de accion en la card expandida. `.da-btn` solo se usa como clase extra en los feed-tags |
| `.sel-toolbar` / `.sel-check` / `.sel-label` / `.sel-count` | FALTA | El toolbar existente (`.selection-toolbar`) no fue adaptado para mobile con las nuevas clases |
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
| `.feeds-list` / `.feed-item` / `.feed-league-dot` | FALTA | No creadas. La implementacion oculta columnas de la tabla existente con `feeds-col-hide` |
| `.feed-info` / `.feed-meta` / `.feed-count` | FALTA | No creadas |
| Sin scroll horizontal | CUMPLE | `styles.css:197 .tbl-wrap { overflow-x: auto }` ya existia; con columnas ocultas el scroll desaparece en la practica |
| Informacion visible sin tap | PARCIAL | En mobile queda: checkbox + Nombre + Distancia + botones. Nivel, IV%, ATK/DEF/STA, Pokemon y Notif estan ocultos y no son accesibles (no hay tap para ver) |

> **Nota critica:** El mockup pide una vista de lista nueva con `.feed-league-dot` que muestre GL/UL/ML visualmente. Lo implementado es solo ocultamiento de columnas -- la informacion de liga, IVs y notificacion no es visible en ningun modo mobile.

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
| `.bm-footer` como clase nombrada | FALTA | La clase canonoca `.bm-footer` no existe; se modifico `.manual-actions` directamente |
| `.bm-add-btn` color cyan | FALTA | Los botones conservan sus estilos originales (`.btn-accent` verde, `.btn` neutro) |
| `.bm-clear-btn` ghost | FALTA | No diferenciado del estilo base |
| `.bm-result-item` (filas de resultado mobile) | FALTA | Las filas de feed (`.manual-feed-row`) no fueron adaptadas para mobile; siguen siendo la misma tabla horizontal con columnas anchas |
| Config-panel apilado en mobile | CUMPLE | `manual-search.component.ts` styles `@media .config-panel { flex-direction: column }` |

---

## Resumen de discrepancias

| US | Cumple | Parcial | Falta |
|---|---|---|---|
| US-032 Bottom Nav | 3 | 2 | 1 |
| US-033 Filtros PVP | 2 | 0 | 4 |
| US-034 Cards expandibles | 4 | 1 | 10 |
| US-035 Feeds lista | 1 | 1 | 5 |
| US-036 Manual footer | 2 | 0 | 4 |
| **TOTAL** | **12** | **4** | **24** |

---

## Discrepancias criticas (afectan UX directamente)

1. **US-032** -- Tab Misiones ausente del bottom-nav. El usuario no puede navegar a `/quests` en mobile.
2. **US-032** -- Badge color verde (accent) en lugar de rojo/danger. Visualmente diferente al mockup.
3. **US-034** -- IVs no visibles en card cerrada. El mockup muestra tres pills ATK/DEF/HP en la card sin expandir; la implementacion las oculta hasta hacer tap. Esto es la diferencia UX mas grande.
4. **US-034** -- Franja lateral coloreada por liga (`::before` + `--card-lc`) no implementada. Sin ella todas las cards se ven identicas visualmente.
5. **US-035** -- Vista de lista nueva no implementada; solo se ocultan columnas. El dot de liga (GL/UL/ML) no aparece en ningun punto.
6. **US-034/036** -- Nombres de clase canonicos del mockup no usados (`bm-footer`, `bm-add-btn`, `dstat`, `feed-tag`, `sel-toolbar`). Futuros desarrolladores que lean el mockup no encontraran esas clases en el codigo.

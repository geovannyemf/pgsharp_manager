# MOCKUP-01 — Mobile UI (Responsive Adaptation)

**Fecha:** 2026-08-20
**Estado:** Aprobado
**Artifact:** https://claude.ai/code/artifact/3f8ff03d-803b-4c1d-9cd6-a3861b0d8424
**Prototipo local:** `docs/mockups/prototypes/01-mobile-ui.html`

---

## Alcance

Adaptacion responsive de la app para uso predominantemente mobile (Android APK via Capacitor).
Pantallas cubiertas: PVP Generator, Feeds Pokemon, Busqueda Manual.

---

## Decisiones de diseno

### Estrategia general
- Opcion elegida: **Responsive completo** (breakpoint <= 768px) -- un solo codebase, cero duplicacion.
- Patron por tipo de pantalla: tablas complejas → cards expandibles; listas simples → filas verticales.
- Sidebar de desktop → **bottom-nav sticky** en mobile (mismo orden de items, badges incluidos).

### PVP Generator

| Elemento desktop | Elemento mobile |
|---|---|
| Liga selector (grid chips) | Grid 3x3 de league-chips (identico en tokens) |
| Pills dist / nivel | Pills horizontales en filas con label a la izquierda |
| Toggle Agrupar IVs | Card verde identica, mismo layout |
| Tabla de resultados | Cards expandibles con rank badge (oro/plata/bronce) |
| Group block headers | Conservados: dot de color por liga + label + count + chevron |
| IVs coloreados | ATK=rojo / DEF=cyan / HP=verde (igual que `iv-atk/def/hp`) |
| Selection toolbar | Conservada: checkbox + label + count + botones |

### Feeds Pokemon

- Tabla → lista vertical de filas: `dot-liga | nombre-feed | evo-chain | contador`
- Sin scroll horizontal. Toda la informacion relevante visible sin tap.

### Busqueda Manual

- Textarea + pills de filtro arriba (ligas, dist, nivel)
- Resultados: cada fila → item con `dot-liga | nombre-feed | evo-chain | IVs/nivel | lupa/delete`
- Footer sticky: "Limpiar lista" + "Agregar a Feeds" (igual posicion que en desktop)

---

## Patron de implementacion

```
@media (max-width: 768px) {
  .sidebar         { display: none; }
  .bottom-nav      { display: flex; }   /* nuevo componente */
  .results-table   { display: none; }
  .card-list-mobile { display: flex; } /* nuevo bloque */
}
```

- Componente Angular: `@if (isMobile)` en templates con dos bloques: tabla (desktop) y card-list (mobile).
- `isMobile` = `BreakpointObserver` de CDK con `'(max-width: 768px)'`.
- Sin duplicacion de logica TS -- solo template dual.

---

## Tokens reutilizados (sin cambios)

Clases existentes en el proyecto -- NO renombrar:

| Clase | Archivo origen |
|---|---|
| `.rank-badge .rank-1/.rank-2/.rank-3/.rank-other` | `results-table.component.css:160` |
| `.iv-val .atk/.def/.hp` | `results-table.component.css:209` |
| `.pill .pill-dist .pill-on` / `.pill .pill-nivel .pill-on` | `options-form.component.css:105` |
| `.group-block-header` / `.group-block-label` / `.group-block-count` / `.group-block-chevron` | `results-table.component.css:256` |
| `.group-ivs-card` / `.toggle-track` / `.toggle-thumb` | `options-form.component.css:113` |

---

## Elementos nuevos (solo mobile)

Clases nuevas -- nombres canonicos definidos en `01-mobile-ui.html`. Agregar a `shared.css` o al CSS del componente segun corresponda.

### Navegacion

- `.bottom-nav` -- flex row, sticky bottom, reemplaza sidebar en mobile
- `.bnav-item` -- flex column, centrado, con icono + label + badge opcional
- `.bnav-badge` -- pill rojo absoluto sobre el icono con contador
- Orden fiel al sidebar: **Favoritos / Feeds / Raids / Misiones / PVP**

### PVP Generator -- League selector

- `.league-section` -- contenedor con padding 12px 14px, border-bottom
- `.league-grid` -- `grid-template-columns: repeat(3, 1fr)`, gap 5px
- `.league-chip` -- chip con icono arriba + texto, estados: `active-gl`, `active-ul`, `active-ml`

### PVP Generator -- Franja lateral por liga (patron clave)

- `.poke-card::before` -- pseudo-elemento `width: 3px`, `left: 0`, color via CSS custom property `--card-lc`
- En el HTML: `style="--card-lc: var(--gl)"` por cada card segun su liga
- Sin `--card-lc` el fallback es `var(--border)` (gris neutro)

### PVP Generator -- Card de resultado

- `.card-list-mobile` -- contenedor, `display: flex; flex-direction: column; gap: 1px; background: var(--border)` (separa cards con linea de 1px)
- `.poke-card` -- card individual, `padding-left: 18px` para dejar espacio a `::before`
- `.poke-card.expanded` -- estado expandido, `background: var(--surface)`
- `.card-main` -- flex row: rank-badge + card-info + card-right
- `.card-info` -- flex: 1, nombre + subtitulo (CP / LV)
- `.card-name` -- Oxanium bold, text-overflow ellipsis
- `.card-sub` -- Space Mono, CP y nivel en una linea
- `.card-right` -- flex column align-end: iv-row + card-expand chevron
- `.iv-row` -- flex row con `.iv-val.atk/def/hp` (3 pills coloradas)
- `.card-expand` -- chevron `▾`, `transform: rotate(180deg)` al expandir

### PVP Generator -- Card expandida

- `.card-detail` -- `display: none` por defecto, `display: block` cuando `.poke-card.expanded`
- `.detail-stats` -- grid 3 columnas con celdas `.dstat` (CP / Nivel / Rank)
- `.dstat` / `.dstat-label` / `.dstat-val` -- celda con label uppercase + valor mono
- `.detail-feeds-label` -- label uppercase para seccion de feeds
- `.feed-tags` -- flex wrap de `.feed-tag` (mono, background surface2, border)
- `.detail-actions` -- flex row: botton `.da-btn.ghost` (Detalle) + `.da-btn.primary` (Agregar, flex: 1)

### PVP Generator -- Selection toolbar

- `.sel-toolbar` -- flex row, padding 8px 14px, background surface, border-bottom
- `.sel-check` -- checkbox `accent-color: var(--accent)`
- `.sel-label` -- flex: 1, label de seccion
- `.sel-count` -- contador en color accent
- `.sel-btn` / `.sel-btn.primary` -- botones Deseleccionar y Agregar

### Group block header (agrupador por liga/cup)

- `.group-block-header` -- flex space-between, background surface2, cursor pointer
- Interno: `.group-block-meta` (flex row gap 8px) contiene `.gb-dot` + `.group-block-label` + `.group-block-count`
- `.gb-dot` -- circulo 8px, color `var(--gl)` por defecto; `.gb-dot.ul` para Ultra League
- `.group-block-chevron` -- chevron, `transform: rotate(-90deg)` cuando colapsado

### Feeds Pokemon

- `.feeds-section-header` -- header con label (flex: 1) + count total
- `.feeds-list` -- `gap: 1px; background: var(--border)` (mismo patron que card-list)
- `.feed-item` -- flex row: dot-liga + feed-info + chevron. **Tap = expand/colapsa detalle. Long-press 500ms = activa modo seleccion.**
- `.feed-league-dot` -- chip pill (borde + fondo rgba .10), patron identico a `.league-chip` PVP. GL=#ff3d6b, UL=#00e5ff, ML=#c6a500
- `.feed-info` -- chips inline de IV, Nivel, Distancia, Notif (accent), pkm count (accent)
- Detalle expandido: grid 3 col ATK/DEF/STA + botones Editar/Eliminar
- Modo seleccion: barra contextual (X | contador | Todos | papelera). Dot reemplazado por circulo check. Tap = toggle.

### Busqueda Manual

- `.bm-list-section` -- seccion de textarea, padding 12px 14px, background surface
- `.bm-textarea` -- mono, height 72px, `border-color: var(--accent)` en focus
- `.bm-hint` -- texto de ayuda 0.6rem muted
- `.bm-btn` -- boton "Analizar Lista", background success (verde), color #000
- `.bm-result-item` -- flex row: bm-league-dot + bm-feed-info + bm-ivs + bm-item-actions
- `.bm-league-dot` -- circulo 26px, mismos estilos `.fld-gl/ul/ml`
- `.bm-feed-info` -- flex: 1, nombre (ellipsis) + `.bm-evo-chain` (mono, muted2)
- `.bm-ivs` -- IVs + `.bm-level` (rango nivel) alineados a la derecha
- `.bm-item-actions` -- flex row con `.bm-action-btn` (lupa) y `.bm-action-btn.del` (delete, color accent)
- `.bm-footer` -- footer sticky `bottom: 56px` (encima del bottom-nav): count + Limpiar + Agregar a Feeds
- `.bm-add-btn` -- background accent2 (cyan), color #000
- `.bm-clear-btn` -- ghost, surface2 + border

---

## Pendiente

- [x] Implementacion -- US-032..040 cubren todas las pantallas del alcance
- [ ] Validar en dispositivo fisico: bottom-nav no tape card-detail expandida en pantallas < 5.5"

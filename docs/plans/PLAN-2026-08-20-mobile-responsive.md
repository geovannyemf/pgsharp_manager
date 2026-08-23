# PLAN-2026-08-20 -- Mobile Responsive Adaptation

**Fecha:** 2026-08-20
**Sprint objetivo:** Sprint 5
**Mockup:** `docs/mockups/01-mobile-ui.md` + `docs/mockups/prototypes/01-mobile-ui.html`
**Artifact:** https://claude.ai/code/artifact/3f8ff03d-803b-4c1d-9cd6-a3861b0d8424

---

## Objetivo

Adaptar la app para uso predominantemente mobile (Android APK via Capacitor) sin reescribir el codebase desktop. Un solo breakpoint `@media (max-width: 768px)` controla toda la logica de layout.

---

## Estrategia

| Decision | Razon |
|---|---|
| Responsive completo (opcion 2) | Mismo codebase, cero duplicacion de logica TS |
| `@if (isMobile)` en template | Template dual por componente; la logica TS no cambia |
| `BreakpointObserver` CDK | Ya disponible en el proyecto; no agrega dependencias |
| Sidebar → bottom-nav | Patron estandar mobile; sidebar ocupa demasiado espacio vertical |
| Tabla → cards expandibles | Elimina scroll horizontal; IVs/feeds visibles al tap |
| Breakpoint `768px` | Coincide con el ancho de tablet minimo; por debajo = mobile |

---

## User Stories

| ID | Titulo | Componentes afectados | Puntos |
|---|---|---|---|
| US-032 | Bottom Nav -- reemplaza sidebar en mobile | `app.component`, nuevo `bottom-nav.component` | 3 |
| US-033 | PVP Generator -- filtros mobile (liga, dist, nivel, IVs) | `pvp-generator.component`, `options-form.component`, `league-selector.component` | 3 |
| US-034 | PVP Generator -- tabla → cards expandibles | `results-table.component` | 5 |
| US-035 | Feeds Pokemon -- lista vertical mobile | `feeds-pokemon.component` (o equivalente) | 2 |
| US-036 | Busqueda Manual -- results + footer sticky mobile | `pvp-generator.component` (tab busqueda) | 3 |

**Total:** 16 story points

---

## Orden de implementacion recomendado

1. **US-032** primero -- el bottom-nav es el contenedor de navegacion; sin el, las demas pantallas no tienen como navegar en mobile.
2. **US-033** -- filtros del PVP Generator; bloquea US-034 porque los resultados dependen del estado de filtros.
3. **US-034** -- la pieza mas compleja; cards expandibles con rank badges, IVs y feeds.
4. **US-035** y **US-036** -- independientes entre si, pueden ir en paralelo.

---

## Clases CSS nuevas (agregar a `shared.css` o al CSS del componente)

Ver detalle completo en `docs/mockups/01-mobile-ui.md` seccion "Elementos nuevos".

Resumen por US:

| US | Clases nuevas clave |
|---|---|
| US-032 | `.bottom-nav`, `.bnav-item`, `.bnav-badge` |
| US-033 | `.league-section`, `.league-grid`, `.league-chip`, `.options-strip`, `.opt-row`, `.opt-label` |
| US-034 | `.card-list-mobile`, `.poke-card`, `.card-main`, `.card-detail`, `.detail-stats`, `.da-btn` |
| US-035 | `.feeds-list`, `.feed-item`, `.feed-league-dot`, `.fld-gl/ul/ml`, `.feed-count` |
| US-036 | `.bm-result-item`, `.bm-league-dot`, `.bm-ivs`, `.bm-footer`, `.bm-add-btn` |

---

## Clases existentes reutilizadas (NO tocar)

| Clase | Archivo |
|---|---|
| `.rank-badge .rank-1/2/3/other` | `results-table.component.css:160` |
| `.iv-val .atk/.def/.hp` | `results-table.component.css:209` |
| `.pill .pill-dist .pill-on` / `.pill .pill-nivel .pill-on` | `options-form.component.css:105` |
| `.group-block-header/label/count/chevron` | `results-table.component.css:256` |
| `.group-ivs-card`, `.toggle-track`, `.toggle-thumb` | `options-form.component.css:113` |

---

## Riesgos

| Riesgo | Mitigacion |
|---|---|
| `.bm-footer` a `bottom: 56px` asume altura fija del bottom-nav | Usar variable CSS `--bottom-nav-h: 56px` y referenciarla en ambos lugares |
| Cards expandidas tapadas por bottom-nav en pantallas < 5.5" | Agregar `padding-bottom: 60px` al `.card-list-mobile` |
| Regresion en desktop | Todo el CSS mobile va dentro de `@media (max-width: 768px)` -- zero impacto desktop |

---

## Pendiente al cerrar sprint

- [ ] Validar en dispositivo fisico Android (Pixel 6 o equivalente)
- [ ] Validar en Samsung Galaxy A serie (pantalla < 6")
- [ ] Smoke test desktop sin regresiones

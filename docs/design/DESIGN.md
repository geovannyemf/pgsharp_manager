# PGSharp Manager -- Design System
> Fuente de verdad. Generado desde el codigo real. No inventar tokens.
> Ultima actualizacion: 2026-09-08

---

## 1. Tokens de Color

### Paleta global (`src/styles.css`)

| Variable        | Valor     | Rol semantico              |
|-----------------|-----------|---------------------------|
| `--bg`          | `#0e0f11` | Fondo base de la app      |
| `--surface`     | `#16181c` | Superficie de cards/nav   |
| `--surface2`    | `#1e2128` | Superficie elevada        |
| `--border`      | `#2a2d35` | Bordes y separadores      |
| `--accent`      | `#00e5a0` | Accion primaria (cyan-verde) |
| `--accent2`     | `#0099ff` | Accion secundaria (azul)  |
| `--warn`        | `#ff6b35` | Advertencia (naranja)     |
| `--text`        | `#e8eaf0` | Texto principal           |
| `--muted`       | `#6b7280` | Texto secundario/labels   |
| `--danger`      | `#ef4444` | Error / destructivo       |

### Tokens del modulo PVP Generator (`shared.css`)

| Variable       | Valor     | Uso                          |
|----------------|-----------|------------------------------|
| `--bg`         | `#0a0c14` | Fondo (override mas oscuro)  |
| `--surface`    | `#111420` | Superficie                   |
| `--surface2`   | `#181c2e` | Superficie elevada           |
| `--border`     | `#2a2f4a` | Bordes (tono azulado)        |
| `--text`       | `#e8eaf6` | Texto                        |
| `--muted`      | `#5c6385` | Texto muted                  |
| `--accent`     | `#ff3d6b` | Acento PVP (rosa/magenta). Excepcion: `.group-ivs-card.on` hardcodea `rgba(0,229,160,...)` (verde global) en lugar de este token. |
| `--accent2`    | `#00e5ff` | Acento 2 PVP (cyan)          |
| `--accent3`    | `#c6a500` | Acento 3 PVP (oro)           |
| `--success`      | `#00e676`                   | Exito                        |
| `--success-rgb`  | `0, 230, 118`               | Exito en formato rgb()       |
| `--error`        | `#ff3d6b`                   | Error                        |
| `--warn`         | `#ff9100`                   | Advertencia                  |
| `--surface3`     | `#1e2230`                   | Superficie profunda (hover)  |
| `--border2`      | `#353a58`                   | Borde elevado / dividers     |
| `--rail-bg`      | `#12141a`                   | Fondo de .tb-rail            |
| `--accent-soft`  | `rgba(0,230,118,.08)`       | Bg hover/active semitransparente |
| `--chip-bg-idle` | `rgba(255,255,255,.04)`     | Fondo chip inactivo (toolbar)    |
| `--gl`           | `#ff3d6b`                   | Liga Great League (alias `--liga-gl`, scope PVP) |
| `--ul`           | `#00e5ff`                   | Liga Ultra League (alias `--liga-ul`, scope PVP) |
| `--ml`           | `#c6a500`                   | Liga Master League (alias `--liga-ml`, scope PVP) |

### Colores de liga (tokens en `styles.css` y `shared.css`)

> `styles.css` global los expone como `--liga-gl/ul/ml`. `shared.css` PVP los expone como `--gl/ul/ml`. Mismo valor, nombre diferente por scope.

### Colores de liga (hardcoded en componentes)

| Liga    | Color     | Uso                              |
|---------|-----------|----------------------------------|
| Little  | `#f5c518` | Dot, chip, label Little Cup      |
| Great   | `#ff3d6b` | Dot, chip, label Great League    |
| Ultra   | `#00e5ff` | Dot, chip, label Ultra League    |
| Master  | `#c6a500` | Dot, chip, label Master League   |
| GL dot  | `#4caf50` | Feed league dot (mobile)         |
| UL dot  | `#9c27b0` | Feed league dot (mobile)         |
| ML dot  | `#f44336` | Feed league dot (mobile)         |

### Colores de IV (resultados tabla)

| Stat | Color     | Fondo alpha                     |
|------|-----------|----------------------------------|
| ATK  | `#ff3d6b` | `rgba(255,61,107,0.15-0.20)`    |
| DEF  | `#00e5ff` | `rgba(0,229,255,0.15-0.20)`     |
| HP   | `#00e676` | `rgba(0,230,118,0.15-0.20)`     |

### Colores de rank badge

| Rank  | Fondo     | Texto  |
|-------|-----------|--------|
| #1    | `#c6a500` | `#000` |
| #2    | `#b0b0b0` | `#000` |
| #3    | `#d97706` | `#fff` |
| Otros | `#4b5563` | `#e8eaf6` |

---

## 2. Tipografia

### Familias

| Variable  | Fuente          | Tipo       | Pesos       | Uso              |
|-----------|-----------------|------------|-------------|------------------|
| `--sans`  | `DM Sans`       | Sans-serif | 300, 600    | Cuerpo de texto  |
| `--mono`  | `Space Mono`    | Monospace  | 400, 700    | Codigos, badges  |
| --        | `Oxanium`       | Display    | 600, 800    | Modulo PVP       |
| --        | `Share Tech Mono` | Monospace | 400        | Tabla de resultados |

> Fuentes self-hosted en `/assets/fonts/` (woff2). Oxanium y Share Tech Mono se cargan desde Google Fonts (solo modulo PVP).

### Escala de tamanos en uso

| Contexto                  | Tamano       |
|---------------------------|--------------|
| Base body                 | `14px`       |
| Page title                | `20-22px`    |
| PVP header h1             | `1.6rem`     |
| Card title / section      | `13px`       |
| Table header              | `11px`       |
| Badge / tag               | `10-11px`    |
| Stat value                | `24px`       |
| Logo                      | `13px`       |
| Input / btn               | `13px`       |
| Small label               | `10-12px`    |

### Pesos tipograficos

`300` (light DM Sans) | `400` (normal) | `500` | `600` | `700` | `800` (Oxanium headings)

### Letter-spacing frecuente

| Contexto        | Valor         |
|-----------------|---------------|
| Logo            | `2px`         |
| Section labels  | `1-1.5px`     |
| Card title      | `1px`         |
| Uppercase tags  | `0.05-0.15em` |

---

## 3. Espaciado

Escala de valores realmente usados:

| Contexto            | Valor      |
|---------------------|------------|
| Gap entre cards     | `16px`     |
| Gap entre botones   | `8px`      |
| Padding card        | `18-20px`  |
| Padding main        | `24px`     |
| Padding main mobile | `16px`     |
| Padding topbar      | `0 20px`   |
| Padding sidebar     | `16px 0`   |
| Nav item padding    | `10px 16px`|
| Stat padding        | `14px 18px`|
| Modal padding       | `24px`     |
| Form gap            | `12px`     |
| Input padding       | `9px 12px` |
| Btn padding         | `8px 16px` |
| Btn-sm padding      | `5px 10px` |
| Bottom nav height   | `--bottom-nav-h: 56px` |

---

## 4. Bordes y Radios

| Contexto             | Valor       |
|----------------------|-------------|
| Card                 | `12px`      |
| Modal                | `16px`      |
| Input / btn          | `8px`       |
| Tag / badge          | `5px`       |
| Badge pill           | `20px`      |
| Chip (league)        | `100px`     |
| Rank badge           | `50%`       |
| Toggle               | `22px`      |
| Notif                | `10px`      |
| Progress bar         | `3px`       |
| Table wrapper        | `8px`       |
| Logo icon            | `12px`      |

---

## 5. Sombras

| Contexto             | Valor                                     |
|----------------------|-------------------------------------------|
| Logo icon PVP        | `0 0 24px rgba(255,61,107,0.5)`           |
| Group dot little     | `0 0 6px rgba(245,197,24,.4)`             |
| Group dot great      | `0 0 6px rgba(255,61,107,.4)`             |
| Group dot ultra      | `0 0 6px rgba(0,229,255,.4)`              |
| Group dot master     | `0 0 6px rgba(198,165,0,.4)`              |
| Rank #1              | `0 0 8px rgba(198,165,0,0.4)`             |
| Modal overlay        | `0 8px 32px rgba(0,0,0,.4)`              |
| Input focus PVP      | `0 0 8px rgba(255,61,107,0.3)`            |
| Btn primary hover    | `0 0 12px rgba(255,61,107,0.4)`           |

---

## 6. Motion / Transitions

| Contexto           | Valor                      |
|--------------------|----------------------------|
| Interacciones base | `all .15s` / `all .2s`     |
| Transicion suave   | `0.15s ease`               |
| Toggle             | `.2s`                      |
| Progress bar fill  | `width 0.3s ease`          |
| Notif              | `all .3s`                  |
| Slide down modal   | `opacity+translateY .2s`   |
| Spin animation     | `spin 1s linear infinite`  |

---

## 7. Layout

### Grid principal

```
.app {
  grid-template-columns: 220px 1fr;
  grid-template-rows: 56px 1fr;
  height: 100vh;
}
```

- **Topbar**: `grid-column: 1/-1` -- span completo, `56px` alto
- **Sidebar**: `220px` ancho, `background: --surface`
- **Main**: columna derecha, `overflow-y: auto`, `padding: 24px`
- **Mobile** (`max-width: 768px`): sidebar oculto, `grid-template-columns: 1fr`

### Breakpoints

| Breakpoint | Valor   | Efecto                                |
|------------|---------|---------------------------------------|
| Mobile     | `768px` | Layout 1 columna, sidebar oculto      |
| Mobile sm  | `600px` | Padding reducido en modulo PVP        |

---

## 8. Componentes

### 8.1 Layout / Navegacion

#### `.topbar`
```html
<div class="topbar">
  <span class="logo">PGSHARP</span>
  <div class="topbar-actions">...</div>
</div>
```
- Fondo: `--surface`, borde-bottom: `--border`, alto: `56px`, padding: `0 20px`

#### `.sidebar` / `.nav-item`
```html
<nav class="sidebar">
  <div class="nav-section">LABEL</div>
  <div class="nav-item active">
    <svg>...</svg>
    Nombre
    <span class="badge">N</span>
  </div>
</nav>
```
- Estado default: color `--muted`, borde-left `3px transparent`
- Estado hover: color `--text`, fondo `--surface2`
- Estado active: color `--accent`, fondo `rgba(0,229,160,.07)`, borde-left `--accent`

#### `.bottom-nav` (mobile)
Navegacion fija inferior. Alto `--bottom-nav-h: 56px`. Solo visible en mobile.

---

### 8.2 Acciones (Botones)

#### `.btn` -- base
```html
<button class="btn">Texto</button>
```
- Padding: `8px 16px`, radius: `8px`, border: `--border`, fondo: `--surface2`
- Hover: `border-color: --accent`, `color: --accent`

#### Variantes

| Clase         | Fondo         | Texto  | Borde      |
|---------------|---------------|--------|------------|
| `.btn-accent` | `--accent`    | `#000` | `--accent` |
| `.btn-danger` | transparent   | `--danger` | `--danger` |
| `.btn-warn`   | transparent   | `--warn`   | `--warn`   |
| `.btn-sm`     | --            | --     | -- (padding reducido) |
| `.btn-fav`    | `color-mix(warn 15%)` | `--warn` | `--warn` |

**Mobile**: min-height `44px` en `.btn`, `48px` en strip de opciones.

---

### 8.3 Inputs / Forms

#### Input de texto / number
```html
<label>Label</label>
<input type="text" placeholder="...">
```
- Fondo: `--bg`, borde: `--border`, radius: `8px`, padding: `9px 12px`
- Focus: `border-color: --accent`

#### `.toggle`
```html
<div class="toggle-wrap">
  <label class="toggle">
    <input type="checkbox">
    <span class="slider"></span>
  </label>
  Texto
</div>
```
- Off: fondo `--border`, thumb color `--muted`
- On: fondo `--accent`, thumb translado `18px`, thumb color `#000`

#### `.form-row` grids
- `.form-2` -- 2 columnas iguales
- `.form-3` -- 3 columnas iguales
- Mobile: colapsa a 1 columna

#### `.field-group` (modulo PVP)
Label uppercase `0.7rem`, input Oxanium. Focus con glow `rgba(255,61,107,0.3)`.

#### Range input
```html
<div class="range-row">
  <input type="range">
  <span class="range-val">50</span>
</div>
```
`accent-color: --accent`, valor en mono cyan.

---

### 8.4 Contenedores

#### `.card`
```html
<div class="card">
  <div class="card-title">TITULO</div>
  ...contenido...
</div>
```
- Fondo: `--surface`, borde: `--border`, radius: `12px`, padding: `20px`

#### `.modal` / `.modal-bg`
```html
<div class="modal-bg open">
  <div class="modal">
    <div class="modal-title">
      Titulo
      <span class="modal-close">x</span>
    </div>
    ...
  </div>
</div>
```
- Overlay: `rgba(0,0,0,.7)`, z-index `100`
- Modal: radius `16px`, max-width `560px`, max-height `90vh`

#### `.poke-card` (mobile PVP)
```html
<div class="poke-card league-gl">
  <div class="card-main">
    <div class="card-info">
      <span class="card-name">Nombre</span>
      <span class="card-sub">meta</span>
    </div>
    <div class="iv-row">
      <span class="iv-pill atk">15</span>
      <span class="iv-pill def">14</span>
      <span class="iv-pill hp">13</span>
    </div>
    <span class="card-chevron">v</span>
  </div>
  <!-- expanded: -->
  <div class="card-detail">...</div>
</div>
```
- Franja lateral `3px` con color de liga via `--card-lc`
- `.league-gl` = `#ff3d6b`, `.league-ul` = `#00e5ff`, `.league-ml` = `#c6a500`

---

### 8.5 Feedback

#### `.notif`
```html
<div class="notif show ok">Operacion exitosa</div>
<div class="notif show err">Error ocurrido</div>
```
- Posicion: fixed bottom-right, z-index `999`
- `.ok`: fondo `rgba(0,229,160,.15)`, borde `--accent`
- `.err`: fondo `rgba(239,68,68,.15)`, borde `--danger`
- Animacion: translateY(80px) -> 0, opacity 0 -> 1

#### `.badge` (nav)
```html
<span class="badge">42</span>
<span class="badge active">3</span>
```
- Default: fondo `--surface2`, color `--muted`
- Active: fondo `rgba(0,229,160,.15)`, color `--accent`

#### Progress bar
```html
<div class="progress-bar-bg">
  <div class="progress-bar-fill" style="width: 60%"></div>
</div>
```
- Fondo: `--surface2`, alto `6px`
- Fill: gradiente `--accent -> --accent2` (left to right)

#### League status row
- `.status-pending` opacity `0.45`
- `.status-loading` borde `--accent`, spin animation
- `.status-ok` icono color `--success`
- `.status-error` borde `--error`

---

### 8.6 Datos

#### `.tbl` (tabla global)
```html
<table class="tbl">
  <thead><tr><th>Col</th></tr></thead>
  <tbody><tr><td>Dato</td></tr></tbody>
</table>
```
- TH: `11px`, uppercase, mono, color `--muted`
- TD: `13px`, `padding: 10px 12px`
- Hover row: `--surface2`

#### `.tag`
```html
<span class="tag tag-green">Texto</span>
```
| Clase        | Fondo                      | Color      |
|--------------|----------------------------|------------|
| `.tag-green` | `rgba(0,229,160,.1)`       | `--accent` |
| `.tag-blue`  | `rgba(0,153,255,.1)`       | `--accent2`|
| `.tag-orange`| `rgba(255,107,53,.1)`      | `--warn`   |
| `.tag-red`   | `rgba(239,68,68,.1)`       | `--danger` |
| `.tag-gray`  | `--surface2`               | `--muted`  |

#### `.stat` card de estadistica
```html
<div class="stat-row">
  <div class="stat">
    <div class="stat-val">42</div>
    <div class="stat-lbl">LABEL</div>
  </div>
</div>
```
- Val: `24px`, `700`, `--accent` (o `--accent2` en farm-spots)
- Lbl: `11px`, uppercase, `--muted`

#### `.chip` (selector de liga, desktop)
- Radio `100px`, ancho fijo `160px`, padding `8px 12px`
- Font: `var(--mono)`, `0.75rem`, weight `600`
- Off: borde `--border`, bg `--surface2`, color `--text`
- Selected per liga:
  - Great: borde/shadow `#ff3d6b`, bg `rgba(255,61,107,.08)`
  - Ultra: borde/shadow `#00e5ff`, bg `rgba(0,229,255,.08)`
  - Master: borde/shadow `#c6a500`, bg `rgba(198,165,0,.08)`
  - Little: borde/shadow `#f5c518`, bg `rgba(245,197,24,.08)`
- box-shadow selected: `0 0 0 1px <color-liga>`
- Unavailable: `opacity: 0.35`, `cursor: not-allowed`

#### `.league-chip` (selector de liga, mobile)
- Grid 3 columnas, min-height `56px`, radius `8px`, padding `8px 4px`
- Font nombre: `0.6rem`, weight `600`
- Check mark posicion absolute `top: 4px right: 6px`, `0.6rem`
- Active per liga (borde + bg rgba .10):
  - Great: `#ff3d6b` / `rgba(255,61,107,.10)`
  - Ultra: `#00e5ff` / `rgba(0,229,255,.10)`
  - Master: `#c6a500` / `rgba(198,165,0,.10)`
  - Little: `#f5c518` / `rgba(245,197,24,.10)`

#### `app-filter-chips` (componente compartido, `src/app/shared/filter-chips/`)
```html
<app-filter-chips
  variant="dist|nivel|liga"
  [options]="[{ value: 0, label: '0KM' }]"
  [selected]="selectedArr"
  (toggle)="onToggle($event)"
/>
```
- Selector: `app-filter-chips`, standalone
- Inputs: `variant` (requerido), `options: {value,label}[]`, `selected: any[]`
- Output: `toggle` -- emite `value` del chip clickeado
- Stateless -- el padre maneja el estado
- Reutilizado en: `manual-search`, `options-form`, `pvp-inventory` (US-073)

#### `.pill` (base de app-filter-chips)
- Radius `100px`, padding `6px 12px 6px 9px`
- Font: `var(--mono)`, `11px`, weight `700`, uppercase, `letter-spacing: 0.8px`
- Icono SVG izquierdo `12px`, check SVG derecho `11px` (visible solo activo via `opacity`)
- Off: borde `--border`, bg `--surface2`, color `--muted`, `opacity: 0.32` (`.pill-inactive`)
- On (dist `.pill-dist`): borde `rgba(59,130,246,.50)`, bg `rgba(59,130,246,.07)`, color `rgba(100,150,240,.85)`
- On (nivel `.pill-nivel`): borde `rgba(167,139,250,.45)`, bg `rgba(167,139,250,.08)`, color `rgba(167,139,250,.9)`
- On (liga GL `.pill-gl`): borde `rgba(255,61,107,.55)`, bg `rgba(255,61,107,.07)`, color `rgba(255,100,130,.85)`
- On (liga UL `.pill-ul`): borde `rgba(0,229,255,.45)`, bg `rgba(0,229,255,.07)`, color `rgba(80,220,240,.85)`
- On (liga ML `.pill-ml`): borde `rgba(198,165,0,.50)`, bg `rgba(198,165,0,.07)`, color `rgba(200,170,60,.85)`
- Accesibilidad: `role="button"` + `[attr.aria-pressed]` en cada pill

#### `.toggle-track` (toggle boolean, options-form)
- Dimensions: `42px × 24px`, radius `24px`
- Off: bg `--surface2`, borde `--border`
- On: bg `var(--accent)`, borde `var(--accent)`
- Thumb: `16px`, radius `50%`, off=`--muted`, on=`#000`, translate `18px`
- Transition: `.2s`
- Usado en: `app-group-ivs-toggle` (US-077)

#### `.group-ivs-card` (toggle de agrupacion, options-form / manual-search)
```html
<div class="group-ivs-card" [class.on]="value" role="switch" [attr.aria-checked]="value">
  <div class="group-ivs-top">
    <div class="group-ivs-title">Agrupar IVs <span class="group-ivs-badge">On|Off</span></div>
    <div class="toggle-track" [class.on]="value"><div class="toggle-thumb"></div></div>
  </div>
  <div class="group-ivs-desc">...</div>
</div>
```
- Off: borde `--border`, bg `--surface2`
- On: borde `rgba(0,229,160,0.28)`, bg `rgba(0,229,160,0.04)` -- hardcodeado (no usa `--accent` del modulo)
- Badge On: bg `rgba(0,229,160,0.12)`, color `rgba(0,229,160,1)`, borde `rgba(0,229,160,0.35)`
- Desc: `font-size: 11px`, color `--muted`, siempre visible (no condicional)
- Desc `em`: color `rgba(0,229,160,0.7)`
- A extraer como `app-group-ivs-toggle` en `src/app/shared/group-ivs-toggle/` (US-077)

#### `.iv-pill` (en poke-card mobile)
```html
<span class="iv-pill atk">15</span>
```
- ATK: fondo `rgba(255,61,107,0.15)`, texto `#ff3d6b`
- DEF: fondo `rgba(0,229,255,0.15)`, texto `#00e5ff`
- HP: fondo `rgba(0,230,118,0.15)`, texto `#00e676`

#### `.sel-icon` (multi-select)
```html
<span class="sel-icon sel-active">x</span>
```
- Default: borde `--border`, color `--muted`
- Hover: borde `--danger`, color `--danger`
- Active: fondo `--danger`, borde `--danger`, color `#fff`

#### `app-toolbar` + `app-tb-group` (componentes compartidos, `src/app/shared/toolbar/`)

```html
<app-toolbar>
  <app-tb-group label="Agrupar">
    <button class="tz-chip" [class.active]="...">Liga</button>
  </app-tb-group>
  <div class="inv-toolbar-divider"></div>
  <app-tb-group label="Ordenar">
    <button class="tz-chip" [class.active]="...">Rank</button>
  </app-tb-group>
</app-toolbar>
```

- `app-toolbar`: selector `app-toolbar`, standalone, sin @Input/@Output. Host class `inv-toolbar`. Solo `<ng-content>`.
- `app-tb-group`: selector `app-tb-group`, standalone, `@Input() label = ''`. Host class `tb-grp`. Template: `<div class="tb-grp-lbl">{{ label }}</div><div class="tb-rail"><ng-content></ng-content></div>`
- Divisores: `<div class="inv-toolbar-divider"></div>` insertados manualmente por el padre entre grupos
- Ambos sin CSS propio -- reutilizan clases de `shared.css`: `.inv-toolbar`, `.tb-grp`, `.tb-grp-lbl`, `.tb-rail`, `.inv-toolbar-divider`
- Chips que proyecta el padre:

| Clase | Uso | Estado activo |
|-------|-----|--------------|
| `.tz-chip` | Seleccion unica o multiple | `.active` |
| `.inv-chip` | Filtro inventario ciclico (all/owned/missing) | `.inv-owned` / `.inv-missing` |
| `.tb-lg-pill` | Toggle de liga con dot de color | `.pill-on` + `.pill-gl`/`.pill-ul`/`.pill-ml` |

- `.tz-chip.active`: bg `rgba(var(--success-rgb),.07)`, borde `rgba(var(--success-rgb),.50)`, color `rgba(var(--success-rgb),.90)`
- `.inv-chip.inv-owned`: bg/borde/color verde success
- `.inv-chip.inv-missing`: bg/borde/color rojo `rgba(255,61,107,...)`
- `.tb-lg-pill.pill-gl.pill-on`: bg `rgba(255,61,107,.12)`, borde `rgba(255,61,107,.55)`, color `rgba(255,100,130,.95)`
- `.tb-lg-pill.pill-ul.pill-on`: bg `rgba(0,229,255,.12)`, borde `rgba(0,229,255,.45)`, color `rgba(80,220,240,.95)`
- `.tb-lg-pill.pill-ml.pill-on`: bg `rgba(198,165,0,.12)`, borde `rgba(198,165,0,.50)`, color `rgba(200,170,60,.95)`
- Reutilizado en: `manual-search` (Agrupar/Ordenar/Filtrar/Nombrar -- US-074), `pvp-generator` (Liga/Dist./Nivel -- US-074)

#### `app-stats-bar` (componente compartido, `src/app/shared/stats-bar/`)

Barra de estadisticas con cards de conteo. Usa clases de `shared.css`:

```html
<app-stats-bar [stats]="..."></app-stats-bar>
```

- `.inv-toolbar-stats`: flex row, margin `0 -16px`, bg `--surface2`, borde top+bottom `--border`, padding `8px 12px`
- `.tb-stat-card`: flex column, borde `--border`, radius `8px`, padding `6px 10px`
- Variantes de card: `.gl` (rosa), `.ul` (cyan), `.ml` (dorado), `.tb-stat-owned` (verde), `.tb-stat-missing`, `.tb-stat-perfect` (amarillo)
- `.tb-stat-num`: `18px`, `800`, mono. Colores por variante de card.
- `.tb-stat-lbl`: `11px`, uppercase, `700`, mono, `opacity:.7`
- `.tb-stat-dot`: circulo `5px` con glow por liga

---

### 8.7 Busqueda

#### `.search-wrap` con SVG inline
```html
<div class="search-wrap">
  <span class="search-icon">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  </span>
  <input type="text" [ngModel]="searchQ()" (ngModelChange)="searchQ.set($event)" placeholder="Buscar...">
</div>
```
- Icon posicion absolute left `12px`
- Input padding-left `36px`
- **REGLA**: usar SVG inline siempre. No usar emoji ni icon font (`&#128269;` esta roto en algunos entornos).
- `searchQ` debe ser `signal('')` para reactividad Angular signals. Usar `[ngModel]` + `(ngModelChange)` en lugar de `[(ngModel)]` con signals.

---

### 8.8 Acciones de tabla -- `.tb-action-btn`

Botones de accion secundaria usados en toolbars de tabla (Import / Exportar). Definidos con `styles:[]` en el componente (no global).

```html
<!-- Estilos en el componente -->
<!-- .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:4px 12px; border-radius:6px; border:1px solid var(--border2); background:var(--surface2); color:var(--muted); cursor:pointer; } -->

<!-- Import -->
<button class="tb-action-btn" (click)="openPaste()">
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/>
  </svg>
  Importar
</button>

<!-- Export -->
<button class="tb-action-btn" [disabled]="state.items().length === 0" (click)="doExport()">
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/>
  </svg>
  Exportar
</button>
```
- Siempre en par: Importar + Exportar
- SVG `10x10`, `opacity:.6` normal, `opacity:1` en hover
- `doExport()`: crea Blob JSON, descarga via `<a>` temporal

---

### 8.9 Multiseleccion en tabla

Patron para seleccionar y eliminar multiples filas. Usa `selected = signal<Set<number>>(new Set())`.

```html
<!-- TH checkbox column -->
<th style="width:36px">
  <span class="sel-icon" [class.sel-active]="allSelected()" (click)="toggleAll()" title="Seleccionar todos">&#10006;</span>
</th>

<!-- TD por fila -->
<td>
  <span class="sel-icon" [class.sel-active]="selected().has(f._i)" (click)="toggleSelect(f._i)">&#10006;</span>
</td>

<!-- Boton bulk delete (mostrar solo cuando selected().size > 0) -->
@if (selected().size > 0) {
  <button class="btn btn-danger btn-sm" (click)="deleteSelected()">
    <svg width="13" height="13" ...trash SVG...></svg>
    Eliminar ({{ selected().size }})
  </button>
}
```
- `.sel-icon`: borde `--border`, color `--muted`. Hover: borde+color `--danger`. Active: fondo `--danger`, color `#fff`
- `.row-selected`: clase en `<tr>` cuando `selected().has(f._i)`
- En mobile: tap en el item hace toggle; boton de eliminar al fondo de la lista

---

### 8.10 Trash icon SVG inline

```html
<button class="btn btn-sm btn-danger" (click)="deleteItem(i)">
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
</button>
```
- **REGLA**: usar SVG inline siempre. `&#128465;` (emoji papelera) esta roto en algunos entornos.

---

### 8.12 Tabs

#### `.pvp-tabs` / `.pvp-tab`
```html
<div class="pvp-tabs">
  <button class="pvp-tab pvp-tab--active">Tab 1</button>
  <button class="pvp-tab">Tab 2</button>
</div>
```
- Base: borde-bottom `2px transparent`, color `--muted`
- Active: borde-bottom `--accent`, color `--accent`
- Mobile: flex `1`, texto centrado

---

### 8.13 Feeds (mobile)

#### `.feeds-list` / `.feed-item` (expandible + multiseleccion)

Card colapsada: dot-liga + nombre + chevron + chips de datos.
Card expandida (tap): detalle stats + botones Editar/Eliminar.
Modo seleccion (long-press 500ms): dot → circulo check; tap = toggle seleccion.

```html
<div class="feeds-list">
  <div class="feed-item" [class.row-selected]="selected().has(f._i)" [class.feed-expanded]="expanded().has(f._i)">
    <div class="feed-league-dot fld-gl"></div>
    <div class="feed-info">
      <span class="feed-name">Nombre</span>
      <!-- chips fila -->
      <span><!-- chip IV --></span>
      <span><!-- chip Nivel --></span>
      <span><!-- chip Distancia --></span>
      <span><!-- chip Notif (solo si f.notif) --></span>
      <span><!-- chip pkm count (solo si f.pokemons?.length) --></span>
    </div>
  </div>
  <!-- detalle expandido (fuera del feed-item, condicional) -->
  <div class="card-detail">
    <!-- grid 3 col: ATK / DEF / STA -->
    <!-- botones Editar + Eliminar -->
  </div>
</div>
```

**Liga dots** (`.feed-league-dot`) -- patron identico a `.league-chip` del PVP:
- Shape: `border-radius: 100px`, `border: 1.5px solid`, padding `0 6px`, height `22px`
- GL: `border-color: #ff3d6b`, `background: rgba(255,61,107,.10)`, `color: #ff3d6b`
- UL: `border-color: #00e5ff`, `background: rgba(0,229,255,.10)`, `color: #00e5ff`
- ML: `border-color: #c6a500`, `background: rgba(198,165,0,.10)`, `color: #c6a500`
- `::after` content: `'GL'` / `'UL'` / `'ML'`

**Chips de datos** -- inline-flex, `font-size:10px`, `font-family:var(--mono)`, `border-radius:4px`, `padding:2px 6px`:
- IV / Nivel / Distancia: `background:var(--surface2)`, `border:1px solid var(--border)`, `color:var(--muted)`, icono SVG 9px
- Notif: `background:rgba(0,229,160,.1)`, `border:rgba(0,229,160,.25)`, `color:var(--accent)`, icono campana SVG
- Pokemon count: mismo estilo que Notif (cyan-verde `--accent`)

**Seccion expandida** -- `background:var(--surface)`, `border-bottom:1px solid var(--border)`:
- Label "Stats minimos": `9px`, mono, uppercase, `opacity:.5`
- Grid 3 columnas ATK/DEF/STA: celda con label + valor, `background:var(--surface2)`, `border-radius:6px`

**Barra contextual seleccion** (reemplaza stats/search cuando `selectMode`):
- `[X]` salir | contador "N seleccionados" | `tb-action-btn` Todos/Ninguno | `btn-danger btn-sm` papelera

---

## 9. Reglas de Composicion

1. **Tema unico oscuro** -- no hay light mode. Fondo base `#0e0f11`.
2. **Accent primario** app: `--accent` cyan-verde `#00e5a0`. Modulo PVP override a magenta `#ff3d6b`.
3. **Mono siempre** en valores numericos, badges, labels uppercase, familias de codigo.
4. **Border radius** escala: `4px` (pills/tags) -- `8px` (inputs/btns) -- `12px` (cards) -- `16px` (modals) -- `100px` (chips).
5. **Mobile first** en componentes: `min-height: 44-48px` en elementos tactiles.
6. **Color de liga siempre hardcoded** -- no variables CSS para los colores por liga.

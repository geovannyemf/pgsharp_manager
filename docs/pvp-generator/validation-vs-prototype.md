# Validación: Documentación vs Prototipo HTML

**Fecha:** 2026-04-07  
**Comparación:** design.md + wireframe.md vs pgsharp-pvp-importer.html

---

## 📊 Análisis de diferencias

### 1. TEMA VISUAL

| Aspecto | Documentación | Prototipo | ✓/✗ |
|---------|---------------|-----------|-----|
| Tema | Light mode | **Dark mode** | ✗ |
| BG Principal | #FFFFFF | **#0a0c14** | ✗ |
| Tipografía | Roboto | **Oxanium + Share Tech Mono** | ✗ |
| Colores GL | #1976D2 (azul) | **#ff3d6b (rosa/magenta)** | ✗ |
| Colores UL | #388E3C (verde) | **#00e5ff (cyan)** | ✗ |
| Colores ML | #7B1FA2 (púrpura) | **#c6a500 (oro)** | ✗ |

**Impacto:** ALTO — Necesita rewrite completo de design.md

---

### 2. ESTRUCTURA DE COMPONENTES

#### Documentación (design.md)
```
- PvpGeneratorComponent (shell)
- PvpImporterComponent (selector 3 ligas)
- PvpPreviewComponent (tabla)
- PokemonStatsDisplay (stats)
```

#### Prototipo HTML
```
- Header (logo, título, badge)
- Liga Selector (6 ligas, multi-select con checkmark)
- Options Row (Top N, Min/Max Level, Distance inputs)
- Progress Section (progress bar + log events)
- Results Section (tabs por liga + tabla)
- JSON Output Section (textarea con export)
```

**Impacto:** ALTO — Necesita actualizar wireframe.md

---

### 3. FUNCIONALIDAD

| Feature | Documentación | Prototipo | Cambio |
|---------|---------------|-----------|--------|
| Ligas disponibles | 3 (GL, UL, ML) | **6 (GL, UL, ML, Electric, Fantasy, Spring)** | ✗ |
| Multi-select | No | **Sí (checkbox style)** | ✗ |
| Top N selector | Dropdown/Radio | **Input number (1-50)** | ✓ (similar) |
| Min/Max Level | No | **Sí (input con min/max)** | ✗ |
| Distance filter | No | **Sí (input km)** | ✗ |
| Progress tracking | Simple spinner | **Progress bar + detailed log** | ✗ |
| Results display | Tabla simple | **Tabs + tabla por liga** | ✗ |
| Export format | Feeds objects | **JSON hlfeeds compatible** | ✓ |
| Output section | No explícito | **JSON textarea + botones copy/download** | ✗ |

**Impacto:** ALTO — Refactor de user stories

---

### 4. FLUJO DE USUARIO

#### Documentación
```
select league → fetch → preview → save as feeds → export
```

#### Prototipo
```
select leagues (1-6) → set options (Top N, Level, Distance)
  → fetch all selected → show progress bar
  → render results (tabs) → generate JSON
  → show JSON output (copy/download)
```

**Impacto:** ALTO — Diferente model mental

---

## 🎨 COLORES (Prototipo)

```css
:root {
  --bg: #0a0c14;           /* Fondo principal (muy oscuro) */
  --surface: #111420;      /* Cards, inputs */
  --surface2: #181c2e;     /* Hover, alternating rows */
  --border: #2a2f4a;       /* Borders */
  --accent: #ff3d6b;       /* GL Rosa/Magenta */
  --accent2: #00e5ff;      /* UL Cyan */
  --accent3: #ffe135;      /* ML Amarillo dorado */
  --text: #e8eaf6;         /* Texto principal */
  --muted: #5c6385;        /* Texto secundario */
  --success: #00e676;      /* Verde éxito */
  --warn: #ff9100;         /* Naranja warning */
  --gl: #ff3d6b;           /* Great League */
  --ul: #00e5ff;           /* Ultra League */
  --ml: #c6a500;           /* Master League */
  --electric: #ffe135;     /* Electric Cup */
  --fantasy: #b388ff;      /* Fantasy Cup */
  --spring: #69f0ae;       /* Spring Cup */
}
```

---

## 📝 TIPOGRAFÍA (Prototipo)

```
Headings: 'Oxanium', sans-serif (bold, 800)
Body: 'Oxanium', sans-serif (regular, 400-600)
Mono: 'Share Tech Mono', monospace (para IVs, numeros)

Sizes:
- h1: 1.6rem (26px)
- p: 0.85rem
- section-title: 0.7rem (pequeño, uppercase, letter-spacing 0.2em)
- inputs: 0.9rem
- table headers: 0.68rem
- table cells: 0.88rem
```

**Estilo:** Tech-forward, cyberpunk aesthetic, arcade-like

---

## 🔧 COMPONENTES UI (Prototipo)

### Liga Cards
```html
<div class="league-card" (MULTI-SELECT)>
  <div class="dot" style="background: {color}"></div>
  <span>{icon} {label}</span>
  <span class="check-icon">✓</span>
</div>

Colores dinámicos:
- GL: Rosa con glow
- UL: Cyan con glow
- ML: Oro con glow
- Electric: Amarillo eléctrico
- Fantasy: Púrpura
- Spring: Verde primavera
```

### Progress Bar
```html
<div class="progress-wrap">
  <div class="progress-bar-bg">
    <div class="progress-bar-fill"></div>
  </div>
  <div class="progress-log">
    <div class="log-line">✓ Great League: 10 pokémon obtenidos</div>
    <div class="log-line err">✗ Ultra League: timeout</div>
    ...
  </div>
</div>
```

### Results Tabs
```html
<div class="results-tabs">
  <button class="rtab active">Great League (10)</button>
  <button class="rtab">Ultra League (10)</button>
  <button class="rtab">Master League (10)</button>
</div>
```

### Rank Badge
```html
<span class="rank-badge rank-1">1st</span>  /* Dorado con glow */
<span class="rank-badge rank-2">2nd</span>  /* Plateado */
<span class="rank-badge rank-3">3rd</span>  /* Naranja */
<span class="rank-badge rank-other">4+</span> /* Gris */
```

### IV Chips
```html
<div class="iv-chip">
  <span class="iv-val atk">0</span>   <!-- Rojo/Rosa -->
  <span class="iv-val def">15</span>  <!-- Cyan -->
  <span class="iv-val hp">15</span>   <!-- Verde -->
</div>
```

---

## ✅ QUÉ ESTÁ CORRECTO

1. ✓ Estructura modular (componentes separados)
2. ✓ Responsive design (media queries para mobile)
3. ✓ Multi-liga support (generalizable)
4. ✓ Export formato JSON (hlfeeds compatible)
5. ✓ Error handling (try/catch, logs)
6. ✓ Progress tracking (UX durante fetch)
7. ✓ Accessibility básica (labels, inputs)

---

## ✗ QUÉ NECESITA ACTUALIZAR

| Documento | Cambios |
|-----------|---------|
| **design.md** | Rewrite: Dark mode, Oxanium font, colores cyberpunk (GL rosa, UL cyan, ML oro) |
| **wireframe.md** | Agregar: 6 ligas, options row (Level, Distance), progress bar detallado, tabs, JSON output |
| **user-stories.md** | Refactor: Agregar soporte para 6 ligas, opciones avanzadas, progress logging, JSON export |

---

## 🎯 IMPACTO EN SPRINT 1

**Usuario Stories afectadas:**
- US-1: Great League → incluir todos los 6 tipos de liga
- US-2: UL + ML → cambiar a "Electric, Fantasy, Spring Cups"
- US-4: JSON export, no solo Feed objects

**Nuevas tareas:**
- Agregar filter inputs (Level, Distance)
- Progress bar con logging detallado
- Results tabs por liga
- JSON textarea con copy/download

**Estimación:** +5-8 puntos (26 → 31-34 puntos)

---

## 📋 CHECKLIST DE ACTUALIZACIÓN

Pasos para alinear documentación con prototipo:

1. [ ] Reescribir design.md
   - [ ] Cambiar a tema dark mode
   - [ ] Actualizar colores (Oxanium, Magenta/Cyan/Oro)
   - [ ] Agregar specs de tipografía
   - [ ] Agregar componentes nuevos (tabs, progress, IV chips)

2. [ ] Actualizar wireframe.md
   - [ ] Agregar estructura completa (6 secciones)
   - [ ] Agregar 6 ligas en grid
   - [ ] Agregar options row (inputs)
   - [ ] Agregar progress section
   - [ ] Agregar results tabs
   - [ ] Agregar JSON output

3. [ ] Refactor user-stories.md
   - [ ] Crear US por componente skeleton
   - [ ] Agregar US de funcionalidad
   - [ ] Ajustar puntos (estimación actualizada)

4. [ ] Actualizar sprint-plan.md
   - [ ] Nueva cronología (componentes skeleton primero)
   - [ ] Nuevas dependencias
   - [ ] Nuevas tareas técnicas


# PVP Generator — Sprint 1 User Stories (Skeleton-First Strategy)

**Estrategia:** Componentes skeleton (UI solo) primero, luego funcionalidad  
**Razón:** Evitar retrabajo por cambios de diseño que afecten lógica  
**Sprint 1:** 6 componentes skeleton + 3 User Stories de funcionalidad core  
**Estimación total:** 34 puntos

---

## FASE 1: COMPONENTES SKELETON (UI Structure only)

Cada componente skeleton implementa:
- ✓ Template HTML (estructura)
- ✓ Estilos CSS (design tokens)
- ✓ Mock data (para visualizar)
- ✗ NO lógica de eventos
- ✗ NO API calls
- ✗ NO state management

Objetivo: Validar diseño antes de agregar lógica.

---

## 🎯 US-SKEL-1: Header Component Skeleton

**ID:** PVP-SKEL-001  
**Prioridad:** P0 (bloqueador)  
**Puntos:** 2  
**Tipo:** UI/Skeleton  
**Depende de:** Nada

### Descripción

```
COMO developer
QUIERO crear el Header component con estructura HTML/CSS sin lógica
PARA validar el diseño antes de agregar funcionalidad
```

### Criterios de aceptación

```
[ ] Header component existe: src/app/pages/pvp-generator/header.component.ts
[ ] Template renderiza logo icon (⚔️) 52x52px con glow rosa
[ ] Renderiza h1 "PGSharp PVP Rank Importer" (uppercase, 1.6rem)
[ ] Renderiza p "Obtén top rankings..." (0.85rem, muted)
[ ] Badge "v2.0" está posicionado en derecha (margin-left auto)
[ ] Header tiene padding 32px (desktop) / 20px (mobile)
[ ] Border-bottom 1px solid var(--border)
[ ] Background tiene gradient rgba(255,61,107,0.08)
[ ] Responsive funciona (comprobado en DevTools)
[ ] Componente compila sin errores
```

### Notas técnicas

```
Template:
<header>
  <div class="logo-icon">⚔️</div>
  <div>
    <h1>PGSharp <span>PVP</span> Rank Importer</h1>
    <p>Obtén top rankings de PVPoke y genera JSON para PGSharp hlfeeds</p>
  </div>
  <span class="badge">v2.0</span>
</header>

Estilos:
- Use CSS variables (--bg, --accent, --text, etc)
- Glow effect en logo: box-shadow 0 0 24px rgba(255,61,107,0.5)
- Gradient fondo: linear-gradient(180deg, rgba(255,61,107,0.08) 0%, transparent 100%)
- Font: 'Oxanium' para todo

No incluir:
- @Input properties
- Event handlers
- Lógica de componente
```

### Testing

```
1. ng serve
2. Navegar a /pvp (si ruta existe, sino hardcodear en app.component)
3. Verificar header aparece en top
4. Inspeccionar elementos en DevTools
5. Cambiar viewport a mobile (< 600px) en DevTools
6. Verificar padding y responsive
```

### Definition of Done

- [ ] Componente compilado
- [ ] Template renderiza correctamente
- [ ] Estilos aplicados (verify en DevTools)
- [ ] Responsive funciona
- [ ] Sin console errors

---

## 🎯 US-SKEL-2: Liga Selector Cards Skeleton

**ID:** PVP-SKEL-002  
**Prioridad:** P0  
**Puntos:** 3  
**Tipo:** UI/Skeleton  
**Depende de:** US-SKEL-1

### Descripción

```
COMO developer
QUIERO crear el Liga Selector component mostrando 6 ligas
PARA validar que el grid y cards se ven correctamente
```

### Criterios de aceptación

```
[ ] LeagueSelector component existe
[ ] Grid de 6 cards visible: Great, Ultra, Master, Electric, Fantasy, Spring
[ ] Cada card tiene: dot (circle coloreado) + label + mock checkmark
[ ] Cards tienen display flex, gap 10px, padding 14px 16px
[ ] Grid responsive: auto-fill minmax(160px, 1fr)
[ ] Estilos correctos:
    - Default: border #2a2f4a, bg #111420
    - Una card con clase .active tiene: border rosa, bg rgba(255,61,107,0.08)
[ ] El checkmark (✓) solo visible en card.active
[ ] Glow effect en dots (se ve el color)
[ ] Icons renderean: 🏆 💎 👑 ⚡ 🦋 🌸
[ ] Componente compila sin errores
[ ] Responsive: 1 fila desktop, se ve bien en mobile
```

### Notas técnicas

```
Mock data:
const LEAGUES = [
  { id: 'great', label: 'Great League', icon: '🏆', color: '#ff3d6b', dotColor: 'var(--gl)' },
  { id: 'ultra', label: 'Ultra League', icon: '💎', color: '#00e5ff', dotColor: 'var(--ul)' },
  { id: 'master', label: 'Master League', icon: '👑', color: '#c6a500', dotColor: 'var(--ml)' },
  { id: 'electric', label: 'Electric Cup', icon: '⚡', color: '#ffe135', dotColor: 'var(--electric)' },
  { id: 'fantasy', label: 'Fantasy Cup', icon: '🦋', color: '#b388ff', dotColor: 'var(--fantasy)' },
  { id: 'spring', label: 'Spring Cup', icon: '🌸', color: '#69f0ae', dotColor: 'var(--spring)' },
];

Una card hardcodeada como .active para ver estilos.

No incluir:
- Click handlers
- Selection logic
- State changes
```

### Testing

```
1. Renderizar en header o página
2. Verificar 6 cards aparecen
3. Una card tiene clase .active
4. Colores de dots correctos
5. Grid responsive en mobile
```

### Definition of Done

- [ ] 6 cards renderean
- [ ] Estilos CSS aplicados
- [ ] Mock .active funciona
- [ ] Responsive OK
- [ ] Sin errores

---

## 🎯 US-SKEL-3: Options Form Skeleton

**ID:** PVP-SKEL-003  
**Prioridad:** P0  
**Puntos:** 2  
**Tipo:** UI/Skeleton  
**Depende de:** US-SKEL-2

### Descripción

```
COMO developer
QUIERO crear el Options Form component con 4 inputs
PARA que el usuario pueda cambiar Top N, Level, Distance
```

### Criterios de aceptación

```
[ ] OptionsForm component existe
[ ] 4 inputs visible: Top N, Min Level, Max Level, Distance
[ ] Cada input tiene label arriba (0.7rem uppercase)
[ ] Labels en color muted (#5c6385)
[ ] Inputs tienen styling correcto:
    - bg #111420, border 1px #2a2f4a
    - Padding 9px 14px, border-radius 8px
    - Font 0.9rem Oxanium
    - Min-width 120px
[ ] Valores por defecto:
    - Top N: 10 (min 1, max 50)
    - Min Level: 1 (min 1, max 51)
    - Max Level: 51 (min 1, max 51)
    - Distance: 0 (min 0)
[ ] Botón "⚡ Obtener rankings" a la derecha (btn-primary)
[ ] Row layout: flex gap 16px flex-wrap
[ ] Componente compila sin errores
```

### Notas técnicas

```
HTML structure:
<div class="options-row">
  <div class="field-group">
    <label>Top N pokémon</label>
    <input type="number" value="10" min="1" max="50">
  </div>
  <div class="field-group">
    <label>Nivel mínimo (level)</label>
    <input type="number" value="1" min="1" max="51">
  </div>
  <div class="field-group">
    <label>Nivel máximo (lvmax)</label>
    <input type="number" value="51" min="1" max="51">
  </div>
  <div class="field-group">
    <label>Distancia (km)</label>
    <input type="number" value="0" min="0">
  </div>
  <button class="btn btn-primary" disabled>⚡ Obtener rankings</button>
</div>

El botón disabled porque es skeleton (no hay validación aún).
```

### Definition of Done

- [ ] 4 inputs renderean con labels
- [ ] Valores por defecto correctos
- [ ] Botón en derecha
- [ ] Responsive (inputs stacked en mobile)
- [ ] Sin errores

---

## 🎯 US-SKEL-4: Progress Indicator Skeleton

**ID:** PVP-SKEL-004  
**Prioridad:** P1  
**Puntos:** 2  
**Tipo:** UI/Skeleton  
**Depende de:** US-SKEL-3

### Descripción

```
COMO developer
QUIERO ver el Progress Indicator component con bar + log
PARA validar estructura antes de agregar fetch logic
```

### Criterios de aceptación

```
[ ] ProgressIndicator component existe
[ ] Oculto por defecto (display none)
[ ] Cuando visible:
    - Label "PROCESANDO LIGAS..." (0.8rem bold uppercase)
    - Counter "3/6" (0.8rem monospace, derecha)
    - Progress bar (bg #2a2f4a, fill gradient)
    - Log section (monospace, 70px height, scrollable)
[ ] Mock log entries visible:
    - "✓ Great League: 10 pokémon obtenidos" (verde)
    - "✓ Ultra League: 10 pokémon obtenidos" (verde)
    - "✗ Master League: timeout" (rosa)
    - etc
[ ] Progress bar fill está al 50% (mock)
[ ] Estilos correctos (colores, fonts, spacing)
[ ] Componente compila sin errores
```

### Notas técnicas

```
Template:
<div class="progress-wrap visible">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <span>PROCESANDO LIGAS...</span>
    <span>3/6</span>
  </div>
  <div class="progress-bar-bg">
    <div class="progress-bar-fill" style="width: 50%;"></div>
  </div>
  <div class="progress-log">
    <div class="log-line ok">✓ Great League: 10 pokémon</div>
    <div class="log-line ok">✓ Ultra League: 10 pokémon</div>
    <div class="log-line err">✗ Master League: timeout</div>
  </div>
</div>

Por ahora: width 50% hardcoded, mock data.
```

### Definition of Done

- [ ] Componente renderiza
- [ ] Progress bar y log visibles
- [ ] Colores correctos (verde ok, rosa error)
- [ ] Responsive OK
- [ ] Sin errores

---

## 🎯 US-SKEL-5: Results Table Skeleton

**ID:** PVP-SKEL-005  
**Prioridad:** P1  
**Puntos:** 3  
**Tipo:** UI/Skeleton  
**Depende de:** US-SKEL-2

### Descripción

```
COMO developer
QUIERO crear la Results Table con tabs y pokémon data
PARA validar que los rank badges e IV chips se ven correctos
```

### Criterios de aceptación

```
[ ] ResultsTable component existe
[ ] Tabs para cada liga (Great League, Ultra, Master, etc)
[ ] Tab activo tiene: border rosa, bg rgba(255,61,107,0.1)
[ ] Tabla renderiza con mock data (5-10 pokémon)
[ ] Columnas: Rank │ Pokémon │ ATK │ DEF │ HP │ LV │ CP │ Score
[ ] Rank badges renderean:
    - .rank-1: 1 (dorado con glow)
    - .rank-2: 2 (plateado)
    - .rank-3: 3 (naranja)
    - .rank-other: 4+ (gris)
[ ] IV chips renderean:
    - "0" en rosa (ATK)
    - "15" en cyan (DEF)
    - "15" en verde (HP)
[ ] Table header styling: 0.68rem uppercase letter-spacing 0.15em
[ ] Table cells: 0.88rem, padding 11px 16px
[ ] Hover row: bg rgba(255,255,255,0.02)
[ ] Responsive: scroll horizontal en mobile
[ ] Componente compila sin errores
```

### Notas técnicas

```
Mock pokémon data:
[
  { rank: 1, pokemon: 'Galvantula', atk: 0, def: 15, hp: 15, level: 51, cp: 1499, score: 50.0 },
  { rank: 2, pokemon: 'Crobat', atk: 0, def: 14, hp: 15, level: 51, cp: 1499, score: 49.5 },
  { rank: 3, pokemon: 'Scrafty', atk: 0, def: 13, hp: 15, level: 50, cp: 1500, score: 48.2 },
  ...
]

CSS classes:
- rank-1 / rank-2 / rank-3 / rank-other (según rank)
- iv-val.atk / .def / .hp (colores)

No incluir:
- Click handlers
- Sorting
- Filtering
```

### Definition of Done

- [ ] Table renderiza con mock data
- [ ] Rank badges con colores correctos
- [ ] IV chips con colores correctos
- [ ] Estilos CSS aplicados
- [ ] Responsive OK
- [ ] Sin errores

---

## 🎯 US-SKEL-6: JSON Output Skeleton

**ID:** PVP-SKEL-006  
**Prioridad:** P1  
**Puntos:** 2  
**Tipo:** UI/Skeleton  
**Depende de:** US-SKEL-5

### Descripción

```
COMO developer
QUIERO crear JSON Output component con textarea y botones
PARA que el usuario pueda ver y descargar JSON
```

### Criterios de aceptación

```
[ ] JSONOutput component existe
[ ] Textarea con mock JSON data (hlfeeds array)
[ ] Readonly textarea
[ ] Toolbar con 3 botones:
    - "📋 Ver JSON" (secondary)
    - "⬇️ Copiar JSON" (secondary)
    - "💾 Descargar JSON" (success)
[ ] Textarea styling:
    - bg #181c2e, border none
    - Font 'Share Tech Mono' 0.8rem
    - Min-height 300px
    - Color #e8eaf6
[ ] Botones funcional visualmente (sin lógica)
[ ] Responsive: botones wrap en mobile
[ ] Componente compila sin errores
```

### Notas técnicas

```
Mock JSON:
[
  {
    "name": "[PVP GL #1] Galvantula",
    "pokemons": [596],
    "minAtk": 0, "maxAtk": 0,
    "minDef": 15, "maxDef": 15,
    "minSta": 15, "maxSta": 15,
    "level": 51, "lvmax": 51,
    "notif": true
  },
  ...
]

Buttons: disabled (no handlers aún)
```

### Definition of Done

- [ ] Textarea con mock JSON
- [ ] Botones visibles
- [ ] Estilos correctos
- [ ] Responsive OK
- [ ] Sin errores

---

## FASE 2: FUNCIONALIDAD CORE (Con lógica)

---

## 🎯 US-1: Fetch and Display Rankings (Great League + All 6 ligas)

**ID:** PVP-001  
**Prioridad:** P0  
**Puntos:** 13  
**Tipo:** Feature (Funcionalidad Core)  
**Depende de:** US-SKEL-1 a US-SKEL-6  
**Sprint:** 1

### Descripción

```
COMO usuario competitivo
QUIERO seleccionar ligas y clickear "Obtener rankings"
PARA ver los top pokémon de PVPoke en una tabla
```

### Criterios de aceptación

```
[ ] Click liga card hace select/deselect (toggle)
[ ] Selected liga tiene clase .active
[ ] Botón "Obtener rankings" enabled cuando ≥1 liga seleccionada
[ ] Click botón → show progress bar, deshabilitar botón
[ ] Para cada liga seleccionada:
    - Call PVPoke API con Top N + Level filters
    - Update progress bar (0% → 100%)
    - Log line para cada liga (✓ ok o ✗ err)
[ ] Cuando todo completa:
    - Hide progress bar
    - Show results tabs (una por liga)
    - Renderear tabla con datos
    - Show toast "✅ Rankings importados correctamente"
[ ] Tabla muestra datos correctos:
    - Rank numbers (1, 2, 3, ...)
    - Pokémon names
    - IVs exactos de PVPoke
    - Levels y CPs correctos
[ ] Rank badges correctos (1st oro, 2nd plata, 3rd naranja, 4+ gris)
[ ] IV chips con colores (ATK rosa, DEF cyan, HP verde)
[ ] Error handling: si una liga falla, mostrar ✗ en log pero continuar con otras
[ ] Timeout 5s con retry 1 automático
```

### Tareas técnicas

```
1. Crear PvpApiService:
   - Method: getLeagueRankings(league, topN, minLevel, maxLevel)
   - URL: https://pvpoke.com/data/rankings/{cup}/overall/{cp}/
   - Parse response, slice(0, topN)
   - Timeout 5s, retry 1

2. Crear PvpTransformerService:
   - Transform PVPoke data → internal model
   - Map fields: speciesId, name, dexNum, atk, def, hp, level, cp

3. Crear PvpRankingService:
   - Orquesta: API → Transform → Table
   - Maneja progress updates
   - Log events

4. Actualizar componentes skeleton:
   - Add click handlers a liga cards
   - Add logic a botón fetch
   - Wire progress bar con eventos
   - Renderear tabs dinámicamente
   - Renderear tabla con resultados
```

### Testing

```
1. ng serve
2. Seleccionar Great League
3. Seleccionar Ultra League
4. Click "Obtener rankings"
5. Esperar progress bar (2-3 segundos)
6. Ver tabla con 10 pokémon
7. Verificar Galvantula #1 tiene IVs 0/15/15
8. Verificar colores de rank badges
9. Verificar IV colors (rosa/cyan/verde)
10. Cambiar Top N y refetchar
11. Test con múltiples ligas
12. Test error handling (desconectar, ver ✗ en log)
```

### Definition of Done

- [ ] API fetch funciona (real data from PVPoke)
- [ ] Progress bar actualiza
- [ ] Tabla renderiza con datos correctos
- [ ] Error handling funciona
- [ ] Todos los badges/chips tienen colores correctos
- [ ] Tests manuales pasan

---

## 🎯 US-4: Export Results as JSON + Download

**ID:** PVP-004  
**Prioridad:** P0  
**Puntos:** 8  
**Tipo:** Feature (Funcionalidad Export)  
**Depende de:** US-1  
**Sprint:** 1

### Descripción

```
COMO usuario
QUIERO descargar los rankings como JSON compatible con PGSharp hlfeeds
PARA usarlos en la app
```

### Criterios de aceptación

```
[ ] Después de fetch, JSON Output section visible
[ ] Textarea muestra JSON generado (array de objects)
[ ] Cada object tiene:
    - name: "[PVP GL #1] Galvantula"
    - pokemons: [596] (dexNum)
    - level: 51, lvmax: 51
    - minAtk/maxAtk: 0, minDef/maxDef: 15, minSta/maxSta: 15
    - notif: true
    - (resto de campos Feed defaults)
[ ] Botón "Copiar JSON" → copia al clipboard, muestra toast
[ ] Botón "Descargar JSON" → descarga archivo pvp-rankings.json
[ ] JSON válido (parseable)
[ ] JSON compatible con PGSharp hlfeeds section
[ ] Se genera JSON para TODAS las ligas seleccionadas en un array
[ ] Test en PGSharp: paste JSON en hlfeeds → acepta sin error
```

### Tareas técnicas

```
1. Crear PvpExporterService:
   - Transform rankings → hlfeeds compatible JSON
   - Campo "name" format: "[PVP {liga} #{rank}] {pokemon}"
   - Otros campos: defaults Feed

2. Actualizar JSONOutput component:
   - Display textarea con JSON stringified (pretty print)
   - Copy to clipboard button (usar navigator.clipboard)
   - Download JSON button (crear blob, trigger download)
   - Toast notifications

3. Wire resultsSection con JSON output:
   - Cuando fetch completa → generate JSON
   - Auto-populate textarea
```

### Testing

```
1. Fetch rankings (US-1)
2. Ver textarea con JSON
3. Copy button → verifica clipboard
4. Download button → archivo descargado pvp-rankings.json
5. Abrir archivo en editor → verificar JSON válido
6. En PGSharp (móvil):
   - Ir a Settings → Import
   - Pegar JSON en hlfeeds section (si soporta)
   - Verificar que importa sin error
7. Cambiar Top N, refetchar → JSON se actualiza
```

### Definition of Done

- [ ] JSON generado correctamente
- [ ] Copy funciona (verified clipboard)
- [ ] Download funciona (archivo existe)
- [ ] JSON es válido
- [ ] Campos son correctos y completos
- [ ] Tested en PGSharp

---

## FASE 3: FUTURE SPRINTS (Backlog)

### Sprint 2 candidates

- US-3: Cache in localStorage (TTL 1 hora)
- US-5: Advanced filtering (Min Score, cups selection)
- US-6: Edit before saving (manual adjustments)
- US-7: Error handling polish
- US-8: Search in results

### Sprint 3+

- Defenders rankings
- Mega evolutions
- Raid counters
- Research rewards

---

## Resumen de puntos

**Sprint 1 - Skeleton Phase:** 14 puntos
- SKEL-1: 2
- SKEL-2: 3
- SKEL-3: 2
- SKEL-4: 2
- SKEL-5: 3
- SKEL-6: 2

**Sprint 1 - Funcionalidad Phase:** 21 puntos
- US-1: 13
- US-4: 8

**Total Sprint 1:** 35 puntos (puede dividirse en 2 sprints si es necesario)


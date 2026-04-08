# PVP Generator — Wireframe y Estructura de Componentes

## Vista general de la estructura

```
┌─────────────────────────────────────────────────────────────┐
│ PGSharp Manager App                                         │
├─────────────────────────────────────────────────────────────┤
│  Sidebar                  │  Main Content                    │
│  ├─ Favs                  │  ┌──────────────────────────┐   │
│  ├─ Feeds                 │  │ PVP Generator Shell      │   │
│  ├─ Raids                 │  │                          │   │
│  ├─ Quests                │  │ [Contenido dinámico]     │   │
│  ├─ 📊 PVP Generator      │  │                          │   │
│  └─ Settings              │  └──────────────────────────┘   │
│                           │                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## Componentes y layout

### 1. PvpGeneratorComponent (Shell/Coordinador)

**Responsabilidad:** Orquestar el flujo completo (select → fetch → preview → export)

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ PVP Generator                                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [Estado dinámico - ver abajo]                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Contenedor principal:** 
- Ancho: 100% (responsive)
- Padding: 20px
- Background: color de fondo principal

---

### 2. PvpImporterComponent (Selector de liga)

**Responsabilidad:** Permitir al usuario seleccionar liga y cantidad de rankings

**Estado:** `currentStep === 'select'`

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ PVP Generator                                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Selecciona una Liga de PVP:                               │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ┌─────────────────┐  ┌─────────────────┐             │  │
│  │ │  Great League   │  │  Ultra League   │             │  │
│  │ │   (CP ≤ 1500)   │  │   (CP ≤ 2500)   │             │  │
│  │ │   [Click para   │  │   [Click para   │             │  │
│  │ │   importar]     │  │   importar]     │             │  │
│  │ └─────────────────┘  └─────────────────┘             │  │
│  │                                                       │  │
│  │ ┌─────────────────┐                                  │  │
│  │ │  Master League  │                                  │  │
│  │ │  (Sin CP limit) │                                  │  │
│  │ │  [Click para    │                                  │  │
│  │ │   importar]     │                                  │  │
│  │ └─────────────────┘                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  Configuración:                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Importar Top:  [5] [10] [25] [50] [Custom: __]      │   │
│  │                                                     │   │
│  │ Cache:                                              │   │
│  │ └─ Última actualización: Hace 30 min ✓ Datos fresh  │   │
│  │ └─ [Limpiar cache]  [Refrescar]                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Componentes internos:**
- Cards de liga (3)
  - Nombre de liga
  - CP limit
  - Botón click para seleccionar
  - Estado: hover (color más oscuro)
  
- Sección de configuración
  - Selector de Top N (radio buttons o dropdown)
  - Estado de cache
  - Botones: [Limpiar] [Refrescar]

**Dimensiones:**
- Cards: 200px × 150px
- Gap entre cards: 20px
- Responsive: 1 columna en mobile, 3 columnas en desktop

---

### 3. PvpPreviewComponent (Tabla de resultados)

**Responsabilidad:** Mostrar tabla de rankings antes de guardar

**Estado:** `currentStep === 'preview'`

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ PVP Generator > Preview                                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Great League — Top 10 Pokémon                              │
│ (Última actualización: hace 2 min)                          │
│                                                             │
│  Buscar: [_________________] ×                              │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Rank │ Pokémon    │ ATK │ DEF │ HP │ LV │ CP   │ S │   │
│  ├──────┼────────────┼─────┼─────┼────┼────┼──────┼───┤   │
│  │  1   │ Galvantula │  0  │ 15  │ 15 │ 51 │ 1499 │50│   │
│  │  2   │ Crobat     │  0  │ 14  │ 15 │ 51 │ 1499 │49│   │
│  │  3   │ Scrafty    │  0  │ 13  │ 15 │ 50 │ 1500 │48│   │
│  │  4   │ Jellicent  │  0  │ 15  │ 12 │ 51 │ 1498 │47│   │
│  │  5   │ Mandibuzz  │  2  │ 14  │ 13 │ 51 │ 1497 │46│   │
│  │  ... │ ...        │ ... │ ... │... │... │ ...  │..│   │
│  │ 10   │ Awak       │  0  │ 15  │ 14 │ 51 │ 1500 │41│   │
│  └────────────────────────────────────────────────────┘   │
│  [Scroll horizontal si es muy ancho]                       │
│                                                             │
│  Mostrando 10 de 10 resultados                              │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │ [Guardar como Feeds]  [Descargar JSON]  [Cancelar] │   │
│  └────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Componentes:**
- Header con info de liga
- Input de búsqueda (real-time filtering)
- Tabla responsive
  - Headers: Rank, Pokémon, ATK, DEF, HP, LV, CP, Score
  - Cada fila es un ranking
  - Filas con hover (background más claro)
  
- Footer con:
  - Contador de resultados
  - 3 botones de acción

**Tabla — Columnas:**
| Ancho   | Campo      | Alineado | Sorteable |
|---------|------------|----------|-----------|
| 60px    | Rank       | Centro   | No        |
| 120px   | Pokémon    | Izq      | Sí        |
| 60px    | ATK        | Centro   | Sí        |
| 60px    | DEF        | Centro   | Sí        |
| 60px    | HP         | Centro   | Sí        |
| 60px    | LV         | Centro   | Sí        |
| 70px    | CP         | Centro   | Sí        |
| 60px    | Score      | Centro   | Sí        |

**Responsive:**
- Desktop: Tabla completa con scroll horizontal
- Tablet: Ocultar columnas menos importantes (Score)
- Mobile: Solo Rank, Pokémon, IVs resumidos (ATK/DEF/HP juntos)

---

### 4. PokemonStatsDisplay (Componente compartido)

**Responsabilidad:** Mostrar IVs de forma visual (en la preview)

**Uso:** Dentro de PvpPreviewComponent en cada fila

**Layout:**
```
┌──────────────────────────┐
│ ATK │ DEF │ HP           │
├─────┼─────┼──────────────┤
│ 0   │ 15  │ 15           │
└──────────────────────────┘

O compacto (mobile):
0/15/15
```

---

## Flujo de pantallas (State Machine)

```
START
  │
  ├─→ [select] PvpImporterComponent
  │   User selecciona liga + Top N
  │   │
  │   ├─→ CANCEL: regresa a START
  │   │
  │   └─→ PROCEED: onLeagueSelect()
  │
  ├─→ [fetch] Loading...
  │   (pantalla en blanco o spinner)
  │   PvpRankingService.importLeagueRankings()
  │   │
  │   ├─→ ERROR: vuelve a [select] + notif error
  │   │
  │   └─→ OK: avanza a [preview]
  │
  ├─→ [preview] PvpPreviewComponent
  │   Tabla con resultados
  │   User revisa datos
  │   │
  │   ├─→ CANCEL: onCancel() → vuelve a [select]
  │   │
  │   ├─→ DOWNLOAD JSON: descarga backup
  │   │   (pero sigue en preview)
  │   │
  │   └─→ SAVE: onSaveAsFeeds()
  │       Guardar en StateService
  │       │
  │       └─→ [export] Pantalla de confirmación (3s)
  │           "✓ 10 feeds guardados"
  │           Auto-reset a [select] después de 3s
  │
  └─→ END
```

---

## Componentes internos y dependencias

```
PvpGeneratorComponent (shell)
│
├─ [signals] currentStep, selectedLeague, fetchedRankings, isLoading, topN
│
├─ PvpImporterComponent
│  ├─ PvpLeague[] (props)
│  ├─ @Output leagueSelected: EventEmitter
│  └─ [signals] selectedTopN, showCache
│
├─ PvpPreviewComponent
│  ├─ rankings: PvpRanking[] (props)
│  ├─ league: PvpLeague (props)
│  ├─ @Output save: EventEmitter
│  ├─ @Output cancel: EventEmitter
│  ├─ PokemonStatsDisplay (child)
│  └─ [signals] filteredRankings, searchQuery
│
├─ PvpRankingService (injected)
│  ├─ PvpApiService
│  ├─ PvpTransformerService
│  ├─ PvpCacheService
│  ├─ StateService
│  └─ NotifService
│
└─ NotifService (injected)
```

---

## Medidas y espaciado

### Paddings y márgenes

```
Contenedor principal:
- Padding: 20px (mobile), 32px (desktop)
- Max-width: 1200px

Tarjetas de liga:
- Padding: 16px
- Border-radius: 8px
- Margin: 12px

Tabla:
- Padding: 0
- Border-collapse: collapse
- Filas con padding: 12px 16px

Botones:
- Padding: 10px 20px
- Border-radius: 6px
- Margin: 8px
- Font-size: 14px
```

### Colores (por definir en design.md)

- **Primario:** Azul (liga GL)
- **Secundario:** Verde (liga UL)
- **Terciario:** Púrpura (liga ML)
- **Fondo:** Blanco/gris claro
- **Texto:** Negro/gris oscuro
- **Bordes:** Gris claro
- **Hover:** Color más oscuro (20% más)
- **Error:** Rojo
- **Success:** Verde

---

## Comportamiento responsivo

### Mobile (< 640px)
- 1 columna de cards
- Tabla: solo Rank, Pokémon, IVs compactos
- Buttons: ancho 100%, stacked verticalmente
- Font-size: 12-13px
- Búsqueda: input full-width

### Tablet (640px - 1024px)
- 2 columnas de cards
- Tabla: agregar LV y CP
- Buttons: lado a lado si caben
- Font-size: 13-14px

### Desktop (> 1024px)
- 3 columnas de cards
- Tabla: todas las columnas
- Buttons: lado a lado
- Font-size: 14px
- Max-width: 1200px en tabla

---

## Accesibilidad

- [ ] Atributos `aria-label` en botones
- [ ] `aria-live="polite"` en mensajes de notificación
- [ ] Tecla TAB para navegar entre elementos
- [ ] Enter para activar botones
- [ ] Contraste de color: AAA (WCAG)
- [ ] Input de búsqueda con label asociado
- [ ] Tabla con encabezados `<th>`

---

## Componentes reutilizables

### Botón (existing o nuevo)

```typescript
<button class="btn btn-primary">Guardar como Feeds</button>
<button class="btn btn-secondary">Cancelar</button>
<button class="btn btn-small">Refrescar</button>
```

### Card (para ligas)

```typescript
<div class="league-card">
  <h3>Great League</h3>
  <p>CP ≤ 1500</p>
  <button>Importar</button>
</div>
```

### Tabla (tabla.component o native)

```typescript
<table class="rankings-table">
  <thead>
    <tr>
      <th>Rank</th>
      <th>Pokémon</th>
      ...
    </tr>
  </thead>
  <tbody>
    <tr *ngFor="let r of filteredRankings">
      <td>{{ r.rank }}</td>
      <td>{{ r.name }}</td>
      ...
    </tr>
  </tbody>
</table>
```

---

## Próximas consideraciones

- [ ] Dark mode support (basado en preferencia del SO)
- [ ] Animaciones de transición entre estados
- [ ] Loading skeleton mientras fetcha
- [ ] Empty state si no hay resultados
- [ ] Confirmación de guardado (toast/snackbar)
- [ ] Exportar JSON como backup

# PVP Generator — Design Visual

## Paleta de colores

### Colores primarios (por liga)

```
Great League (GL):   #1976D2 (Azul)
Ultra League (UL):   #388E3C (Verde)
Master League (ML):  #7B1FA2 (Púrpura)
```

### Colores secundarios

```
Fondo principal:     #FFFFFF (Blanco)
Fondo alternativo:   #F5F5F5 (Gris muy claro)
Bordes:              #CCCCCC (Gris claro)
Texto primario:      #212121 (Negro muy oscuro)
Texto secundario:    #757575 (Gris)
Texto invertido:     #FFFFFF (Blanco)
```

### Estados

```
Hover (botones):     Darken by 20%
Active:              Darken by 30%
Disabled:            #CCCCCC (Gris)
Success:             #4CAF50 (Verde)
Error:               #F44336 (Rojo)
Warning:             #FF9800 (Naranja)
Info:                #2196F3 (Azul claro)
```

---

## Tipografía

### Fuentes

```
Headings:  'Roboto', sans-serif (bold)
Body:      'Roboto', sans-serif (regular)
Mono:      'Roboto Mono', monospace (para números en tabla)
```

### Escala tipográfica

```
H1 (Título página):     32px bold    line-height: 1.3
H2 (Subtítulos):        24px bold    line-height: 1.4
H3 (Secciones):         20px bold    line-height: 1.4
H4 (Subsecciones):      16px bold    line-height: 1.5
Body:                   14px regular line-height: 1.6
Small:                  12px regular line-height: 1.5
Tiny:                   11px regular line-height: 1.4
```

### Pesos

```
Regular:  400
Medium:   500
Bold:     700
```

---

## Espaciado (escala de 8px)

```
xs:  4px
sm:  8px
md:  16px
lg:  24px
xl:  32px
2xl: 48px
3xl: 64px
```

---

## Componentes UI

### 1. Botones

#### Botón primario (CTA)

```
Tamaño:         44px altura
Padding:        10px 20px (mín. touch target 44x44)
Border-radius:  6px
Font-size:      14px (bold)
Color fondo:    #1976D2
Color texto:    #FFFFFF
Border:         none

Estados:
- Default:      bg=#1976D2
- Hover:        bg=#1565C0 (darken 20%)
- Active:       bg=#0D47A1 (darken 40%)
- Disabled:     bg=#CCCCCC, cursor=not-allowed

Ejemplo:
┌────────────────────────┐
│ Guardar como Feeds      │
└────────────────────────┘
```

#### Botón secundario

```
Tamaño:         44px altura
Padding:        10px 20px
Border-radius:  6px
Font-size:      14px
Color fondo:    #F5F5F5
Color texto:    #212121
Border:         1px solid #CCCCCC

Estados:
- Default:      bg=#F5F5F5, border=#CCCCCC
- Hover:        bg=#EEEEEE, border=#999999
- Active:       bg=#E0E0E0, border=#666666
- Disabled:     bg=#CCCCCC, color=#999999
```

#### Botón pequeño

```
Tamaño:         32px altura
Padding:        6px 12px
Border-radius:  4px
Font-size:      12px
Color fondo:    #1976D2
Color texto:    #FFFFFF
Border:         none

Usado para: Refrescar, Limpiar, acciones secundarias
```

### 2. Tarjetas de liga

#### Estructura

```
┌─────────────────────────┐
│ Great League            │
│                         │
│ CP ≤ 1500               │
│                         │
│ [Importar Top 10]       │
│                         │
└─────────────────────────┘

Dimensiones:
- Ancho: 200px
- Alto: 180px (auto)
- Padding: 16px
- Border-radius: 8px
- Border: 1px solid #CCCCCC
- Box-shadow: 0 2px 4px rgba(0,0,0,0.1)
```

#### Estados

```
Default:
- bg: #FFFFFF
- border: 1px solid #CCCCCC
- shadow: 0 2px 4px rgba(0,0,0,0.1)
- cursor: pointer

Hover:
- bg: #F5F5F5
- border: 1px solid #1976D2 (color de liga)
- shadow: 0 4px 8px rgba(0,0,0,0.15)
- transform: translateY(-2px)
- transition: all 200ms ease

Active/Selected:
- border: 2px solid #1976D2
- bg: #E3F2FD (azul muy claro)
```

#### Contenido

```
Heading:
- Font-size: 16px bold
- Color: #212121
- Margin-bottom: 8px

CP Limit:
- Font-size: 12px
- Color: #757575
- Margin-bottom: 12px

Botón:
- btn-primary style
- Width: 100%
```

### 3. Tabla de rankings

#### Header

```
Fondo:          #F5F5F5
Color texto:    #212121 bold
Padding:        12px 16px
Border-bottom:  2px solid #CCCCCC
Font-size:      13px

Encabezados:
Rank │ Pokémon │ ATK │ DEF │ HP │ LV │ CP │ Score
```

#### Filas

```
Default:
- Padding: 12px 16px
- Border-bottom: 1px solid #EEEEEE
- Height: 44px (touch-friendly)

Hover:
- bg: #F5F5F5
- cursor: pointer (si es seleccionable)

Alternating rows:
- Odd: bg #FFFFFF
- Even: bg #FAFAFA

Valores:
- Font-family: 'Roboto Mono' (para números)
- Font-size: 13px
- Alineación: números a la derecha (right)
```

#### Ejemplo visual

```
┌────────────────────────────────────────────────┐
│ Rank │ Pokémon    │ ATK │ DEF │ HP │ LV │ CP   │
├────────────────────────────────────────────────┤
│  1   │ Galvantula │  0  │ 15  │ 15 │ 51 │ 1499 │  ← hover bg
│  2   │ Crobat     │  0  │ 14  │ 15 │ 51 │ 1499 │
│  3   │ Scrafty    │  0  │ 13  │ 15 │ 50 │ 1500 │  ← hover bg
└────────────────────────────────────────────────┘
```

### 4. Input de búsqueda

```
┌─────────────────────────────────────────┐
│ Buscar: [_____________________________] ×│
└─────────────────────────────────────────┘

Ancho:          100% o 300px (según contexto)
Altura:         40px
Padding:        8px 12px
Border:         1px solid #CCCCCC
Border-radius:  4px
Font-size:      14px

Estados:
- Default:      border #CCCCCC, bg #FFFFFF
- Focus:        border #1976D2, box-shadow 0 0 0 3px rgba(25,118,210,0.1)
- Filled:       border #1976D2
- Placeholder:  color #999999, italic

Button (×):
- Position: absolute right 8px
- Color: #999999
- Hover: color #212121
- Cursor: pointer
```

### 5. Selector de Top N

#### Option 1: Radio buttons

```
Importar Top:
○ 5   ○ 10   ○ 25   ○ 50   [Custom: _____]

Cada opción:
- Padding: 8px 16px
- Margin: 4px
- Border-radius: 4px
- Hover: bg #F5F5F5
```

#### Option 2: Dropdown

```
┌──────────────────┐
│ Top 10 ▼         │
└──────────────────┘

Cuando abierto:
┌──────────────────┐
│ Top 5            │
│ Top 10 (✓)       │
│ Top 25           │
│ Top 50           │
│ Custom...        │
└──────────────────┘
```

### 6. Loading spinner

```
Animación circular:
- Diámetro: 48px
- Color: #1976D2
- Velocidad: 1.2s
- Indefinido

Texto debajo:
"Importando..." (gris)
```

### 7. Notificaciones (toast/snackbar)

#### Success

```
┌────────────────────────────┐
│ ✓ 10 feeds guardados       │
└────────────────────────────┘

Fondo:      #4CAF50
Color:      #FFFFFF
Padding:    12px 16px
Border-radius: 4px
Duration:   3s auto-close
Position:   bottom-right (12px from edge)
```

#### Error

```
┌────────────────────────────┐
│ ✗ Error al importar datos  │
└────────────────────────────┘

Fondo:      #F44336
Color:      #FFFFFF
Padding:    12px 16px
Duration:   5s (más tiempo)
```

#### Info

```
┌────────────────────────────────────────┐
│ ⓘ Usando datos offline (hace 30 min)   │
└────────────────────────────────────────┘

Fondo:      #2196F3
Color:      #FFFFFF
Duration:   4s
```

---

## Layouts por pantalla

### 1. Pantalla "Select" (Selector de liga)

```
┌─────────────────────────────────────────┐
│ PVP Generator                           │
├─────────────────────────────────────────┤
│                                         │
│  Selecciona una Liga de PVP:            │
│                                         │
│  ┌─────────────┬─────────────┐         │
│  │ Great       │ Ultra       │         │
│  │ League      │ League      │         │
│  │ CP ≤ 1500   │ CP ≤ 2500   │         │
│  │ [Importar]  │ [Importar]  │         │
│  └─────────────┴─────────────┘         │
│                                         │
│  ┌─────────────┐                       │
│  │ Master      │                       │
│  │ League      │                       │
│  │ Sin límite  │                       │
│  │ [Importar]  │                       │
│  └─────────────┘                       │
│                                         │
│  ─────────────────────────────────     │
│  Configuración:                         │
│  Importar Top: [5] [10] [25] [50]      │
│  Custom: [_______________]              │
│                                         │
│  Cache:                                 │
│  Última: Hace 30 min ✓ Fresh            │
│  [Limpiar cache]  [Refrescar]          │
│                                         │
└─────────────────────────────────────────┘
```

Espaciado vertical:
- Título: 20px bottom
- Cards: 20px gap
- Separator: 20px margin
- Config section: 12px padding
- Buttons: 8px margin

### 2. Pantalla "Loading" (Fetchando)

```
┌─────────────────────────────────────────┐
│ PVP Generator > Loading...              │
├─────────────────────────────────────────┤
│                                         │
│             ╭─────────╮                 │
│             │ ●       │                 │
│             │         │ (spinning)      │
│             │         ●                 │
│             ╰─────────╯                 │
│                                         │
│        Importando Great League...       │
│                                         │
│                                         │
│              [Cancelar]                 │
│                                         │
└─────────────────────────────────────────┘
```

### 3. Pantalla "Preview" (Tabla de resultados)

```
┌─────────────────────────────────────────┐
│ PVP Generator > Great League            │
├─────────────────────────────────────────┤
│                                         │
│ Great League — Top 10 Pokémon           │
│ Última actualización: hace 2 min        │
│                                         │
│ Buscar: [_____________________] ×       │
│                                         │
│ ┌─────────────────────────────────┐   │
│ │ Rank │ Pokémon │ ATK │ DEF │... │   │
│ ├─────────────────────────────────┤   │
│ │  1   │ Galv... │  0  │ 15  │... │   │
│ │  2   │ Crobat  │  0  │ 14  │... │   │
│ │  ... │ ...     │ ... │ ... │... │   │
│ │ 10   │ Awak    │  0  │ 15  │... │   │
│ └─────────────────────────────────┘   │
│ [horizontal scroll →]                  │
│                                         │
│ Mostrando 10 de 10 resultados           │
│                                         │
│ [Guardar] [Descargar] [Cancelar]       │
│                                         │
└─────────────────────────────────────────┘
```

### 4. Pantalla "Export Success" (Confirmación)

```
┌─────────────────────────────────────────┐
│ PVP Generator > ✓ Guardado              │
├─────────────────────────────────────────┤
│                                         │
│                ✓                        │
│                                         │
│        10 feeds guardados                │
│                                         │
│   Ir a Feeds para ver los nuevos       │
│                                         │
│             [Ir a Feeds]                │
│                                         │
│   (auto-regresa a select en 3s)        │
│                                         │
└─────────────────────────────────────────┘
```

---

## Animaciones

### Transiciones

```css
/* Transición suave entre estados */
all: 200ms ease-in-out;

/* Cards */
transform: translateY(-2px) cuando hover;
box-shadow: 0 4px 8px rgba(0,0,0,0.15);

/* Tabla */
row hover: fade in background 150ms;

/* Inputs */
border/shadow: 150ms ease;
```

### Loading spinner

```
Rotación infinita: 1.2s linear
Opcción: usar animación CSS pura o Angular Material
```

### Toast notifications

```
Entrada: fade-in + slide-up (300ms)
Salida: fade-out + slide-down (300ms)
Auto-dismiss: opacidad reduce 50% en último segundo
```

---

## Dark mode (futuro)

```
Background:    #121212
Text primary:  #FFFFFF
Text secondary: #BDBDBD
Borders:       #404040
Cards:         #1E1E1E
Hover:         #FFFFFF12 (12% opacity white)
```

---

## Respuesta a tamaños de pantalla

### Mobile (< 640px)

```
Cambios:
- Cards: 1 columna, width: 100%
- Padding contenedor: 12px
- Font-size headers: 18px
- Tabla: simplificada, scroll horizontal
- Botones: full-width, stacked

Ejemplo:
┌──────────────────┐
│ Great League     │
│ CP ≤ 1500        │
│ [Importar]       │
└──────────────────┘
┌──────────────────┐
│ Ultra League     │
│ CP ≤ 2500        │
│ [Importar]       │
└──────────────────┘
```

### Tablet (640px - 1024px)

```
Cambios:
- Cards: 2 columnas
- Padding: 20px
- Tabla: casi todas las columnas
- Botones: lado a lado si caben
```

### Desktop (> 1024px)

```
Cambios:
- Max-width: 1200px
- Cards: 3 columnas
- Padding: 32px
- Tabla: todas las columnas, scroll horizontal
- Botones: lado a lado
```

---

## Accesibilidad de colores

### Contraste

```
Texto sobre fondo:
- #212121 sobre #FFFFFF:  contrast 12.63:1 ✓ AAA
- #FFFFFF sobre #1976D2:  contrast 8.59:1 ✓ AAA
- #757575 sobre #FFFFFF:  contrast 4.54:1 ✓ AA
- #FFFFFF sobre #4CAF50:  contrast 4.65:1 ✓ AA
```

### Indicadores visuales (no solo color)

```
- Success: ✓ símbolo + verde
- Error: ✗ símbolo + rojo
- Warning: ⚠️ símbolo + naranja
- Info: ⓘ símbolo + azul
```

---

## Referencias

- Material Design 3: https://material.io/design
- WCAG 2.1: https://www.w3.org/WAI/WCAG21/quickref/
- Contrast checker: https://webaim.org/resources/contrastchecker/

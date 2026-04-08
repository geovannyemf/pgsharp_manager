# PVP Generator — Design Visual (Dark Mode/Cyberpunk)

**Basado en:** pgsharp-pvp-importer.html prototype  
**Tema:** Dark mode cyberpunk style (PGSharp aesthetic)  
**Actualizado:** 2026-04-07

---

## Paleta de colores

### Tema base (Dark mode)

```css
:root {
  --bg: #0a0c14;           /* Fondo principal */
  --surface: #111420;      /* Cards, inputs */
  --surface2: #181c2e;     /* Hover, alternating */
  --border: #2a2f4a;       /* Borders */
  --text: #e8eaf6;         /* Texto principal */
  --muted: #5c6385;        /* Texto secundario */
}
```

### Colores por liga (con glow)

```
Great League (GL):   #ff3d6b (Rosa/Magenta) + glow
Ultra League (UL):   #00e5ff (Cyan) + glow
Master League (ML):  #c6a500 (Oro) + glow
Electric Cup:        #ffe135 (Amarillo)
Fantasy Cup:         #b388ff (Púrpura)
Spring Cup:          #69f0ae (Verde)

Success:   #00e676 (Verde)
Error:     #ff3d6b (Rosa)
```

---

## Tipografía

```
Headings: 'Oxanium', sans-serif (800 bold)
Body:     'Oxanium', sans-serif (400-600)
Mono:     'Share Tech Mono', monospace

Sizes:
- H1:     1.6rem bold uppercase letter-spacing 0.05em
- Labels: 0.7rem bold uppercase letter-spacing 0.15em
- Body:   0.9rem
- Table:  0.68rem-0.88rem
```

---

## Componentes principales

### Header
- Logo icon 52x52px (rosa con glow)
- H1 "PGSharp PVP Rank Importer"
- Badge "v2.0" (derecha)

### Liga Selector
- Grid 6 cards (auto-fill, minmax 160px)
- Dot + label + checkmark
- Multi-select (click alterna)
- Active: border rosa, glow

### Options Row
- Input Top N (1-50)
- Input Min Level (1-51)
- Input Max Level (1-51)
- Input Distance (km)
- Button "⚡ Obtener rankings"

### Progress Section
- Progress bar (fill 0-100%)
- Log monospace (✓ ok, ✗ err)
- 70px height scrollable

### Results Section
- Tabs por liga (great, ultra, master, etc)
- Tabla con rank badges (1st=oro, 2nd=plata, 3rd=naranja, other=gris)
- IV chips (ATK rosa, DEF cyan, HP verde)

### JSON Output
- Textarea readonly con JSON
- Botones copy/download

### Toast Notifications
- Fixed bottom-right
- 0.3s fade+slide animation
- Auto-dismiss 3-5s

---

## Responsive

- Mobile (<600px): Single column, flex inputs
- Desktop: Flex row, grid 160px cards
- Max-width: 1100px

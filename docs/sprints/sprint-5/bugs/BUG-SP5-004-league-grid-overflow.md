# BUG-SP5-004 -- League grid overflow mobile

**Sprint:** 5
**Status:** Open
**Severity:** Critical
**Reported:** 2026-08-27

---

## Description

En mobile (390px), el grid de seleccion de ligas del PVP Generator muestra 1 columna en lugar de 3,
y el contenido se desborda 203px a la derecha. El overflow se propaga hacia arriba causando
scroll horizontal en `.pvp-generator-container` (+187px) y en `.main` (+171px).

La tab "Busqueda manual" queda cortada fuera de la pantalla visible (BUG-SP5-006 derivado).
El header banner "PGSHARP PVP RANK IMPORTER" tambien se desborda (BUG-SP5-005 derivado).

## Reproduction

1. Abrir la app en mobile (390px) o DevTools emulacion mobile
2. Navegar a PVP Generator (tab "Generador de ligas")
3. Observar el selector de ligas -- aparece en 1 columna en lugar de 3x3
4. Verificar scroll horizontal activo en el contenedor

**Expected:** Grid 3x3 de league-chips, todos visibles sin scroll horizontal (como en `01-mobile-ui.html`)
**Actual:** 1 chip por fila, scrollWidth=529px en clientWidth=326px; overflow propaga a toda la pagina

---

## Root Cause

`league-selector.component.css` -- dentro de `@media (max-width: 768px)`:

```css
.league-chip {
  /* min-width: auto  <-- FALTA min-width: 0 */
}
```

En CSS Grid, `min-width: auto` resuelve a `min-content` como piso del track.
Con `grid-template-columns: repeat(3, 1fr)`, el navegador respeta el piso `min-content` de cada chip
antes de distribuir el espacio libre. El chip con texto mas largo ("All Pokemon") fuerza 210px,
haciendo que los 3 tracks sumen 519px en 326px disponibles.

Evidencia DevTools:
```
getComputedStyle(.league-grid).gridTemplateColumns = "159.73px 149.06px 210.49px"
.league-grid { scrollWidth: 529, clientWidth: 326, diff: 203 }
```

---

## Fix

| File | Change |
|------|--------|
| `src/app/pages/pvp-generator/league-selector.component.css` | Agregar `min-width: 0` a `.league-chip` dentro del `@media (max-width: 768px)` block |

```css
@media (max-width: 768px) {
  /* ... reglas existentes ... */
  .league-chip {
    min-width: 0;   /* <-- agregar esta linea */
    /* resto de reglas existentes */
  }
}
```

---

## Closure Criteria

- [x] `.league-grid` muestra 3 columnas en viewport 390px (105.33px x3 confirmado)
- [x] `scrollWidth` del `.league-grid` <= `clientWidth` (326px = 326px, cero overflow)
- [x] `.main` scroll horizontal = 0px
- [x] Tab "Busqueda manual" visible sin scroll horizontal
- [x] Header banner no se desborda a la derecha

---

## Bugs derivados (se resuelven al cerrar este)

- **BUG-SP5-005** -- Header PVP desborda a la derecha
- **BUG-SP5-006** -- Tab "Busqueda manual" cortada

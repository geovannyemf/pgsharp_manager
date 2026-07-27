# BUG-PVP-010: Color verde se pierde al expandir evo chain agrupada

**Fecha:** 2026-07-27
**Estado:** ✅ Resuelto
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Descripcion

Al expandir la columna EVO CHAIN en la tabla de feeds pendientes, los feeds agrupados
(los que muestran "x2 pokemon" en verde) perdian el color verde y mostraban el texto
en gris (color muted heredado del contenedor).

## Causa

`.evo-line` no tenia color declarado, heredaba `var(--muted)` del padre `.manual-evo-chain`.
Solo `.iv-group-badge` tenia `color: var(--accent)`.

## Fix

```css
.evo-line { color: var(--accent); font-weight: 600; }
```

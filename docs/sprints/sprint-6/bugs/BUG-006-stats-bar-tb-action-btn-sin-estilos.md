# BUG-006 -- stats-bar: botones Import/Export sin estilos (.tb-action-btn fuera de scope)

**Sprint:** 6
**Status:** Closed
**Severity:** Medium
**Reported:** 2026-12-03

---

## Description

Los botones Import/Export en `app-stats-bar` aparecen sin estilos (texto plano, sin borde ni padding) porque `.tb-action-btn` e `.inv-toolbar-right` solo existen en `shared.css` scoped al `pvp-generator.component`. El componente standalone `stats-bar` tiene su propio CSS y no incluye `shared.css`.

## Reproduction

1. Cargar datos en pvp-generator (resultsByLeague > 0)
2. Observar botones Import/Export en la stats bar
3. Resultado: botones sin borde, sin padding, texto plano sin monospace

**Expected result:** Botones con estilo `.tb-action-btn` del mockup 10 (border, padding 5px 12px, font mono 9px uppercase).

---

## Root Cause

Mismo patron que BUG-005: Angular `ViewEncapsulation.Emulated` scopea `shared.css` al componente que lo declara (`pvp-generator.component`). `StatsBarComponent` es standalone con su propio CSS -- las clases `.tb-action-btn` e `.inv-toolbar-right` usadas en su HTML no tienen definicion en `stats-bar.component.css`.

---

## Fix

| File | Change |
|------|--------|
| `src/app/shared/stats-bar/stats-bar.component.css` | Agregar `.inv-toolbar-right`, `.tb-action-btn` y variantes hover/svg |
| `src/app/shared/stats-bar/stats-bar.component.css` | `.tb-stat-sep`: `--border` → `--border2` (alineado con mockup) |

---

## Closure Criteria

- [x] Botones Import/Export visibles con estilo correcto en stats-bar
- [x] `.tb-stat-sep` usa `--border2` igual que el mockup

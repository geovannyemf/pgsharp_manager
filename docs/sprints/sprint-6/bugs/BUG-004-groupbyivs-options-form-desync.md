# BUG-004 -- Toggle "Agrupar IVs" del panel no actualiza la tabla en tiempo real

**Sprint:** 6
**Status:** Fixed
**Severity:** Medium
**Reported:** 2026-12-02

---

## Description

En "Generador de ligas", el toggle "Agrupar IVs" del panel de opciones (`options-form`) no actualizaba la tabla de resultados al cambiarlo. Los grupos permanecian agrupados (o separados) hasta que el usuario pulsaba "Obtener Rankings" nuevamente.

El toggle de la toolbar de resultados (chip "IVs") SI funcionaba correctamente.

## Reproduction

1. Ir a PVP Generator > Generador de ligas
2. Seleccionar Battle Frontier (o cualquier liga con topN >= 10)
3. Pulsar "Obtener Rankings" con "Agrupar IVs" ON
4. Observar tabla con feeds agrupados (ej. "x2 CO 7")
5. Desactivar el toggle "Agrupar IVs" del panel de opciones
6. **Actual:** tabla no cambia, grupos permanecen

**Expected result:** la tabla se actualiza inmediatamente mostrando feeds individuales

---

## Root Cause

`options-form.component` tenia su propia copia local de `groupByIvs: boolean`. Al cambiar el toggle, solo mutaba esa copia local -- nunca emitia al padre. El padre (`pvp-generator`) solo recibia el valor al hacer fetch via el output `(fetch)`.

Esto creaba dos fuentes de verdad desconectadas:
- `options-form.groupByIvs` (local, cambia al tocar el toggle)
- `pvp-generator.groupByIvs` signal (padre, solo se actualiza al hacer fetch)

La tabla recibe el signal del padre -- por eso nunca reaccionaba al toggle del panel.

Adicionalmente, en intentos previos de fix se identifico que `results-table` usaba `@Input() groupByIvs: boolean` (propiedad plana) en lugar de `input<boolean>()` (signal input), lo que impedia que el `computed()` de `tableRows` rastreara cambios. Ese fix tambien se aplico.

---

## Fix

| Archivo | Cambio |
|---------|--------|
| `options-form.component.ts` | Agregar `@Output() groupByIvsChange = new EventEmitter<boolean>()` |
| `options-form.component.html` | Emitir `groupByIvsChange` al cambiar el toggle: `(toggle)="groupByIvs = !groupByIvs; groupByIvsChange.emit(groupByIvs)"` |
| `pvp-generator.component.html` | Pasar `[groupByIvs]="groupByIvs()"` a `app-options-form` y escuchar `(groupByIvsChange)="groupByIvs.set($event)"` |
| `results-table.component.ts` | `@Input() groupByIvs: boolean` → `readonly groupByIvs = input<boolean>(true)` + leer con `()` en computed |

---

## Closure Criteria

- [x] Toggle del panel actualiza la tabla inmediatamente sin necesidad de hacer nuevo fetch
- [x] Toggle de toolbar (chip "IVs") sigue funcionando
- [x] Build sin errores
- [x] Verificado en browser con Battle Frontier: 8 filas agrupadas → 10 individuales al desactivar

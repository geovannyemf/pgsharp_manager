# app-group-ivs-toggle -- Spec

**Fecha:** 2026-12-01
**Status:** Draft
**Mockup:** `docs/mockups/15-group-ivs-toggle-v01-approved.html`
**Related:** [ENH-002](../sprints/sprint-3/enhancements/ENH-002-agrupar-ivs-nivel-chips.md), [US-056](../sprints/sprint-6/us/US-056-expand-iv-group-detail.md), [BUG-SP5-003](../sprints/sprint-5/bugs/BUG-SP5-003-feeds-ivs-agrupar-on.md), [US-077](../sprints/sprint-6/us/US-077-extraer-app-group-ivs-toggle.md)

---

## Contexto

El toggle "Agrupar IVs" esta duplicado como HTML identico en 3 lugares:
- `manual-search.component.ts` ~L831 (con persistencia en localStorage)
- `options-form.component.html` L30-47 (rama mobile) y L83-96 (rama desktop) -- mismo bloque en layouts responsivos `@if (isMobile())`

Cualquier cambio visual o de comportamiento requiere editar 3 archivos. El estado no esta
sincronizado entre contextos.

---

## Decision de diseno

Un solo componente stateless. El padre es dueno del estado y decide si persiste.
El componente solo emite `toggle` cuando el usuario hace click.

No se usa una variante card/chip porque el chip "IVs" en la toolbar del generador
es un control visual distinto que maneja un concepto relacionado pero independiente.

---

## Anatomia

```
[ card clickeable ]
+------------------------------------------+
|  Agrupar IVs    [On]       [ toggle ]    |
|  Pokemon con los mismos IVs se combinan  |  <- visible siempre
+------------------------------------------+
```

Estados visuales:
- **OFF** -- card borde `--border`, badge gris, toggle izquierda
- **ON**  -- card borde `--accent`, badge coloreado, toggle derecha

---

## API formal

| Propiedad | Tipo | Default | Descripcion |
|-----------|------|---------|-------------|
| `value`  | `input<boolean>` | requerido | Estado actual |
| `toggle` | `output<void>`   | --        | Notifica cambio; el padre decide que hacer |

---

## Como usarlo

```html
<app-group-ivs-toggle
  [value]="groupByIvs()"
  (toggle)="toggleGroupByIvs()"
/>
```

---

## Deuda que resuelve

| Duplicado eliminado | Archivos origen |
|---|---|
| HTML card `group-ivs-card` (17 lineas x3) | `manual-search.component.ts` L831-848, `options-form.component.html` L30-47, L83-96 |
| `groupByIvs: boolean = true` | `options-form.component.ts` L32 |

---

## Fix adicional incluido

En `results-table.component.ts`: resetear `expandedIvGroups` a `new Set()` cuando
recibe `groupByIvs = false`. Hoy los grupos quedan "recordados" aunque el toggle se desactive.

---

## Accesibilidad

- Elemento raiz con `role="switch"` y `[attr.aria-checked]="value"`
- La descripcion es visible siempre, no solo cuando ON

---

## Criterios de aceptacion

- [ ] AC-01: Componente standalone en `src/app/shared/group-ivs-toggle/group-ivs-toggle.component.ts`
- [ ] AC-02: Selector `app-group-ivs-toggle`, inputs `value`, output `toggle`
- [ ] AC-03: `manual-search` migrado -- eliminar HTML duplicado, conservar signal
- [ ] AC-04: `options-form` migrado -- eliminar `groupByIvs: boolean` local y los 2 bloques HTML
- [ ] AC-05: `pvp-generator` actualizado -- `[value]="groupByIvs()"`
- [ ] AC-06: `results-table` -- reset `expandedIvGroups` al desactivar
- [ ] AC-07: Comportamiento identico al actual en ambos consumidores
- [ ] AC-08: `role="switch"` y `aria-checked` en el elemento raiz

---

## Archivos relevantes

- `src/app/pages/pvp-generator/manual-search.component.ts` L831-848, L1960-1975
- `src/app/pages/pvp-generator/options-form.component.ts` L32, L64
- `src/app/pages/pvp-generator/options-form.component.html` L30-47, L83-96
- `src/app/pages/pvp-generator/pvp-generator.component.ts` L71, L225-228
- `src/app/pages/pvp-generator/pvp-generator.component.html` L117
- `src/app/pages/pvp-generator/results-table.component.ts` L366-376

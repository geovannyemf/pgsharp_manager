# BUG-FS-003 -- Spots importados suben al tope al ordenar por Pais/Stops/Gyms/Spawn

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-22
**Severidad:** Media -- comportamiento incorrecto de sort visible con .dat cargado

---

## Sintoma

Al ordenar la lista de Farm Spots por Pais, Stops, Gyms o Spawn en cualquier
direccion, los spots `source: 'imported'` (del .dat, sin metadata) aparecian
al tope de la lista en lugar de al final.

---

## Causa raiz

**Problema 1 — comparador afectado por dir:**

La guarda que mandaba imported al final usaba `return 1` / `return -1` hardcodeado,
pero el `Array.sort` externo multiplicaba todos los resultados por `dir` (-1 en desc).
Eso invertia la guarda convirtiendo `+1` en `-1`, enviando los imported al tope
cuando el sort estaba en modo descendente.

```ts
// bug: dir invierte la guarda
if (ai && !bi) return 1; if (!ai && bi) return -1;
```

**Problema 2 — tres tablas separadas (causa estructural):**

El template tenia 3 bloques `<table>` independientes renderizados en orden fijo:
imported primero, curated segundo, custom tercero. El sort ordenaba `filtered()`
correctamente pero cada bloque solo iteraba su subset (`imported()`, `curated()`,
`custom()`). El orden global nunca se reflejaba visualmente.

---

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `src/app/pages/farm-spots/farm-spots.component.ts` | Fix comparador + helpers `isFirstOfSource`, `sectionLabel`, `sectionClass` |
| `src/app/pages/farm-spots/farm-spots.component.html` | 3 tablas → 1 tabla unificada con separadores visuales por seccion |
| `src/app/pages/farm-spots/farm-spots.component.css` | Estilos `.section-row` para la fila separadora dentro de la tabla |

---

## Fix aplicado

**Fix 1 — comparador independiente de dir:**

```ts
// antes
if (ai && !bi) return 1; if (!ai && bi) return -1;

// despues
if (ai !== bi) return ai ? 1 : -1;  // no se multiplica por dir
```

**Fix 2 — tabla unificada:**

Las 3 tablas separadas se reemplazaron por una sola que itera `filtered()`.
Un `@if (isFirstOfSource(idx))` dentro del `@for` inserta una fila separadora
con el label de seccion cuando cambia el `source` de una fila a la siguiente.
Asi el sort controla el orden global y los labels son puramente visuales.

```html
@for (row of filtered(); track row.i; let idx = $index) {
  @if (isFirstOfSource(idx)) {
    <tr class="section-row">
      <td colspan="5"><div [class]="sectionClass(row.sp.source)">{{ sectionLabel(row.sp.source) }}</div></td>
    </tr>
  }
  <!-- fila de datos -->
}
```

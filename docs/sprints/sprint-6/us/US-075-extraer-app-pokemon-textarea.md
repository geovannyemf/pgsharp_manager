# US-075 -- Extraer app-pokemon-textarea como componente compartido

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** --

---

## User Story

> Como desarrollador, quiero un componente `app-pokemon-textarea` reutilizable,
> para que la logica de autocomplete de pokemon no este duplicada en pvp-inventory
> y manual-search.

---

## Problem

La logica completa de autocomplete (textarea + busqueda + dropdown + keyboard nav +
reemplazo de token) esta copiada en `pvp-inventory` y `manual-search`.
Los dos consumidores difieren solo en el separador de tokens: `split(',')` vs
`split(/([,;\n])/)`. El superset `split(/([,;\n])/)` cubre ambos casos.

---

## Acceptance Criteria

- [x] AC-01: Componente standalone en `src/app/shared/pokemon-textarea/pokemon-textarea.component.ts`
- [x] AC-02: Selector `app-pokemon-textarea` con inputs `placeholder`, `value` y outputs `valueChange`, `suggestionSelected`
- [x] AC-03: Separador `split(/([,;\n])/)` unificado para ambos consumidores
- [x] AC-04: Keyboard nav (ArrowUp/Down, Enter, Tab, Escape) funcional
- [x] AC-05: Cursor al final del texto tras seleccion (`setSelectionRange`)
- [x] AC-06: `pvp-inventory` migrado
- [x] AC-07: `manual-search` migrado
- [x] AC-08: Logica duplicada (`onTextareaInput`, `onTextareaBlur`, `onTextareaFocus`, `onKeydown`) eliminada de ambos consumidores origen
- [x] AC-09: `getName(dex)` es funcion local en cada consumidor -- no requiere servicio compartido

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/pokemon-textarea/pokemon-textarea.component.ts` | Crear |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Migrar autocomplete L148-200 |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Migrar autocomplete L1825-1838, L1879-1885 |

---

## Notes

- Story points 3 por el riesgo de `getName(dex)` -- pendiente confirmar si es funcion local o debe exponerse via servicio
- El reemplazo del token lo hace el padre en su handler `onSuggestionSelected(dex)`; el componente solo emite el dex (patron controlled component)
- Spec: `docs/specs/SPEC-2026-11-26-app-pokemon-textarea.md`

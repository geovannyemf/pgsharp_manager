# US-071 -- Servicio popup inventario

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** --

---

## User Story

> As a developer, I want inventory popup logic in a single injectable service, so that both components share the same behavior without code duplication.

---

## Problem

Los metodos `openInvPopup`, `closeInvPopup` y el signal `invEntry` son codigo 100% identico en 2 componentes:
- `manual-search.component.ts` lineas 2435-2457
- `results-table.component.ts` lineas 312-334

Cualquier cambio al popup de inventario debe hacerse dos veces.

---

## Acceptance Criteria

- [ ] `openInvPopup`, `closeInvPopup` e `invEntry` existen en un unico servicio inyectable
- [ ] `manual-search.component.ts` y `results-table.component.ts` delegan al servicio, sin codigo duplicado
- [ ] El popup de inventario funciona identico en ambos componentes
- [ ] No hay metodos ni signals residuales duplicados en los archivos origen
- [ ] No se introducen dependencias circulares

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/services/pvp-generator/pvp-inv-popup.service.ts` (nuevo) | Crear servicio con `invEntry`, `openInvPopup`, `closeInvPopup` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Inyectar servicio, eliminar implementacion local |
| `src/app/pages/pvp-generator/results-table.component.ts` | Inyectar servicio, eliminar implementacion local |

---

## Notes

Verificar que el servicio se provee en el scope correcto (`providedIn: 'root'` o en el modulo pvp-generator). El popup comparte estado entre los dos componentes -- si ese estado debe ser independiente por componente, usar `providedIn: 'any'` o instancia por componente.

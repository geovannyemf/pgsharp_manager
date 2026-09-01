# US-049 -- PVP Inventory Generator Integration

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-046 (servicio inventario), US-048

---

## User Story

> As a user, I want to see which pokemon from my search results and generated feeds are already in my PVP inventory, so that I can avoid adding duplicates and manage my roster efficiently.

---

## Problem

Sin integracion, el usuario no sabe si un pokemon que aparece en resultados del generator ya esta en su inventario, generando feeds redundantes o confusion al agregar a feeds.

---

## Acceptance Criteria

- [ ] B-2: En busqueda manual, cada pokemon que ya esta en inventario muestra un tag inline "GL · UL" (segun ligas registradas) con estilo `.owned-tag` (accent2 azul)
- [ ] B-3: En la lista de feeds generados, cada feed cuyo pokemon esta en inventario para esa liga muestra badge "INV" (accent2, reactivo via Signal)
- [x] B-4: Al intentar agregar a feeds pokemon que ya estan en inventario, aparece modal "Ya los tienes" con dos secciones: "En tu inventario" (borde izquierdo `--warn`) y "Sin duplicado" (borde izquierdo `--accent`)
- [x] Modal es **solo lectura del inventario** -- la accion solo afecta que feeds se agregan, no modifica el inventario
- [x] Modal ofrece "Omitir duplicados" (solo agrega nuevos) y "Agregar todos" (agrega todo; boton en `--warn`)
- [ ] El badge INV se actualiza automaticamente al agregar/quitar del inventario sin refresh
- [ ] El tag owned en busqueda manual refleja el estado actual del inventario en tiempo real

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.html` | Agregar `.owned-tag` inline por pokemon |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Computed: ligas owned por dex desde `PvpInventoryService` |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Detectar duplicados en `onAddToFeeds()` antes de agregar |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Modal "Ya los tienes" con listas duplicados/nuevos |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Metodo `isOwned(dex, liga): boolean` |
| `src/app/pages/pvp-generator/shared.css` | `.owned-tag`, badge `INV` en feed-item |

---

## Notes

- Badge INV en color `--accent2` (azul) -- diferente del `--accent` primario (cyan/rojo) para no confundir con acciones
- El modal de duplicados usa `--warn` (naranja) en el boton "Agregar todos" (accion de riesgo moderado)
- `PvpInventoryService` debe ser singleton (providedIn: 'root') para que el Signal sea compartido entre componentes
- Referencia visual: mockup 03-inventory-mockup.html, seccion B-2, B-3, B-4

# US-050 -- Eliminar rutas muertas

**Sprint:** 6
**Story Points:** 1
**Priority:** Medium
**Status:** Done
**Dependencies:** --

---

## User Story

> Como usuario, quiero que la app no tenga paginas huerfanas inaccesibles, para que el codigo este limpio y sin rutas que no sirven.

---

## Problem

Las rutas `/raw`, `/validate`, e `/import` existen en el router pero no tienen boton en el bottom-nav -- son inaccesibles para el usuario normal. La funcionalidad util de cada una ya fue migrada a sus respectivas tabs o ya no es necesaria.

---

## Acceptance Criteria

- [x] Las rutas `/raw`, `/validate`, `/import` no existen en `app.routes.ts`
- [x] Los archivos `raw.component.ts`, `validate.component.ts`, `import.component.ts` son eliminados
- [x] `app.routes.ts` no tiene imports rotos
- [x] Navegar a `/raw`, `/validate`, `/import` redirige a `/favs` (o a ruta wildcard si existe)
- [x] Build Angular sin errores

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/app.routes.ts` | Eliminar imports y rutas de raw, validate, import |
| `src/app/pages/raw.component.ts` | Eliminar archivo |
| `src/app/pages/validate.component.ts` | Eliminar archivo |
| `src/app/pages/import.component.ts` | Eliminar archivo |

---

## Notes

- `ValidateComponent.exportAndValidate()` se descarta -- no hay que rescatarla.
- Favs, feeds, raids y quests ya tienen "Pegar JSON" integrado en su UI.
- Farm-spots ya tiene la logica de importar -- verificar que el boton este visible en la UI.

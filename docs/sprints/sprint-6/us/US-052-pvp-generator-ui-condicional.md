# US-052 -- PVP Generator UI condicional

**Sprint:** 6
**Story Points:** 1
**Priority:** Low
**Status:** Done
**Dependencies:** US-051

---

## User Story

> Como usuario, quiero que el PVP Generator solo muestre las acciones de resultado cuando hay datos, para no ver botones inutiles antes de generar rankings.

---

## Problem

El toolbar de acciones JSON (Agregar a Feeds, kebab con Copiar/Descargar/Importar) y el selector de "Formato de nombre" aparecian siempre visibles, aunque no hubiera ningun resultado generado. Esto genera confusion: el usuario ve botones que no tienen efecto util.

---

## Acceptance Criteria

- [x] "Formato de nombre" solo visible cuando `currentJsonData().length > 0`
- [x] Toolbar con "+ Agregar a Feeds" y kebab solo visible cuando `currentJsonData().length > 0`
- [x] Cuando no hay datos, se muestra un boton discreto "Importar JSON" como unica accion disponible

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Envolver format-panel y app-json-output en `@if (currentJsonData().length > 0)` |

---

## Notes

- El boton "Importar JSON" solitario (sin datos) usa SVG inline para compatibilidad con Android WebView.
- Cuando hay datos, el boton importar vive dentro del kebab dropdown del JsonOutputComponent.

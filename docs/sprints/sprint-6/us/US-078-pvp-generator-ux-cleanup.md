# US-078 -- PVP Generator: limpieza UX (Top N, Agrupar, Formato nombre)

**Sprint:** 6
**Story Points:** 1
**Priority:** High
**Status:** Done
**Dependencies:** US-074

---

## User Story

> Como usuario del generador de ligas, quiero una interfaz mas limpia sin controles redundantes o innecesarios, para que el flujo de uso sea mas directo.

---

## Acceptance Criteria

- [x] AC-01: Eliminar el input "Top N Pokemon" del generador de ligas. Hardcodear `topN = 10` internamente.
- [x] AC-02: El grupo "Agrupar" en pvp-generator usa los mismos 4 chips que manual-search: Liga | Dist. | Pokemon | Nivel. Eliminar chip "IVs" actual.
- [x] AC-03: Eliminar el bloque "Formato de nombre" (radio buttons Corto/Con rank/Con km/Completo) que aparece debajo de la tabla de resultados. El formato se controla desde el chip "Nombrar" en el toolbar.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Quitar input top-n, corregir chips Agrupar, quitar bloque formato nombre |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Quitar signal/variable topN si es configurable, hardcodear 10 |

---

## Notes

- Import/Export buttons (imagen evidencia): pertenecen a US-058 (Done). No tocar.
- El chip "Nombrar" ya existe en el toolbar (AC de US-059). Los radio buttons debajo son duplicados.
- US-059 AC-03: "Agrupar: multi-toggle Liga, Dist., Pokemon, Nivel" -- pvp-generator nunca implemento esto correctamente, solo tenia "IVs".

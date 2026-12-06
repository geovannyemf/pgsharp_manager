# PBI-001 -- Team Builder: soporte de pokemon shadow

**Date:** 2026-12-04
**Source:** Investigacion SPIKE-001, decision de alcance en US-079
**Hypothesis:** Si el team builder reconoce shadows, usuarios con inventario shadow-heavy obtendran recomendaciones correctas en lugar de ser excluidos silenciosamente.
**Tentative type:** US
**Related:** US-079, SPIKE-001
**Status:** Captured

---

## Observed problem

Los pokemon shadow tienen stats distintos en PVP (+20% ATK, -20% DEF, IV floor 10/10/10). PVPoke los maneja como entradas separadas (`feraligatr_shadow`). El inventario actual no tiene campo `isShadow`, por lo que el team builder no puede distinguirlos y los excluye del pool con un warning generico.

Usuarios con buenos shadows (Feraligatr shadow, Swampert shadow, etc.) reciben recomendaciones incompletas o ningun resultado.

---

## Promotion criteria

- El inventario PVP tiene campo `isShadow: boolean` (requiere migracion de datos o re-enrich al cargar)
- El matching al buscar en rankings usa sufijo `_shadow` cuando el flag esta activo
- Los stats mostrados en inventario reflejan el multiplicador shadow (atk * 1.2, def * 0.8)
- Criterio de descartar: si el porcentaje de usuarios con shadows relevantes en inventario es bajo, puede no justificar el esfuerzo

---

## Notes

- PVPoke tiene entradas separadas para shadows con sus propios `counters[]`, `matchups[]` y `moveset[]`.
- El IV floor 10/10/10 de shadows afecta el stat product -- el `defaultIVs` del gamemaster no aplica para shadows.
- Referencia: SPIKE-001 seccion "Shadow vs Normal".

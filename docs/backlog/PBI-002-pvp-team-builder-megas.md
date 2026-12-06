# PBI-002 -- Team Builder: soporte de Mega Evolution y formas especiales

**Date:** 2026-12-04
**Source:** Investigacion SPIKE-001, decision de alcance en US-079
**Hypothesis:** Si el team builder soporta Megas, usuarios con Mega-eligible pokemon en inventario pueden armar equipos para Mega League sin herramientas externas.
**Tentative type:** US
**Related:** US-079, SPIKE-001
**Status:** Captured

---

## Observed problem

Mega Evolutions y formas especiales (Origin, Crowned Sword, Primal, etc.) tienen `speciesId` distintos en PVPoke y estan rankeados en ligas separadas (`rankings/mega/`). El team builder actual opera sobre GL/UL/ML solamente. Un `dialga_origin` en inventario no tiene datos en ML regular -- solo en Mega League -- y queda excluido del pool.

---

## Promotion criteria

- Se define si Mega League es una liga que los usuarios de esta app usan activamente
- La UI de seleccion de liga se extiende para incluir "Mega League" como opcion
- El matching de speciesId maneja los sufijos de forma especial (`_mega`, `_origin`, `_crowned_sword`, etc.)
- Criterio de descartar: si Mega League tiene baja adoption entre los usuarios de la app

---

## Notes

- PVPoke tiene `rankings/mega/rankings-10000.json` con rankings de Mega League.
- Las formas especiales (Therian, Origin, etc.) son entradas completamente separadas en gamemaster.json con su propio `speciesId`.
- La UI necesita comunicar claramente que "Mega League" es diferente a las ligas GBL normales.
- Referencia: SPIKE-001 seccion "Megas y formas".

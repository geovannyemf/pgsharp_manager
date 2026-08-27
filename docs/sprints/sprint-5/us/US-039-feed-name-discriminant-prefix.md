# US-039 -- Feed name: prefijo minimo discriminante

**Sprint:** 5
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-038 (feed name format selector)

---

## User Story

> Como usuario del PVP Generator, quiero que el prefijo corto del nombre de feed diferencie visualmente pokemon de la misma cadena evolutiva, para poder identificar a que especie pertenece cada feed sin tener que abrirlo.

---

## Problem

El algoritmo actual toma los primeros N caracteres del nombre del pokemon como prefijo (ej: "lick" para Lickitung y Lickilicky). Cuando dos pokemon de la misma cadena evolutiva comparten ese prefijo, los feeds quedan con nombres ambiguos: `lick GL #01` vs `lick GL #02` no comunica cual es cual.

Casos conocidos:
- Lickitung / Lickilicky → `lick` / `lick`
- Metang / Metagross → `meta` / `meta`

---

## Acceptance Criteria

- [x] El prefijo se extiende hasta el primer caracter que diferencie los nombres dentro del mismo grupo de cadena evolutiva, mas dos caracteres extra de legibilidad (codigo gana: diff+2).
- [x] Si un pokemon no tiene colision en su grupo, su prefijo no cambia (4 chars por defecto).
- [x] Ejemplos reales (codigo gana):
  - Lickitung → `lickitu`, Lickilicky → `lickili`
  - Metang → `metang`, Metagross → `metagr`
  - Beldum (solo) → `beld`
- [x] El cambio aplica al calculo del `baseName` en el exportador, no al display del nombre del pokemon.
- [x] Los formatos existentes (Corto, Con rank, Con km, Completo) siguen funcionando con el nuevo prefijo.

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/services/pvp-generator/pvp-exporter.service.ts` | Implementar algoritmo de prefijo minimo discriminante en la funcion que genera `baseName` |

---

## Notes

Algoritmo propuesto: dado un conjunto de nombres del mismo grupo evo, para cada nombre calcular el indice donde difiere del resto; el prefijo es `nombre.slice(0, diffIndex + 2)` (indice de diferencia + 1 extra). Si no hay colision, usar `nombre.slice(0, 4)` como fallback.

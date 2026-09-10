# US-064 -- Pokemon Picker Shared Component

**Sprint:** 6
**Story Points:** 1
**Priority:** Low
**Status:** Done
**Dependencies:** --

---

## User Story

> Como usuario, quiero poder buscar y seleccionar uno o varios Pokemon por nombre desde cualquier pantalla que lo necesite, para no tener que escribir el nombre exacto ni el dex ID de memoria.

---

## Problem

Varias pantallas necesitan un picker de Pokemon con busqueda incremental y seleccion multiple. Sin componente compartido cada pantalla lo implementaria diferente.

---

## Acceptance Criteria

- [x] Input de busqueda por nombre filtra resultados mientras el usuario escribe
- [x] Los resultados muestran dex ID + nombre
- [x] Seleccion multiple -- cada item seleccionado aparece como chip con boton de eliminar
- [x] Dropdown cierra al perder el foco (blur con delay para permitir click)
- [x] Estado de seleccion accesible desde el padre via `selected()` signal

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/pokemon-picker.component.ts` | Crear componente con busqueda + multi-seleccion + chips |

---

## Notes

- Actualmente usado en `feeds.component.ts` como `<app-pokemon-picker #pokemonPicker>`
- `searchPokemon()` viene de `src/app/data/pokemon.data.ts`

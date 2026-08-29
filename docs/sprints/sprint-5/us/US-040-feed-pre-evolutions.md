# US-040 -- Feed acumula pre-evoluciones salvajes

**Sprint:** 5
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-019, US-037

---

## User Story

> Como usuario del PVP Generator, quiero que al agregar un feed de un Pokemon, el feed incluya automaticamente todas sus pre-evoluciones que aparecen en estado salvaje, para capturar tambien los estados previos que son mas comunes en el juego.

---

## Problem

En Pokemon GO los Pokemon salvajes son casi siempre la primera o segunda evolucion de una cadena. Si el usuario importa Metagross, el feed deberia incluir Beldum y Metang tambien, porque son los que realmente aparecen en el mapa. Hoy el feed solo incluye el Pokemon exacto ingresado.

Los "baby Pokemon" (Pichu, Cleffa, Magby, etc.) se excluyen porque solo salen de huevos y nunca aparecen salvajes.

---

## Acceptance Criteria

- [x] Al crear un feed para un Pokemon, `pokemons[]` incluye el Pokemon seleccionado + todas sus pre-evoluciones no-baby
- [x] Un baby Pokemon (solo obtenible por huevo) nunca se agrega automaticamente (filtrado via tag 'baby' en pvp-level.service.ts:253)
- [x] Metagross -> pokemons: [Beldum, Metang, Metagross]
- [x] Metang -> pokemons: [Beldum, Metang]
- [x] Beldum -> pokemons: [Beldum]
- [x] Aplica tanto en busqueda individual como en importar lista (con o sin toggle "incluir cadena")
- [x] El toggle "incluir cadena" (US-037) sigue controlando si se crean feeds separados por miembro; esta US controla el contenido de `pokemons[]` dentro de cada feed

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | En `addToFeeds()` / construccion de `pokemons[]`, acumular pre-evos no-baby antes de llamar `state.addFeed()` |
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | Alternativamente, filtrar en `searchPokemonForFeeds()` al construir el array de dexes |

---

## Notes

- La lista de babies debe venir de una constante existente o de una propiedad en los datos de Pokemon (verificar si ya existe un flag `isBaby` o similar en el proyecto).
- Si no existe flag, definir lista hardcodeada de dex numbers de babies conocidos en Pokemon GO.
- No afecta la logica de IVs ni de ligas -- solo el array `pokemons[]` del feed.

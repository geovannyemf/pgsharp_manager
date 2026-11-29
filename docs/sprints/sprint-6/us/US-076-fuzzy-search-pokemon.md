# US-076 -- Fuzzy search en searchPokemon para detectar typos

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-075

---

## User Story

> Como usuario, quiero que al escribir un nombre con un typo (ej. "Charnander"),
> la app me sugiera el nombre correcto ("Charmander"),
> para no quedarme sin feedback cuando me equivoco al escribir.

---

## Problem

`searchPokemon()` usa `String.includes()` -- solo encuentra coincidencias por substring exacto.
Un typo de 1-2 caracteres (Charnander, Bulbazaur, Venuzaur) retorna `[]` y el item
cae en `notfound` sin ofrecer "quisiste decir?".

---

## Acceptance Criteria

- [ ] AC-01: `fuzzySearchPokemon("Charnander")` retorna `[dex_charmander]`
- [ ] AC-02: `fuzzySearchPokemon("Bulbazaur")` retorna `[dex_bulbasaur]`
- [ ] AC-03: `fuzzySearchPokemon("zzzzz")` retorna `[]`
- [ ] AC-04: `searchPokemon` (autocomplete) no cambia -- sigue usando `includes()` unicamente
- [ ] AC-05: Sin dependencias npm nuevas
- [ ] AC-06: `parseImportText` muestra "quisiste decir?" para typos de 1-3 chars

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/data/pokemon.data.ts` | Agregar `levenshtein()` y `fuzzySearchPokemon()` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Usar `fuzzySearchPokemon` en `parseImportText` (L1800) |

---

## Notes

- Spec: `docs/specs/SPEC-2026-11-28-fuzzy-search-pokemon.md`
- Umbral: distancia <= 2 para nombres cortos, <= 3 para largos
- El autocomplete del textarea tambien se beneficia automaticamente

# fuzzy-search-pokemon -- Spec

**Fecha:** 2026-11-28
**Status:** Draft
**Related:** [US-076], [SPEC-2026-11-26-app-pokemon-textarea.md]

---

## Contexto

`searchPokemon(query)` en `src/app/data/pokemon.data.ts` usa `String.includes()` -- busca
si el nombre del pokemon contiene el query como substring. No detecta errores tipograficos.

Consecuencia: "Charnander" no encuentra "Charmander" porque ninguna cadena lo contiene.
El flujo `parseImportText` en `manual-search` genera `status: 'suggest'` solo cuando
`searchPokemon` retorna resultados -- con typos reales retorna `[]` y el item cae en `notfound`
silenciosamente, sin ofrecer la correccion "quisiste decir?".

---

## Decision de diseno

Agregar funcion separada `fuzzySearchPokemon(query)` en `pokemon.data.ts` usando distancia
de edicion Levenshtein. `searchPokemon` no cambia -- sigue siendo `includes()` puro para el
autocomplete del textarea. `fuzzySearchPokemon` se usa exclusivamente en `parseImportText`
(post-analisis), donde el token es un nombre completo potencialmente mal escrito.

Sin dependencias externas -- Levenshtein es O(m*n) e implementable en ~15 lineas de TS puro.
Umbral: distancia <= 2 para nombres cortos (<= 8 chars), <= 3 para largos.
Retorna los 5 mas cercanos ordenados por distancia ascendente.

---

## Anatomia

```
// Autocomplete (sin cambio):
searchPokemon("Char") -> [dex_charmander, dex_charmeleon, dex_charizard]  (includes)
searchPokemon("Charnander") -> []  (no es substring de ningun nombre)

// Post-analisis (nuevo):
fuzzySearchPokemon("Charnander")
  levenshtein vs todos los nombres:
    "Charmander" -> dist 2
    "Charmeleon" -> dist 5
  retorna: [dex_charmander]  (solo dist <= 2)

parseImportText("Charnander")
  exact match -> no encontrado
  fuzzySearchPokemon("Charnander") -> [dex_charmander]
  -> status: 'suggest', suggestions: [dex_charmander]
  -> UI: "? Charnander -- quisiste decir? [Charmander #004 v]"
```

---

## Impacto

Modifica `pokemon.data.ts` (nueva funcion `fuzzySearchPokemon`) y `manual-search.component.ts`
(cambia `searchPokemon` por `fuzzySearchPokemon` en `parseImportText`).
`searchPokemon` y `app-pokemon-textarea` no cambian -- el autocomplete sigue siendo por substring.

---

## Estados

| Input | Paso 1 (includes) | Paso 2 (fuzzy) | Resultado |
|-------|-------------------|----------------|-----------|
| "Char" | Charmander, Charmeleon, Charizard | -- | suggestions exactas |
| "Charnander" | [] | Charmander (dist 2) | suggestion fuzzy |
| "zzzzz" | [] | [] (todos dist > umbral) | notfound |
| "Venusaur" | Venusaur (exact) | -- | ok |

---

## Criterios de aceptacion

- [ ] AC-01: `fuzzySearchPokemon("Charnander")` retorna `[dex_charmander]`
- [ ] AC-02: `fuzzySearchPokemon("Bulbazaur")` retorna `[dex_bulbasaur]`
- [ ] AC-03: `fuzzySearchPokemon("zzzzz")` retorna `[]`
- [ ] AC-04: `searchPokemon` (autocomplete) no cambia -- sigue usando `includes()` unicamente
- [ ] AC-05: Sin dependencias npm nuevas -- implementacion pura en TS
- [ ] AC-06: `parseImportText` muestra "quisiste decir?" para typos comunes de 1-3 chars de diferencia

---

## Archivos a modificar

| Archivo | Accion |
|---------|--------|
| `src/app/data/pokemon.data.ts` | Agregar `levenshtein()` y `fuzzySearchPokemon()` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Usar `fuzzySearchPokemon` en `parseImportText` (L1800) |

---

## Alternativas descartadas

| Alternativa | Por que no |
|-------------|-----------|
| Libreria `fuse.js` | Dependencia externa innecesaria -- Levenshtein en 15 lineas cubre el caso |
| Trigram similarity | Mayor precision pero O(n^2) por caracter -- excesivo para 1000 nombres |
| Solo paso 1 (status quo) | No detecta typos -- el "quisiste decir?" nunca funciona para errores reales |

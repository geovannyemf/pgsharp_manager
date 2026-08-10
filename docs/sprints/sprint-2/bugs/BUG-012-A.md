# BUG-012-A — POKEMON_NAMES desalineado desde Gen 4

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto — array ya contiene 1025 entradas correctamente alineadas (verificado 2026-07-22)
**Detectado en:** US-012 (pre-evoluciones en feed)

---

## Sintoma

Los chips de pokemon en la UI (componente `PokemonPickerComponent`) muestran nombres
incorrectos para dex >= 390. Ejemplo observado en feed de Empoleon:

- Muestra: `#393 Garchomp`, `#394 Munchlax`, `#395 Riolu`
- Esperado: `#393 Piplup`, `#394 Prinplup`, `#395 Empoleon`

---

## Causa raiz

`src/app/data/pokemon.data.ts` — el array `POKEMON_NAMES` tiene **858 entradas** en lugar
de 1025. Le faltan al menos los starters de Gen 4 al inicio de la generacion:

- Turtwig (387), Grotle (388), Torterra (389)
- Chimchar (390), Monferno (391), Infernape (392)
- Piplup (393), Prinplup (394), Empoleon (395)

Estas 9 entradas ausentes corren todos los nombres posteriores 9 posiciones hacia atras,
causando que `POKEMON_NAMES[dex - 1]` devuelva el nombre equivocado.

```typescript
// pokemon-picker.component.ts:78
getPokemonName(id: number) {
  if (id < 1 || id > POKEMON_NAMES.length) return `Pokemon #${id}`;
  return POKEMON_NAMES[id - 1];  // indice desalineado para dex >= 387
}
```

---

## Impacto

- **Display:** nombres incorrectos en chips del picker para dex >= 387
- **Feed PGSharp:** NO afectado — los dex numbers exportados son correctos
- **Logica de cadenas evolutivas:** NO afectada — usa speciesId string, no el array
- **Bug preexistente:** no introducido por US-012

---

## Solucion planificada

Script one-shot que descarga los 1025 nombres en orden desde PokeAPI y regenera
el array completo en `pokemon.data.ts`:

```
GET https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0
```

Extrae `results[i].name` capitalizado en orden, genera el array estatico completo.
Reemplaza el contenido de `POKEMON_NAMES` en `pokemon.data.ts`.

**Ventajas:** alineacion perfecta con Pokedex nacional, sin huecos, sin dependencia runtime.

---

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `src/app/data/pokemon.data.ts` | Reemplazar array `POKEMON_NAMES` con los 1025 nombres correctos |

---

## Verificacion

1. `POKEMON_NAMES[392]` === `'Piplup'` (dex 393, index 392)
2. `POKEMON_NAMES[385]` === `'Turtwig'` (dex 386... verificar primer Gen 4)
3. Abrir picker en UI — chips de Empoleon muestran nombres correctos
4. Verificar que Gen 1 y Gen 3 no se alteraron (Bulbasaur sigue en index 0)

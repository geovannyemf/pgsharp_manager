# US-037 -- Selector de cadena evolutiva en importar lista

**Sprint:** 5
**Story Points:** 3
**Priority:** Medium
**Status:** In Progress
**Dependencies:** US-019 (import lista batch)

---

## User Story

> Como jugador de PVP que importa pokemon por lista, quiero poder decidir si incluir la cadena evolutiva antes de confirmar el import, para no generar feeds de bases que no necesito.

---

## Problem

Al importar un pokemon como "Primeape", el sistema actualmente usa `getEvolutionChainDexes` para obtener toda la cadena (Mankey, Primeape, Annihilape) y la mete en `feedData.pokemons`. El usuario no tiene control sobre cuales formas incluir antes de importar. Ademas existe un bug donde el comportamiento es inconsistente segun si el nombre matchea exactamente en el GameMaster.

---

## Acceptance Criteria

- [ ] El panel de preview (estado 3 del flujo de import lista) muestra un checkbox global "Incluir cadena evolutiva" — OFF por default
- [ ] Con checkbox OFF: se importa solo el dex exacto del pokemon ingresado. La cadena evolutiva se muestra visualmente de forma atenuada e informativa (no interactiva)
- [ ] Con checkbox ON: se muestran chips interactivos por cada forma de la cadena. Base desmarcado por default, evoluciones marcadas por default. El usuario puede ajustar individualmente
- [ ] Los pokemon baby nunca aparecen en la cadena (ya filtrados por `getEvolutionChainDexes` — validar que la logica es consistente)
- [ ] El chip del pokemon que el usuario escribio tiene un badge visual distintivo ("tu") independientemente del modo
- [ ] `runBatchImport` respeta la seleccion: si checkbox OFF pasa `[dexNumber]`; si ON pasa el array de dex de los chips seleccionados
- [ ] El campo `evolutionChain` del objeto `ManualFeed` se mantiene consistente con `feedData.pokemons` (fix del bug ML)
- [ ] Fix del singleton-promise en `fetchGameMaster` antes de activar la feature (bug critico independiente)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Agregar signal `includeChain = signal(false)`, modificar `ParsedItem` para incluir `evolutionChain: number[]` y `selectedDexes: number[]`, actualizar template del preview con checkbox y chips/chips-info segun modo, ajustar `runBatchImport` |
| `src/app/services/pvp-generator/pvp-manual-search.service.ts` | Recibir `selectedDexes` como parametro en `searchPokemonForFeeds`, aplicar al campo `evolutionChain` del feed ademas de `feedData.pokemons` |
| `src/app/services/pvp-generator/pvp-level.service.ts` | Fix singleton-promise en `fetchGameMaster` (bug critico previo) |

---

## Notes

- Mockup aprobado: `docs/mockups/pvpgenerator/us037-evo-import-selector.html`
- El checkbox es estado del panel, no persiste entre sesiones (reset al cerrar)
- Babies excluidos silenciosamente — es regla de dominio, no opcion del usuario
- El badge "tu" usa `--accent2` (azul) para distinguirse de los chips de evolucion (cyan `--accent`)
- Eevee con 8 eeveelutions es el edge case critico — validar que el wrap de chips no rompe el layout en 320px
- Validar con datos reales: que % de feeds exportados corresponde a bases de cadena (Mankey, Machop). Si es menor al 10%, esta US tiene baja prioridad real
- Ver tambien: bug de inconsistencia en `baseChain` cuando el nombre no matchea exactamente en GameMaster (linea 56 de `pvp-manual-search.service.ts`)

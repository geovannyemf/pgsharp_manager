# BUG-PVP-008 — Evo chain solo mostraba el pokemon base

## Descripcion
La columna "Evo Chain" en la lista de feeds pendientes mostraba solo el primer pokemon de la cadena (ej: "Scorbunny") en vez de la cadena completa (ej: "Scorbunny > Raboot > Cinderace").

## Causa raiz
`getEvolutionChainDexes` en `pvp-level.service.ts` solo caminaba hacia arriba por `family.parent` pero nunca bajaba por `family.evolutions`. Si se buscaba desde el pokemon base, no tenia parent, y la cadena quedaba con un solo elemento.

## Fix
Algoritmo BFS desde la raiz: primero sube por `parent` hasta llegar a la raiz, luego baja por `evolutions` colectando toda la cadena hacia adelante.

**Archivo:** `src/app/services/pvp-generator/pvp-level.service.ts` — metodo `getEvolutionChainDexes`

## Estado
✅ Resuelto

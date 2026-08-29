# Decision Log

---

# DEC-001 -- Single-select nivel/distancia en Generador de ligas

**Date:** 2026-08-13
**Status:** Accepted

## Context

El Generador de ligas fetchea Top-N pokemon para multiples ligas a la vez. Agregar seleccion multiple de nivel (base/mid/max) y distancia (0/5/10/50/100km) como en Busqueda Manual produciria una explosion combinatoria: Top20 x 3 ligas x 3 niveles x 5 distancias = 900 feeds. Ese volumen supera lo que el .dat y la UI pueden manejar razonablemente.

## Decision

El Generador de ligas usa select unico para nivel y distancia (un valor a la vez), mientras que Busqueda Manual mantiene multi-seleccion. El toggle de Agrupar IVs es igual en ambos.

## Consequences

- El usuario elige un solo nivel y una sola distancia por generacion -- sin combinatoria
- Para obtener feeds con distintos niveles/distancias debe ejecutar el generador varias veces
- Busqueda Manual (pokemon individual o lista) conserva multi-seleccion por su menor volumen

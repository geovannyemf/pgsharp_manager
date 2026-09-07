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

---

# DEC-002 -- Inventario PVP: Signal + localStorage como persistencia

**Date:** 2026-09-06
**Status:** Accepted

## Context

El inventario PVP necesita persistir entre sesiones sin backend. La app ya usa Angular Signals para estado reactivo en todos los modulos (favs, feeds, raids).

## Decision

`pvp-inventory.service.ts` usa `signal<Record<string, InventoryEntry>>` inicializado desde `localStorage` (clave `pvp_inventory`) y sincronizado en cada mutacion. Singleton `providedIn:'root'`.

## Consequences

- Persistencia inmediata sin round-trip al servidor
- Limite de ~5MB de localStorage -- aceptable para un inventario personal
- No hay sincronizacion entre dispositivos; el usuario usa Import/Export JSON para mover datos

---

# DEC-003 -- Inventario PVP como sub-tab dentro de PVP Generator

**Date:** 2026-09-06
**Status:** Accepted

## Context

El inventario PVP necesita vivir cerca del generador para que el usuario pueda marcar pokemon como "tengo" sin cambiar de ruta. Una ruta global separada requeria mas navegacion y perdia contexto.

## Decision

`pvp-generator.component.ts` expone un signal `activeTab: 'generator'|'manual'|'inventory'`. La comunicacion entre sub-componentes usa `@Output openInventoryTab` + signal `inventoryHighlightDex` para scroll al item recien agregado.

## Consequences

- UX fluida: agregar al inventario desde el generador sin salir de la pantalla
- El componente padre coordina el scroll via `inventoryHighlightDex`; logica de scroll acoplada al parent

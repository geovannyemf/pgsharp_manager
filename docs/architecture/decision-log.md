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

---

# DEC-004 -- CSS custom properties PVP en styles.css global (no en styleUrls)

**Date:** 2026-12-03
**US:** US-074

## Context

Los tokens PVP (`--success-rgb`, `--border2`, `--rail-bg`, `--surface3`, `--accent-soft`) estaban definidos en `:root {}` dentro de `shared.css`, referenciado via `styleUrls` de componentes standalone.

## Decision

Mover los tokens a `src/styles.css` `:root` global.

## Rationale

Angular `ViewEncapsulation.Emulated` convierte `:root {}` en `[_ngcontent-ng-cXXX]:root {}`, que nunca coincide con el elemento raiz real del DOM. Los custom properties quedan inaccesibles fuera del componente. Ver BUG-005.

## Consequences

- Los tokens son accesibles globalmente en toda la app
- `shared.css` puede conservar su `:root` como documentacion, pero los tokens activos viven en `styles.css`
- Regla: cualquier token que cruce el boundary de un componente va en `styles.css`

---

# DEC-005 -- app-toolbar y app-tb-group usan host class en lugar de wrapper div

**Date:** 2026-12-03
**US:** US-074

## Context

Al crear componentes wrapper (toolbar, grupo), la opcion obvia es que el template incluya un `<div class="inv-toolbar">...</div>`.

## Decision

Usar `host: { class: 'inv-toolbar' }` / `host: { class: 'tb-grp' }` y template con solo `<ng-content></ng-content>`.

## Rationale

Un wrapper div extra cambia el DOM y puede romper selectores CSS como `app-tb-group + app-tb-group` (el `+` necesita adyacencia directa). Con `host class` el elemento del componente ES el div semantico.

## Consequences

- El selector `app-tb-group + app-tb-group::before` funciona correctamente para divisores automaticos
- El DOM queda mas limpio (sin div extra)
- Los estilos de `.inv-toolbar` y `.tb-grp` aplican directamente al host

---

# DEC-006 -- PVPoke API: integracion descartada, datos preservados como historial

**Date:** 2026-12-03
**Status:** Descartado

## Context

Durante el desarrollo del generador de ligas se creo `PvpMockDataService` para simular respuestas de la API de PVPoke mientras se buscaba el endpoint real de rankings PVP.

## Decision

Descartar la integracion con PVPoke API. Eliminar el servicio mock del codigo fuente.

## Rationale

El endpoint real de PVPoke no fue localizado. El generador de ligas opera con datos importados manualmente por el usuario (via JSON), no con datos de una API externa. El servicio mock nunca fue referenciado en produccion.

## Referencia

Datos mock y estructura de `PvpResponse` preservados en:
`docs/research/RESEARCH-2026-12-03-pvpoke-api-mock-data.md`

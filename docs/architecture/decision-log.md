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

---

# DEC-007 -- Eliminar campos muertos `score` y `statProduct` de `PvpRanking`

**Date:** 2026-12-14
**Status:** Accepted

## Context

Auditoria de uso de campos en `PvpRanking` revelo que `score` y `statProduct` nunca son leidos por ningun componente, template ni servicio despues de ser asignados. `score` venia de PVPoke como metrica de posicion meta (percentil 0-100) pero ningun sort, filtro ni columna lo consume. `statProduct` es calculado por `PvpIvService` internamente para elegir el mejor IV set, pero no necesita persistir en el modelo de UI.

## Decision

Eliminar `score: number` y `statProduct?: number` de la interface `PvpRanking` y todos sus sitios de escritura.

## Rationale

Campos escritos pero nunca leidos son deuda de modelo: aumentan la superficie del tipo, confunden a futuros developers y generan ruido en el mock data. `statProduct` sigue vivo dentro de `IVResult` (tipo interno de `pvp-iv.service`) donde si tiene uso funcional.

## Consequences

- `PvpRanking` queda con solo los campos que se renderizan o exportan
- El mock data en `results-table.component.ts` queda mas limpio
- Si en el futuro se quiere mostrar el score meta del pokemon, se re-agrega con un consumer real

---

# DEC-008 -- Unificar modelos de datos y tabla de feeds PVP

**Date:** 2026-12-22
**Status:** Accepted -- pendiente implementacion

## Context

El modulo PVP Generator tiene dos tabs (Generador de ligas y Busqueda manual) que producen el mismo output (feeds para PGSharp) mediante el mismo algoritmo (`PvpIvService.getRank1IVs`), pero usan modelos de datos distintos (`PvpRanking` vs `ManualFeed`) y componentes de tabla distintos (`ResultsTableComponent` vs tabla inline en `ManualSearchComponent`). El generador de ligas ademas ejecuta el calculo de IVs dos veces para el mismo pokemon.

## Decision

1. Renombrar `ManualFeed` a `PvpFeed` como modelo unico de presentacion, agregando campos opcionales `atkIV?/defIV?/hpIV?/ivsLoading?`
2. Corregir el doble calculo en ligas: `pvp-api.service` calcula IVs completos una sola vez y los incluye en `PvpResponse`
3. Crear funcion pura `rankingToFeed(PvpRanking): PvpFeed` en `pvp-generator.component`
4. Extraer la tabla de `ManualSearchComponent` a `<app-feed-table>` standalone que recibe `PvpFeed[]`
5. Eliminar `ResultsTableComponent`

## Rationale

- Un solo modelo reduce la superficie de tipos y elimina la duplicacion de logica
- El calculo de IVs pertenece a la capa de datos, no al componente de tabla
- `baseAtk/baseDef/baseHp` son campos de transito que no deben vivir en el modelo de UI
- La tabla no debe saber de donde vienen los datos

## Consequences

- `ResultsTableComponent` desaparece
- `PvpRanking` queda como modelo de transito interno entre PVPoke/gamemaster y el transformer
- El calculo de IVs ocurre una sola vez por pokemon por liga
- Ambos tabs renderizan el mismo componente con la misma logica de tabla

---

# DEC-009 -- Extraer logica de fetch PVPoke a pvp-meta.service

**Date:** 2026-12-22
**Status:** Accepted

## Context

`pvp-rankings.service.ts` contenia unicamente `fetchLeagueRankings()` y `NormalizedRanking`. Era consumido por `pvp-api.service` y `pvp-manual-search.service`. El nombre `pvp-rankings` generaba ambiguedad con `pvp-ranking.service.ts` (servicio de ranking de inventario).

## Decision

Renombrar `pvp-rankings.service.ts` a `pvp-meta.service.ts`. El archivo original queda eliminado (`D` en git). El nuevo archivo tiene el mismo contrato de API.

## Rationale

- Elimina la confusion de nombres entre `pvp-rankings` y `pvp-ranking`
- `pvp-meta` describe mejor la responsabilidad: datos meta del juego desde PVPoke CDN
- Cambio aditivo puro desde el punto de vista de consumers (mismo metodo, mismo tipo)

## Consequences

- `pvp-rankings.service.ts` eliminado
- Cualquier doc que lo referencie debe actualizarse (PLAN-2026-12-04 actualizado)
- Referencias historicas en sprints 2/3 son archivadas -- no se actualizan

---

# DEC-010 -- Eliminar cadena muerta atk/def/hp en PvpRanking y attack/defense en PvpResponse

**Date:** 2026-12-22
**Status:** Accepted

## Context

Auditoria de campos en el flujo de ligas identifico una cadena de escritura sin consumer:
1. `PvpMetaService` trae `stats.atk/def/hp` de PVPoke (porcentajes de uso en meta, NO IVs individuales)
2. `pvp-api.service` los copia a `PvpResponse.attack/defense/hp`
3. `pvp-transformer.service` los copia a `PvpRanking.atk/def/hp`
4. Ningun componente, template, sort, filtro ni export los lee

Son distintos de `baseAtk/baseDef/baseHp` (gamemaster, input al algoritmo de IVs) y de `atkIV/defIV/hpIV` (resultado del algoritmo). Grep exhaustivo en `src/` confirma cero referencias como consumers.

## Decision

Eliminar `atk`, `def`, `hp` de `PvpRanking`; eliminar `attack`, `defense` de `PvpResponse`; eliminar las lineas de escritura en `pvp-api.service` y `pvp-transformer.service`.

## Consequences

- `PvpRanking` y `PvpResponse` quedan sin campos de stats de meta (nunca fueron usados)
- Si en el futuro se quiere mostrar el porcentaje de uso en meta, se re-agrega con un consumer real
- `hp` en `PvpResponse` se conserva si es compartido con otro campo -- verificar antes de eliminar

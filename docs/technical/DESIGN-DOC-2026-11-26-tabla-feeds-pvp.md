# Tabla de Feeds PVP -- Design Doc

**Date:** 2026-11-26
**Status:** Draft
**Related:** [DESIGN-DOC-2026-11-26-busqueda-manual.md], [US-074],
             [SPEC-2026-11-26-app-toolbar-tb-group.md]

---

## Context

Despues de confirmar una busqueda manual, los feeds PVP generados se muestran
en una tabla interactiva. El usuario puede organizar, filtrar, nombrar y agregar
los feeds a su inventario de pgsharp desde esta tabla.

---

## Goal

El usuario ve todos sus feeds generados organizados, puede manipularlos
(ordenar, filtrar, agrupar, nombrar, reordenar manualmente) y agregarlos
a su inventario con un click.

---

## Columnas de la tabla

| Columna | Descripcion |
|---------|-------------|
| Checkbox | Seleccion individual o masiva |
| Drag | Handle para reordenar manualmente |
| Liga | Badge coloreado: GL (rojo) / UL (cyan) / ML (dorado) |
| Feed | Nombre generado segun formato activo |
| Evo chain | Cadena evolutiva expandible [+/-] |
| Nivel | Rango min-max (ej. 22-44.5) |
| IVs | atk/def/sta del rank calculado |
| INV | Estado en inventario del usuario |
| Acciones | Boton eliminar fila |

---

## Nomenclatura de nombres de feed

La columna Feed genera el nombre automaticamente segun el formato activo.
Usa un prefijo discriminante de 4 chars del nombre del pokemon. Si dos pokemon
comparten los primeros 4 chars, el algoritmo alarga el prefijo hasta que sean
distintos (ej. "blastoise" vs "blaziken" → "blast" vs "blazi").

| Formato | Ejemplo individual | Ejemplo agrupado |
|---------|-------------------|-----------------|
| Corto | `blas GL` | `x3 GL` |
| Con rank | `blas GL 1` | `x3 GL 1` |
| Con km | `blas GL 5k` | `x3 GL 5k` |
| Completo (default) | `blas GL 1 - 5k` | `x3 GL 1 - 5k` |

Distancia ilimitada (0km interno) se muestra como `U` en el nombre (ej. `blas GL 1 - U`).
Implementado en: `applyFormat()` y `applyFormatGrouped()` -- `pvp-exporter.service.ts` L50-79.

---

## Modos de visualizacion

### Sin agrupamiento (default)
Lista flat draggable. Cada fila es un feed individual o un grupo de IVs colapsado.
Los grupos de IVs muestran `x3 pokemon ▼` y se expanden al hacer click.

### Con agrupamiento (toolbar)
Los feeds se agrupan por el criterio activo (liga, dist, pokemon, nivel).
Cada grupo tiene header colapsable, contadores y drag & drop independiente.

---

## Toolbar de la tabla

Componentes: `app-toolbar` + `app-tb-group`.

| Grupo | Chips | Comportamiento |
|-------|-------|---------------|
| Agrupar | Liga / Dist. / Pokemon / Nivel | Multi-seleccion; agrupa las filas por ese criterio |
| Ordenar | Nombre / Rank / KM / Dex / IVs | Seleccion unica; ordena todas las filas |
| Filtrar | INV / GL / UL / ML | INV cicla all→owned→missing; ligas toggle |
| Nombrar | Corto / Con rank / Con km / Completo | Seleccion unica; cambia formato en tiempo real |

Default: sin agrupamiento, sin orden, sin filtro, formato completo.

---

## Interacciones por fila

| Accion | Resultado |
|--------|-----------|
| Click en fila | Selecciona/deselecciona (mobile: long press) |
| Drag handle | Reordena manualmente la fila dentro de su grupo |
| Click `[+/-]` en Evo chain | Expande/colapsa la cadena evolutiva de ese feed |
| Click `x3 pokemon ▼` | Expande/colapsa el grupo de IVs |
| Click boton INV (fila individual) | Abre popup de detalle para agregar al inventario |
| Click boton INV (grupo de IVs) | Muestra conteo owned/total (ej. `2 / 3`) |
| Click boton `x` | Elimina la fila o grupo de la tabla |

---

## Estado INV por fila

| Estado | Visualizacion |
|--------|--------------|
| No en inventario | Boton INV clickable |
| En inventario | Badge con icono candado + "INV" (no clickable) |
| Grupo parcial | Texto `owned / total` (ej. `2 / 3`) |
| Grupo completo | Badge INV (todos en inventario) |

---

## Estadisticas de resultados

Barra `app-stats-bar` muestra contadores sobre la tabla:
- Total de feeds
- Por liga: GL / UL / ML
- En inventario / Faltantes
- Con IVs perfectos

---

## Seleccion masiva

- Checkbox en header: selecciona/deselecciona todos
- Seleccion multiple: acciones masivas (eliminar, agregar a inventario)
- Mobile: long press activa modo seleccion

---

## Drag & drop

- Sin agrupamiento: reorden libre de toda la lista
- Con agrupamiento: reorden dentro de cada grupo (no entre grupos)
- Implementado con `@angular/cdk/drag-drop` (`cdkDropList`, `cdkDrag`)

---

## Flow

1. Usuario confirma importacion en busqueda manual
2. Tabla se carga con feeds ordenados por rank desc
3. Usuario ajusta toolbar segun necesidad (agrupar/ordenar/filtrar/nombrar)
4. Usuario expande grupos de IVs o cadenas evolutivas para revisar detalle
5. Usuario selecciona feeds de interes y los agrega al inventario
6. Stats bar refleja en tiempo real cuantos tiene y cuantos faltan

---

## Error Cases

| Escenario | Comportamiento |
|-----------|---------------|
| Tabla vacia | Mensaje "Importa feeds desde la busqueda manual" |
| Feed ya en inventario | Badge INV, boton deshabilitado |
| Grupo con 0 owned | Muestra `-- / N` |
| Sin feeds tras filtrar | Mensaje "Sin resultados para este filtro" |

---

## Componentes compartidos usados

| Componente | Rol |
|------------|-----|
| `app-toolbar` | Contenedor del toolbar |
| `app-tb-group` | Cada grupo (Agrupar / Ordenar / Filtrar / Nombrar) |
| `app-stats-bar` | Barra de estadisticas con contadores |
| `app-filter-chips variant="liga"` | Chips GL/UL/ML en grupo Filtrar |

---

## Alternatives Discarded

| Alternativa | Por que no |
|-------------|-----------|
| Tabla paginada | Los feeds son decenas, no miles; scroll es suficiente |
| Edicion inline del nombre | El formato es sistematico; cambiar el formato lo cambia todo a la vez |
| Un solo modo sin agrupamiento | El usuario necesita ver feeds organizados por liga o pokemon |
| Drag entre grupos | Genera inconsistencias con el agrupamiento activo |

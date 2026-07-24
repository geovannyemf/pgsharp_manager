# Design: PVP Generator - Agrupamiento de lista

**Fecha:** 2026-07-24
**Branch:** feature/pvp-generator-sprint-1
**Scope:** manual-search list + results-table (NO feeds favoritos)

---

## Objetivo

Permitir agrupar los items de la lista de manual-search y la tabla de resultados
por uno o mas criterios simultaneos: Liga, Distancia y/o Pokemon.

## Criterios de agrupamiento

| Criterio  | Valores posibles                          |
|-----------|-------------------------------------------|
| Liga      | GL, UL, ML                               |
| Distancia | Unlimited, 5km, 10km, 50km               |
| Pokemon   | Nombre del pokemon (agrupa combinaciones) |

- Los 3 criterios son toggles independientes (multi-select)
- Jerarquia fija cuando hay multiples activos: **Liga > Distancia > Pokemon**
- Si ninguno activo: lista plana (comportamiento actual)

## UI - Selector de agrupamiento

Ubicado entre el campo de busqueda y la lista, encima de la linea divisoria:

```
  Agrupar por:
  ┌──────────┐  ┌───────────┐  ┌─────────┐
  │ ✓  Liga  │  │ ✓  Dist.  │  │  Pkmn   │
  └──────────┘  └───────────┘  └─────────┘
   filled/accent  filled/accent  outline/muted
```

- Boton activo: filled con color accent, checkmark visible
- Boton inactivo: outline con color muted
- Estilos reutilizan `.league-chip` / `.chip-gl` etc. ya existentes

## UI - Encabezados de grupo

Cada grupo tiene un header con:
- Etiqueta compuesta por los criterios activos separados por ` / `
  - Ej: `GREAT LEAGUE (GL) / UNLIMITED / EMPOLEON`
- Contador de items a la derecha: `3 items`
- Chevron toggle para colapsar/expandir: `v` / `>`

```
  GREAT LEAGUE (GL)  /  UNLIMITED              3 items  v
  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
    [GL] Torterra      No rankea               [x]
    [GL] Infernape     No rankea               [x]
```

## Comportamiento segun criterios activos

| Liga | Dist. | Pkmn | Resultado                                      |
|------|-------|------|------------------------------------------------|
|  -   |  -    |  -   | Lista plana (sin encabezados)                  |
|  X   |  -    |  -   | GL / UL / ML                                   |
|  -   |  X    |  -   | Unlimited / 5km / 10km / 50km                  |
|  -   |  -    |  X   | Torterra / Empoleon / Serperior ...            |
|  X   |  X    |  -   | GL+Unlimited / GL+5km / UL+Unlimited ...       |
|  X   |  -    |  X   | GL+Torterra / GL+Empoleon / UL+Empoleon ...    |
|  -   |  X    |  X   | Unlimited+Torterra / 5km+Empoleon ...          |
|  X   |  X    |  X   | GL+Unlimited+Torterra / GL+5km+Empoleon ...    |

## Scope de aplicacion

- **manual-search list**: lista de feeds pendientes (seccion de items agregados)
- **results-table**: tabla de rankings con IVs
- **NO aplica**: feeds favoritos (ya ordenados al llegar)

## Estado persistido

El estado de los 3 toggles se guarda en un signal local del componente.
No requiere persistencia en StateService (preferencia de sesion).

## Archivos a modificar

- `src/app/pages/pvp-generator/manual-search.component.ts` — agregar groupBy signal + computed groupedFeeds
- `src/app/pages/pvp-generator/results-table.component.ts` — agregar groupBy signal + computed groupedRankings
- `src/app/pages/pvp-generator/results-table.component.html` — reemplazar *ngFor por grupos colapsables
- Estilos inline en ambos componentes (patron existente)

## Logica de agrupamiento (computed)

```ts
// groupBy = signal<Set<'liga' | 'dist' | 'pkmn'>>
// groupedFeeds = computed(() => {
//   if groupBy.size === 0 -> return [{ key: null, items: feeds }]
//   construir key por cada item segun criterios activos en orden Liga>Dist>Pkmn
//   Map<string, ManualFeed[]> -> Array<{ key: string, items: ManualFeed[], collapsed: boolean }>
// })
```

## No incluido en este spec

- Reordenamiento de criterios por drag & drop (YAGNI)
- Persistencia de estado de colapso entre sesiones
- Animaciones de colapso

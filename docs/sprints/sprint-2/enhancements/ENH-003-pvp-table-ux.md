# ENH-003 — PVP Generator Table UX & Multi-Liga

**Sprint:** 2 (aplicado en sesion 2026-08-12)
**Branch:** feature/pvp-generator-sprint-1
**Estado:** Completado

## Descripcion

Mejoras de UX e integridad funcional sobre la tabla de resultados del PVP Generator.

## Cambios implementados

### 1. Checkbox select-all en header de columna
- Elimina los botones "Seleccionar todos / Deseleccionar todos"
- El `<th>` de la columna selected tiene un checkbox nativo con estado `indeterminate` para seleccion parcial
- `toggleBlock(rows, checked)` maneja seleccion por bloque

### 2. Soporte multi-liga
- Al obtener rankings con 2+ ligas seleccionadas, se renderiza una `<app-results-table>` por liga
- Titulo con emoji por encima de cada tabla (`leagueEntries` computed en el padre)
- `ViewChildren` + `QueryList` reemplaza el `ViewChild` singular para unir selecciones al exportar
- `onRankingsEnriched(leagueKey, enriched)` actualiza la liga correcta en `resultsByLeague`

### 3. Renderizado reactivo (mockData como signal)
- `mockData` convertido de array plano a `signal<PvpRanking[]>`
- `groupedBlocks` computed reacciona automaticamente al cambio — elimina el bug donde la tabla no renderizaba hasta interactuar con los chips de agrupacion

### 4. Calculo de IVs diferido (setTimeout 0)
- Al recibir rankings, la tabla primero muestra los datos con `ivsLoading: true`
- El calculo de IVs (4096 combinaciones x N pokemon) se ejecuta en el siguiente frame
- Elimina el bloqueo del hilo principal que retrasaba el click en chips de liga

### 5. Progress indicator rediseñado
- Reemplaza el log de texto libre por una lista de estados por liga: `pending -> loading -> ok/error`
- Firma de `onProgress` cambiada a `(cupName: string, status: LeagueStatus)`
- El servicio emite `loading` ANTES del fetch y `ok/error` al terminar — el usuario ve que liga esta procesando en tiempo real
- `totalCount` hardcodeado a 6 eliminado; ahora es `cups.length`
- El indicador permanece visible 1.5s despues de terminar para confirmar el resultado

### 6. LeagueSelector performance
- `cupsInGroup()` (metodo llamado en template) reemplazado por `groupEntries` pre-calculado en el setter de `@Input() cups`
- `ChangeDetectionStrategy.OnPush` aplicado — elimina delay de ~2s al clickear chips de liga despues de obtener rankings

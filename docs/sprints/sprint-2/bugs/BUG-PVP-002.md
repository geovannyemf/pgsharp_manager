# BUG-PVP-002 — Nivel del feed incorrecto (+35 en lugar del nivel optimo rank 1)

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Pendiente implementacion
**Detectado en:** US-015 (tab Agregar a Feeds)

---

## Sintoma

Al agregar feeds desde el PvP Generator, el nivel mostrado en la columna NIVEL es `1+35+`
en lugar del nivel optimo calculado para los IVs rank 1 (ej: nivel 14 para Garchomp GL).

## Causa raiz

Hay dos calculos de nivel en el pipeline y se usa el incorrecto en el momento de exportar:

### Nivel incorrecto (el que llega al feed)

`pvp-api.service.ts:36-61` llama a `getOptimalLevel()` pasando los **stats de combate de pvpoke**
(`ranking.stats.atk/def/hp`) como si fueran base stats. Esos valores son los stats finales
del pokemon con sus IVs rank 1 ya aplicados (ej: Garchomp atk=130.4), no los base stats
del gamemaster (atk=261). Al usar stats de combate en la formula CP, el nivel resultante
es arbitrario e incorrecto (35 para Garchomp GL).

Este `level` incorrecto se guarda en `PvpResponse.level` y pasa al transformer como
`level: item.level ?? 50` (`pvp-transformer.service.ts:17`).

### Nivel correcto (el que no llega a tiempo)

`results-table.component.ts:43-52` calcula el nivel correcto via `getRank1IVs()` y lo emite
via `rankingsEnriched`. El generator lo recibe en `onRankingsEnriched()` (linea 140) y
regenera el JSON — pero esto ocurre despues de la carga inicial.

En `onGenerateRankings()` linea 128 se genera el JSON con los datos sin enriquecer:

```ts
// pvp-generator.component.ts:128 — usa level=35 (incorrecto)
const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results);
```

Si el usuario clickea "Agregar" antes de que `rankingsEnriched` dispare (o en ligas que
no son la primera visible), el feed exportado usa el nivel incorrecto.

## Fix

Dos opciones:

**A (minimal):** Eliminar el calculo de `getOptimalLevel` en `pvp-api.service.ts` — es redundante
porque el nivel correcto lo calcula `getRank1IVs` en el componente. Dejar `level: 0` o `null`
en `PvpResponse` y no generar el JSON de feeds hasta que `rankingsEnriched` haya disparado
para todas las ligas cargadas.

**B (limpio):** No generar feeds en `onGenerateRankings()`. Solo generarlos en `onRankingsEnriched()`
una vez por liga. Bloquear el boton "Agregar" hasta que todos los IVs esten calculados.

## Relacion con BUG-PVP-001

Independientes. El nivel correcto que calcula `getRank1IVs` depende del IV set correcto,
pero para Garchomp GL el nivel es 14 tanto para `0/15/14` como para `0/15/15`, por lo que
arreglar BUG-PVP-001 no cambia el nivel en este caso. El nivel del feed sigue siendo 35
hasta que se corrija este bug por separado.

## Impacto

Todos los feeds generados desde el PvP Generator tienen nivel incorrecto si el usuario
los agrega antes de que la tabla de IVs haya terminado de calcular, o si genera multiples
ligas y navega entre ellas.

# MOCKUP-03 -- PVP Inventory

**Feature:** US pendientes (inventario + integracion generator)
**Archivo HTML:** scratchpad de sesion (ver Artifact)
**Artifact:** https://claude.ai/code/artifact/1114c1fb-b13a-4c28-86fe-6223356e86bd
**Estado:** Aprobado

---

## Descripcion

Inventario PVP independiente de feeds. Permite registrar manualmente los pokemon que el usuario ya tiene listos para PVP, por liga (GL/UL/ML). Persiste en localStorage via Angular Signal. Se integra de forma embebida en PVP Generator para mostrar indicadores reactivos.

---

## Flujos cubiertos

### A — Inventario independiente

| Pantalla | Descripcion |
|----------|-------------|
| A-1 | Punto de entrada: sub-tab "Inventario" dentro de la pantalla PVP (nav global sin cambios — 5 tabs) |
| A-2 | Inventario vacio — estado inicial |
| A-3 | Alta via busqueda: autocomplete + chips GL/UL/ML multiselect (minimo 1) |
| A-4 | Alta via importar lista: pegar nombres separados por comas, resolucion automatica contra Pokedex |
| A-5 | Preview antes de confirmar: filas pokemon x liga con status Nuevo / Ya existe. Duplicados omitidos automaticamente. Opcion checkbox "Incluir cadena evolutiva" |
| A-6 | Inventario con datos: lista agrupada por liga, stats GL/UL/ML/Total, filtro por liga |

### B — Integracion en PVP Generator

| Pantalla | Descripcion |
|----------|-------------|
| B-1 | Sub-tabs Generator / Inventario dentro de PVP |
| B-2 | Busqueda manual: tag "GL · UL" inline en pokemon que ya estan en inventario para esa liga |
| B-3 | Feeds generados: badge INV (azul, reactivo via Signal) en feeds cuyo pokemon ya esta en inventario |
| B-4 | Confirmacion al agregar a feeds: modal "Ya los tienes" — lista duplicados vs nuevos, botones "Omitir duplicados" / "Agregar todos" |

---

## Modelo de datos

```
inventario[dexNumber_liga] = { name: string, timestamp: number }
```

Clave compuesta `dexNumber_liga` (ej. `057_GL`). Sin duplicados por diseno — intentar agregar un par existente lo omite.

---

## Componentes reutilizados

- `.liga-badge.gl/ul/ml` -- ya existentes
- `.pkmn-list`, `.pkmn-row` -- patron feed-item
- `.filter-pill` -- chips de filtro
- Logica cadena evolutiva de US-037 -- extraer a servicio compartido

## Elementos nuevos

- Sub-tabs dentro de PVP (`.pvp-subtab`)
- `.owned-tag` -- badge "GL · UL" inline en listas de seleccion
- Badge `INV` en feed item -- indicador reactivo via Signal
- Modal "Ya los tienes" con separacion duplicados / nuevos
- Checkbox "Incluir cadena evolutiva" en preview de inventario

---

## Decisiones de diseno

- Nav global: 5 tabs sin cambios. Inventario vive como sub-tab dentro de PVP para evitar sobrecarga visual en 360px.
- Badge INV en color `--accent2` (azul) para distinguirlo del `--accent` (cyan) de acciones primarias.
- Signal para estado de inventario: el badge INV en feeds se actualiza automaticamente al agregar/quitar del inventario sin necesidad de refresh.
- Preview por fila (no en bloque): duplicados evaluados individualmente, incluyendo filas de cadena evo.
- Boton confirmacion de duplicados en `--warn` (naranja): accion de riesgo moderado (agregar algo que ya tienes).

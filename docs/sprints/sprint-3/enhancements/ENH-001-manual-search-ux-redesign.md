# ENH-001 — Rediseno visual UX: Busqueda Manual PVP Generator

**Sprint:** 3
**Prioridad:** Media
**Status:** En progreso (implementado v2, pendiente validacion visual)
**Componente:** `manual-search.component.ts`

---

## Objetivo

Reorganizar la pantalla "Busqueda manual" del PVP Generator para que tenga jerarquia visual clara y el usuario sepa de un vistazo que hace cada seccion.

## Problema actual

La pantalla tiene todo al mismo nivel: chips de liga, chips de distancia, buscador y boton importar estan apilados sin separacion ni etiquetas. El usuario no puede distinguir rapidamente donde configurar vs donde buscar.

## Layout implementado (v2)

```
┌─────────────────────────────────────────────────────────┐
│  Liga [GL] [UL] [ML]  |  Dist. [Unlim][5km][10km][50km][100km] │
├─────────────────────────────────────────────────────────┤
│  [ Buscar Pokemon ]  [ Importar lista ]  <- tabs        │
├─────────────────────────────────────────────────────────┤
│  (panel del tab activo — solo uno visible)              │
├─────────────────────────────────────────────────────────┤
│  FEEDS A AGREGAR (N)   Agrupar: [Liga] [Dist.] [Pokemon]│
│    [GL] Tyranitar GL Rank 001 Unlim   Pupitar·Tyranitar [x] │
│    [Agregar a Feeds]  [Limpiar]   N feeds listos        │
└─────────────────────────────────────────────────────────┘
```

## Cambios implementados

| Zona | Cambio |
|------|--------|
| Config panel | Liga y Dist. inline en una sola fila con labels; distancias incluyen 100km |
| Modo buscar/importar | Tabs mutuamente excluyentes — solo un panel visible a la vez |
| Feeds pendientes | Header con contador + chips "Agrupar" a la derecha del mismo header |

## Criterios de Aceptacion

- [x] Liga y Dist. en una sola fila con labels "Liga" y "Dist."
- [x] Distancias incluyen opcion 100km
- [x] Tab "Buscar Pokemon" y tab "Importar lista" son mutuamente excluyentes
- [x] Solo el panel del tab activo es visible
- [x] Chips "Agrupar por" aparecen en el header de feeds pendientes (no flotando solos)
- [x] Busqueda individual agrega feeds correctamente
- [x] Importar lista batch funciona correctamente (analizar, preview, importar)
- [x] Chips de liga y distancia filtran correctamente al agregar
- [x] No se rompe ningun comportamiento existente

## Mejoras adicionales (2026-07-25)

- Sort por #Dex reemplaza sort por Texto — orden por numero de Pokedex (`ManualFeed.dex`)
- Badges GL/UL/ML homologados al color de los pills (rosa/cyan/dorado); ML tenia badge sin color

## Archivos a Modificar

| Archivo | Accion |
|---------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Reorganizar template + ajustar estilos inline |

## Validacion

- [x] Abrir `/pvp-generator` tab "Busqueda manual"
- [x] Verificar config panel inline: Liga y Dist. en una fila, 100km presente
- [x] Tab "Buscar Pokemon": buscar un Pokemon y verificar que agrega feeds
- [x] Tab "Importar lista": pegar lista, analizar, importar batch
- [x] Verificar que chips "Agrupar" aparecen en el header de feeds pendientes
- [x] Chips de liga y distancia filtran correctamente

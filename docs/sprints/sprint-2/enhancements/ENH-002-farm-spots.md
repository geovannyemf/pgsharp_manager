# ENH-002 — Farm Spots: tabla de zonas de farmeo

**Sprint:** 2
**Estado:** Completado
**Fecha:** 2026-07 (sesion sin fecha exacta registrada)

## Objetivo

Nueva seccion "Farm Spots" para gestionar zonas de farmeo de Pokemon GO: lista curada, spots personales, y exportar seleccion como Favoritos al .dat de PGSharp.

## Flujo principal

```
Cargar .dat -> Farm Spots muestra importados + curada + custom
           -> Usuario selecciona spots con estrella
           -> "Agregar a Favoritos" o "Reemplazar Favoritos"
           -> Exportar .dat con los nuevos favoritos
```

## Funcionalidades implementadas

| Feature | Descripcion |
|---------|-------------|
| Tabla con 3 secciones | Importados del .dat / Curados (curated) / Mis spots (custom) |
| Sort por columna | Name, TZ, Pais, Stops, Gyms, Spawn Rate |
| Busqueda | Filtra por nombre o pais |
| Expand/collapse filas | Toggle individual + "expandir todos" |
| Estrellas (bulk) | Marcar spots favoritos para exportar |
| Bulk actions | Agregar a Favs / Reemplazar Favs / Eliminar |
| CRUD custom | Agregar / Editar / Eliminar spots personales |
| Import JSON | Importar lista de spots en formato JSON |
| Curated loader | Carga spots recomendados desde `public/farm-spots.json` |
| Hora local | Muestra la hora actual segun timezone del spot |

## Archivos

| Archivo | Rol |
|---------|-----|
| `src/app/pages/farm-spots/farm-spots.component.ts` | Componente principal |
| `src/app/pages/farm-spots/farm-spots.component.html` | Template |
| `src/app/pages/farm-spots/farm-spots.component.css` | Estilos |
| `src/app/services/farm-spots.service.ts` | Curated loader, import JSON, utilidades TZ |
| `src/app/models/farm-spot.model.ts` | Modelos FarmSpot, FarmSpotMeta, SpotType |
| `public/farm-spots.json` | Dataset curado de spots recomendados |

## Notas

- `source: 'imported'` = spots que ya estaban como Favoritos en el .dat cargado
- `source: 'curated'` = cargados desde `farm-spots.json` (no se modifican)
- `source: 'custom'` = agregados manualmente por el usuario
- Los curated e imported nunca se eliminan via delete individual — solo los custom

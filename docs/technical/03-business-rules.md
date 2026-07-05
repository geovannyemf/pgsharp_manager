# Lógica y Reglas de Negocio

## Secciones del archivo .dat

El archivo `.dat` de PGSharp es binario pero contiene secciones JSON identificadas por claves de texto:

| Clave en .dat | Sección en la app | Modelo |
|---------------|-------------------|--------|
| `hlfavor` | Favoritos | `Fav[]` |
| `hlfeeds` | Feeds de Pokémon | `Feed[]` |
| `hlfeedsraid` | Raids | `Raid[]` |
| `hlfeedsquest` | Misiones | `Quest[]` |

**Regla crítica**: `hlfeeds` es prefijo de `hlfeedsraid` y `hlfeedsquest`. El parser siempre debe buscar las claves más largas primero para evitar colisiones.

---

## Feeds de Pokémon — Campos y significado

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | string | Nombre del filtro (libre) |
| `checkAll` | boolean | `true` = aplica a todos los pokémon; `false` = solo los de `pokemons[]` |
| `level` | number | Nivel mínimo (1–35) |
| `lvmax` | number | Nivel máximo; `36` = "35+" en PGSharp |
| `minIV` / `maxIV` | number 0-100 | Rango de IV% |
| `minatk/maxatk` | number 0-15 | Rango de ATK individual |
| `mindef/maxdef` | number 0-15 | Rango de DEF individual |
| `minsta/maxsta` | number 0-15 | Rango de STA individual |
| `attrMode` | number | `0` = AND de stats; `1` = modo PvP |
| `gender` | number | `0`=todos, `1`=macho, `2`=hembra, `3`=sin género |
| `form` | number | `0`=todas, `1`=normal, `2`=alolan, `3`=galarian, `4`=hisuian |
| `size` | number | `0`=todos, `1`=XXS, `2`=XS, `3`=XL, `4`=XXL |
| `onlyShiny` | boolean | Solo muestra shiny |
| `shiny` | boolean | Incluye shinies en resultados |
| `notif` | boolean | Activa notificaciones push |
| `distance` | number | Distancia en km; `0` = ilimitada |
| `priority` | number | `0`=por tiempo, `1`=por distancia |
| `pokemons` | number[] | IDs de pokémon a filtrar (vacío = `checkAll: true`) |
| `sortValue` / `sortDirection` | number | Ordenamiento interno de PGSharp |

---

## Raids — Campos

| Campo | Descripción |
|-------|-------------|
| `name` | Nombre del filtro |
| `levels` | Array de niveles de raid (ej: `[5,6]`) |
| `boost` | Filtro de clima boost |
| `ex` | Incluir raids EX |
| `team` | Equipo (0=todos, 1=Valor, 2=Mística, 3=Instinto) |
| `distance` | Distancia en km |
| `priority` | 0=tiempo, 1=distancia |

---

## Misiones (Quests) — Campos

| Campo | Descripción |
|-------|-------------|
| `r_type` | Tipo de recompensa; `12` = pokémon |
| `r_i` | ID del pokémon recompensa |
| `r_i2` | Cantidad/nivel de la recompensa |
| `name` | Nombre descriptivo (libre) |
| `distance` | Distancia en km |
| `priority` | 0=tiempo, 1=distancia |

---

## Favoritos — Campos

| Campo | Descripción |
|-------|-------------|
| `name` | Nombre de la ubicación |
| `lat` / `lng` | Coordenadas |
| `tz` | Timezone IANA (ej: `America/Mexico_City`) |

---

## Reglas de exportación

1. El `.dat` exportado **reemplaza** el JSON de cada sección en el archivo original, preservando todos los bytes binarios del resto del archivo.
2. Si una sección no existe en el `.dat` original, se omite en la exportación (no se inserta).
3. El orden de reemplazo es: `hlfeedsquest` → `hlfeedsraid` → `hlfavor` → `hlfeeds` (más largo primero) para evitar colisiones de offset al modificar el buffer.

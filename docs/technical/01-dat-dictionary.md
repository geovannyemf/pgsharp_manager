# Diccionario de Datos — PVP311004.dat

Contenido real extraído del archivo `public/PVP311004.dat`.

---

## Sección: `hlfeeds` — Feeds de Pokémon (8 elementos)

Filtros de aparición de pokémon salvaje. Equivale a "New Filter" en PGSharp.

### Campos del objeto Feed

| Campo | Tipo | Descripción | Valores posibles |
|-------|------|-------------|-----------------|
| `name` | string | Nombre del filtro | Libre |
| `checkAll` | boolean | Aplica a todos los pokémon | `true`=todos, `false`=solo los de `pokemons[]` |
| `level` | int | Nivel mínimo | 1–35 |
| `lvmax` | int | Nivel máximo | 1–36 (36 = "35+" en PGSharp) |
| `minIV` | int | IV% mínimo | 0–100 |
| `maxIV` | int | IV% máximo | 0–100 |
| `onlyShiny` | boolean | Solo mostrar shiny | `true`/`false` |
| `attrMode` | int | Modo de stats | `0`=AND normal, `1`=modo PvP |
| `minatk` | int | ATK individual mínimo | 0–15 |
| `maxatk` | int | ATK individual máximo | 0–15 |
| `mindef` | int | DEF individual mínimo | 0–15 |
| `maxdef` | int | DEF individual máximo | 0–15 |
| `minsta` | int | STA individual mínimo | 0–15 |
| `maxsta` | int | STA individual máximo | 0–15 |
| `gender` | int | Género | `0`=todos, `1`=macho, `2`=hembra, `3`=sin género |
| `form` | int | Forma regional | `0`=todas, `1`=normal, `2`=alolan, `3`=galarian, `4`=hisuian |
| `size` | int | Tamaño | `0`=todos, `1`=XXS, `2`=XS, `3`=XL, `4`=XXL |
| `notif` | boolean | Activar notificaciones | `true`/`false` |
| `distance` | int | Distancia en km | `0`=ilimitada |
| `priority` | int | Prioridad | `0`=por tiempo, `1`=por distancia |
| `pokemons` | int[] | IDs de pokémon (opcional) | Array de National Dex IDs |
| `sortValue` | int | Criterio de orden interno | 0–8 |
| `sortDirection` | int | Dirección de orden | `1`=asc, `-1`=desc |

### Datos actuales en PVP311004.dat

| # | name | level→lvmax | IV% | pokemons | distance |
|---|------|-------------|-----|----------|----------|
| 1 | Gimnasios 100 IV 35 LV | 35→35+ | 100–100 | 28 pokémon (66,67,131,68...) | ilimitada |
| 2 | Megas 100 IV 35 LV | 35→35+ | 100–100 | 96 pokémon | ilimitada |
| 3 | 2 km 100 IV 35 LV | 35→35+ | 100–100 | todos | 5 km |
| 4 | Lv 35 Iv 100 unlimited | 35→35+ | 100–100 | todos | ilimitada |
| 5 | Riolu 100 IV | 1→35+ | 100–100 | 448,256,257,447,255 | ilimitada |
| 6 | Mimikyu 100 IV | 1→35+ | 100–100 | 778 | ilimitada |
| 7 | Mimikyu pvp gl | 1→35+ | 91–100 | 778 | ilimitada |
| 8 | Mimikyu candy | 1→35+ | 0–100 | 778 | ilimitada |

---

## Sección: `hlfeedsraid` — Raids (3 elementos)

Filtros de incursiones (raids). Los niveles usan códigos internos de PGSharp.

### Campos del objeto Raid

| Campo | Tipo | Descripción | Valores posibles |
|-------|------|-------------|-----------------|
| `name` | string | Nombre del filtro | Libre |
| `levels` | int[] | Niveles de raid a filtrar | Códigos internos (ver tabla abajo) |
| `boost` | int | Filtro de clima boost | `0`=sin filtro, `1`=boosteado, `2`=no boosteado |
| `ex` | int | Incluir raids EX | `0`=no, `1`=sí |
| `team` | int | Filtro de equipo del gimnasio | `0`=todos, `1`=Valor, `2`=Mística, `3`=Instinto |
| `distance` | int | Distancia en km | `0`=ilimitada |
| `priority` | int | Prioridad | `0`=tiempo, `1`=distancia |
| `sortValue` | int | Criterio de orden | 0–N |
| `sortDirection` | int | Dirección de orden | `1`=asc, `-1`=desc |

### Códigos de niveles de raid

Observados en PVP311004.dat:

| Código | Significado probable |
|--------|---------------------|
| `1` | Nivel 1 |
| `3` | Nivel 3 |
| `5` | Nivel 5 (legendarios) |
| `6` | Mega raids |
| `51–56` | Variantes con boost / condiciones especiales |

### Datos actuales en PVP311004.dat

| # | name | levels | boost | distance |
|---|------|--------|-------|----------|
| 1 | Lv 5 Potenciados | [51,52,53,5,55,56] | 1 | ilimitada |
| 2 | Megas Potenciados | [51,52,53,6,55,56] | 1 | ilimitada |
| 3 | Todos Potenciados | [1,3,51,52,53,55,56] | 1 | ilimitada |

---

## Sección: `hlfeedsquest` — Investigaciones (10 elementos)

Filtros de recompensas de misiones de PokeStop.

### Campos del objeto Quest

| Campo | Tipo | Descripción | Valores posibles |
|-------|------|-------------|-----------------|
| `name` | string | Nombre descriptivo | Libre |
| `r_type` | int | Tipo de recompensa | `12`=pokémon (único observado) |
| `r_i` | int | ID del pokémon recompensa | National Dex ID |
| `r_i2` | int | Cantidad/nivel de la recompensa | `10` en todos los casos observados |
| `distance` | int | Distancia en km | 0–50+ |
| `priority` | int | Prioridad | `0`=tiempo |

### Datos actuales en PVP311004.dat

Todos son investigaciones de **Mega Energía** (pokémon de 10 km):

| # | name | r_i (pokémon) | distance |
|---|------|---------------|----------|
| 1 | Venuzaur 10 km | 3 (Venusaur) | 5 km |
| 2 | Charizard 10 km | 6 (Charizard) | 10 km |
| 3 | Blastoise 10 km | 9 (Blastoise) | 10 km |
| 4 | Victrivel 10 km | 15 | 10 km |
| 5 | Pidgeot 10 km | 18 (Pidgeot) | 10 km |
| 6 | Sceptille 10 km | 254 (Sceptile) | 10 km |
| 7 | Blaziquen 10 km | 257 (Blaziken) | 10 km |
| 8 | Swamper 10 km | 260 (Swampert) | 50 km |
| 9 | Aggron 10 km | 306 (Aggron) | 10 km |
| 10 | Electrode 10 km | 310 (Electrode) | 10 km |

> **Bug detectado**: "Venuzaur 10 km" aparecía erróneamente en la sección Feeds Pokémon de la app. Esta entrada pertenece a `hlfeedsquest`, no a `hlfeeds`. La causa es el problema de offsets texto vs bytes documentado en [dat-structure.md](dat-structure.md).

---

## Sección: `hlfavor` — Favoritos (14 elementos)

Ubicaciones guardadas para teletransportación.

### Campos del objeto Fav

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | string | Nombre de la ubicación |
| `lat` | float | Latitud |
| `lng` | float | Longitud |
| `tz` | string | Timezone IANA (ej: `America/Sao_Paulo`) |

### Datos actuales en PVP311004.dat

| # | name | lat | lng | timezone |
|---|------|-----|-----|----------|
| 1 | Brazil | -23.584411 | -46.657474 | America/Sao_Paulo |
| 2 | Old Montreal | 43.6426 | -79.3871 | America/Toronto |
| 3 | Puerto Madero Buenos Aires | -34.6118 | -58.3636 | America/Argentina/Buenos_Aires |
| 4 | Parque Forestal Santiago | -33.4372 | -70.6398 | America/Santiago |
| 5 | Bostob | 42.3551 | -71.0656 | America/New_York |
| 6 | Los Angeles | 34.053691 | -118.242766 | America/Los_Angeles |
| 7 | Honolulu | 21.2769 | -157.8294 | Pacific/Honolulu |
| 8 | Alaska | 61.2176 | -149.8997 | America/Anchorage |
| 9 | Taiti | -17.5355 | -149.5691 | Pacific/Tahiti |
| 10 | Dubai Mall y Burj Khalifa | 25.1972 | 55.2744 | Asia/Dubai |
| 11 | Dubai Marina | 25.0805 | 55.1406 | Asia/Dubai |
| 12 | Yas Island Gyms | 24.4877 | 54.6077 | Asia/Dubai |
| 13 | Marina Mall Gyms Nidos | 24.4746 | 54.3219 | Asia/Dubai |
| 14 | Saddar Town Gyms | 24.8546 | 67.0107 | Asia/Karachi |

---

## Resumen del archivo PVP311004.dat

| Métrica | Valor |
|---------|-------|
| Tamaño total | 62,532 bytes |
| Secciones JSON | 4 |
| Total elementos | 35 (3 raids + 14 favs + 10 quests + 8 feeds) |
| Bytes de datos JSON | ~5,223 bytes (~8.3% del archivo) |
| Bytes de sistema PGSharp | ~57,309 bytes (~91.7% del archivo) |

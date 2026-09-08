# AUDIT -- Mobile Epic US-041/044 (Sprint 6)

Llenar manualmente durante la revision en browser tras implementar cada US.
Estado: ✅ OK | ❌ Falla | ⚠️ Parcial | - Pendiente

---

## US-042 -- Raids mobile

| Criterio | Estado | Notas |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.raids-list` container | - | |
| `.raid-item` fila con dot + info + acciones | - | |
| `.raid-lvl-dot.t1` verde `#00e676` | - | |
| `.raid-lvl-dot.t3` azul `#0099ff` | - | |
| `.raid-lvl-dot.t5` rojo `#ef4444` | - | |
| `.raid-lvl-dot.mega` purpura `#a855f7` | - | |
| `.raid-lvl-dot.mix` gris (multiples niveles) | - | |
| Niveles como tags en `.raid-meta` | - | |
| Boost visible (tag verde / gris) | - | |
| Ex Gym visible (tag naranja / gris) | - | |
| Distancia visible o "Libre" | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton "+ Nuevo raid" abre modal | - | |
| Boton "Pegar JSON" abre modal | - | |
| Stat row (raids / con boost / ex gym) | - | |
| Zero regresion desktop (tabla intacta) | - | |

---

## US-043 -- Misiones mobile

| Criterio | Estado | Notas |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.quests-list` container | - | |
| `.quest-item` fila con badge + info + acciones | - | |
| `.quest-pkmn-badge` muestra `#r_i` del pokemon | - | |
| `.quest-name` nombre con ellipsis | - | |
| Distancia visible o "Libre" | - | |
| Prioridad visible en `.quest-meta-lbl` | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton "+ Nueva mision" abre modal | - | |
| Boton "Pegar JSON" abre modal | - | |
| Stat row (misiones / con dist / alta prio) | - | |
| Zero regresion desktop | - | |

---

## US-041 -- Favoritos mobile

| Criterio | Estado | Notas |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.fav-list` container | - | |
| `.fav-card::before` franja lateral 3px | - | |
| Franja NA (America/...) = azul `var(--accent2)` | - | |
| Franja LA (SA/Argentina/Chile) = verde `var(--accent)` | - | |
| Franja EU (Europe/...) = naranja `var(--warn)` | - | |
| Franja AS (Asia/...) = purpura `#a855f7` | - | |
| Franja OC (Australia/Pacific) = amarillo `#f59e0b` | - | |
| `.fav-num` indice visible | - | |
| `.fav-name` nombre con ellipsis | - | |
| `.fav-coords` lat + lng en Space Mono | - | |
| `.fav-tz` zona horaria como tag | - | |
| Botones editar + eliminar en cada fila | - | |
| Search input filtra igual que desktop | - | |
| Boton "+ Agregar" abre modal | - | |
| Boton "Pegar JSON" abre modal | - | |
| Stat row (total / zonas / regiones) | - | |
| Zero regresion desktop | - | |

---

## US-044 -- Farm Spots mobile

| Criterio | Estado | Notas |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.farmspot-list` container | - | |
| `.farmspot-item` fila con dot + info + acciones | - | |
| `.farmspot-name` nombre con ellipsis | - | |
| `.farmspot-coords` lat + lng en Space Mono | - | |
| `.pkmn-chip` por cada pokemon del spot (si campo existe) | - | |
| Seccion labels (Recomendados / Mis spots / Importados) | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton editar abre modal con todos los campos | - | |
| Modal incluye stops / gyms / spawnRate | - | |
| Search filtra por nombre y pais | - | |
| Boton "+ Agregar spot" abre modal | - | |
| Sort por columnas omitido en mobile | - | |
| `allExpanded`/`expandedRows` ignorados en mobile | - | |
| Zero regresion desktop | - | |

---

## Resumen (llenar al cerrar)

| US | ✅ OK | ⚠️ Parcial | ❌ Falla | Estado |
|---|---|---|---|---|
| US-042 Raids | - | - | - | Pendiente |
| US-043 Misiones | - | - | - | Pendiente |
| US-041 Favoritos | - | - | - | Pendiente |
| US-044 Farm Spots | - | - | - | Pendiente |

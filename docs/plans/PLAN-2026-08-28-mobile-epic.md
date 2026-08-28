# PLAN-2026-08-28 -- Mobile Epic v2 (pantallas restantes)

**Fecha:** 2026-08-28
**Sprint objetivo:** Sprint 6 (o siguiente disponible)
**Mockup:** `docs/mockups/prototypes/02-mobile-epic.html`
**Referencia:** `PLAN-2026-08-20-mobile-responsive.md` (patron establecido)

---

## Objetivo

Completar la migracion mobile de las pantallas que no fueron cubiertas en Sprint 5.
Las pantallas de Validacion, Raw JSON e Importar JSON quedan excluidas del alcance mobile
(se acceden desde desktop o no son criticas en mobile).

---

## Pantallas en alcance

| US | Pantalla | Ruta | Complejidad |
|---|---|---|---|
| US-041 | Favoritos -- tabla -> cards mobile | `/favs` | Media |
| US-042 | Raids -- tabla -> lista mobile | `/raids` | Baja |
| US-043 | Misiones -- tabla -> lista mobile | `/quests` | Baja |
| US-044 | Farm Spots -- tabla -> lista mobile | `/farm-spots` | Media |

**Total estimado:** 10 story points

---

## Patron de implementacion (identico al Sprint 5)

- `@if (isMobile())` en template -- bifurca tabla desktop / lista mobile
- `BreakpointObserver` CDK con `'(max-width: 768px)'` -- ya disponible via `AppComponent`
- `@media (max-width: 768px)` para CSS mobile -- zero impacto desktop
- Modales existentes (`app-modal`) se reusan sin cambios -- funcionan en ambos modos

---

## Clases CSS nuevas (agregar al CSS del componente)

| US | Clases nuevas |
|---|---|
| US-041 | `.fav-list`, `.fav-card`, `.fav-card::before`, `.fav-num`, `.fav-info`, `.fav-name`, `.fav-coords`, `.fav-tz`, `.fav-actions` |
| US-042 | `.raids-list`, `.raid-item`, `.raid-lvl-dot`, `.raid-lvl-dot.t1/t3/t5/mega/mix`, `.raid-info`, `.raid-name`, `.raid-meta`, `.raid-actions` |
| US-043 | `.quests-list`, `.quest-item`, `.quest-pkmn-badge`, `.quest-info`, `.quest-name`, `.quest-meta`, `.quest-meta-lbl`, `.quest-actions` |
| US-044 | `.farmspot-list`, `.farmspot-item`, `.farmspot-dot`, `.farmspot-info`, `.farmspot-name`, `.farmspot-coords`, `.farmspot-pkmn`, `.pkmn-chip` |

## Clases compartidas a reutilizar (ya en styles.css o componentes existentes)

| Clase | Origen |
|---|---|
| `.stat-row` / `.stat-cell` / `.stat-val` / `.stat-lbl` | Agregar a `styles.css` -- compartida entre US-041/042/043 |
| `.action-bar` / `.search-input` | Agregar a `styles.css` -- patron compartido |
| `.da-btn.ghost` / `.da-btn.primary` / `.da-btn.danger` / `.da-btn.sm` | Ya en `styles.css` (Sprint 5) |
| `.tag.tag-gray/blue/green/warn` | Ya en `styles.css` |

---

## Elemento nuevo justificado

`.raid-lvl-dot.t1/t3/t5/mega` -- dot cuadrado con color semantico por nivel de raid.
No existe este patron. Justificado porque T1/T3/T5/Mega tienen significado semantico propio
que requiere diferenciacion visual inmediata.
Colores: T1=`#00e676` / T3=`#0099ff` / T5=`#ef4444` / Mega=`#a855f7`

---

## Patron de franja lateral (reusar de US-034)

Favoritos usa `::before` con `--card-rc` (region color) igual que `--card-lc` en poke-cards.
Color por region: NA=`var(--accent2)` / LA=`var(--accent)` / EU=`var(--warn)` / AS=`#a855f7` / OC=`#f59e0b`
La region se deriva de la zona horaria del favorito.

---

## Riesgos

| Riesgo | Mitigacion |
|---|---|
| Farm Spots tiene sort por columnas -- no aplica en mobile | Omitir sort en mobile; busqueda por nombre se conserva |
| Farm Spots tiene `allExpanded` / `expandedRows` -- logica compleja | En mobile no hay expand; la info secundaria (stops/gyms/spawnRate) va en el modal de edicion existente |
| Modales con formularios amplios en pantalla pequena | `app-modal` ya tiene scroll interno -- no requiere cambios |

---

## Orden de implementacion recomendado

1. **US-042 Raids** -- mas simple, establece el patron `.raid-item` para US-043
2. **US-043 Misiones** -- identico a raids, copy-paste del patron
3. **US-041 Favoritos** -- requiere logica de color por region derivada de `tz`
4. **US-044 Farm Spots** -- mas complejo por `FarmSpotsService` y estados de expand

---

## Checklist de auditoria por US

Llenar despues de implementar cada US. Ver detalle en `docs/sprints/sprint-6/AUDIT-mobile-epic.md` (generar al cerrar sprint).

### US-041 -- Favoritos

| Requisito | Estado | Evidencia |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.fav-list` container | - | |
| `.fav-card::before` franja por region | - | |
| Franja NA=azul / LA=verde / EU=naranja / AS=purpura / OC=amarillo | - | |
| `.fav-num` indice visible | - | |
| `.fav-name` nombre con ellipsis | - | |
| `.fav-coords` lat + lng en Space Mono | - | |
| `.fav-tz` tag zona horaria | - | |
| Botones editar + eliminar en cada fila | - | |
| Search input funcional en mobile | - | |
| Boton "+ Agregar" abre modal existente | - | |
| Boton "Pegar JSON" abre modal existente | - | |
| Stats row (total puntos / zonas / regiones) visible | - | |
| `isMobile` via `BreakpointObserver` | - | |
| Zero regresion en desktop | - | |

### US-042 -- Raids

| Requisito | Estado | Evidencia |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.raids-list` container | - | |
| `.raid-item` fila con dot + info + acciones | - | |
| `.raid-lvl-dot` color correcto segun nivel dominante | - | |
| `.raid-lvl-dot.t1` verde `#00e676` | - | |
| `.raid-lvl-dot.t3` azul `#0099ff` | - | |
| `.raid-lvl-dot.t5` rojo `#ef4444` | - | |
| `.raid-lvl-dot.mega` purpura `#a855f7` | - | |
| `.raid-lvl-dot.mix` gris (multiples niveles) | - | |
| Niveles como tags en `.raid-meta` | - | |
| Boost visible (tag verde / gris) | - | |
| Ex Gym visible (tag naranja / gris) | - | |
| Distancia visible (tag gris o "Libre") | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton "+ Nuevo raid" abre modal existente | - | |
| Boton "Pegar JSON" abre modal existente | - | |
| Stats row (feeds / con boost / ex gym) | - | |
| Zero regresion en desktop | - | |

### US-043 -- Misiones

| Requisito | Estado | Evidencia |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.quests-list` container | - | |
| `.quest-item` fila con badge + info + acciones | - | |
| `.quest-pkmn-badge` muestra `#r_i` del pokemon recompensa | - | |
| `.quest-name` nombre con ellipsis | - | |
| Distancia visible (tag o "Libre") | - | |
| Prioridad visible en `.quest-meta-lbl` | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton "+ Nueva mision" abre modal existente | - | |
| Boton "Pegar JSON" abre modal existente | - | |
| Stats row (misiones / con dist / alta prio) | - | |
| Zero regresion en desktop | - | |

### US-044 -- Farm Spots

| Requisito | Estado | Evidencia |
|---|---|---|
| `@if (isMobile())` bifurca tabla / lista | - | |
| `.farmspot-list` container | - | |
| `.farmspot-item` fila con dot + info + pkmn chips + acciones | - | |
| `.farmspot-name` nombre con ellipsis | - | |
| `.farmspot-coords` lat + lng en Space Mono | - | |
| `.pkmn-chip` por cada pokemon del spot | - | |
| Botones editar + eliminar en cada fila | - | |
| Boton editar abre modal existente con todos los campos (incl. stops/gyms/spawnRate) | - | |
| Search funcional en mobile | - | |
| Sort omitido en mobile (no critico) | - | |
| Boton "+ Agregar spot" abre modal existente | - | |
| `allExpanded` / `expandedRows` no aplican en mobile -- ignorados | - | |
| Zero regresion en desktop | - | |

---

## Resumen de auditoria (llenar al cerrar)

| US | Cumple | Parcial | Falta |
|---|---|---|---|
| US-041 Favoritos | - | - | - |
| US-042 Raids | - | - | - |
| US-043 Misiones | - | - | - |
| US-044 Farm Spots | - | - | - |
| **TOTAL** | - | - | - |

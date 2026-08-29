# Backlog — Requerimientos y User Stories

## Épicas

### EP-01 Gestión del archivo .dat
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-01 | Como usuario, quiero cargar mi `.dat` actual para que el manager extraiga toda mi configuración existente | Alta |
| US-02 | Como usuario, quiero exportar un `.dat` con mis cambios para subirlo a PGSharp | Alta |
| US-03 | Como usuario, quiero que mi configuración persista entre sesiones sin tener que recargar el `.dat` cada vez | Alta |

### EP-02 Favoritos
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-04 | Como usuario, quiero ver la lista de mis ubicaciones favoritas | Alta |
| US-05 | Como usuario, quiero agregar, editar y eliminar ubicaciones favoritas | Alta |
| US-06 | Como usuario, quiero importar un listado de ciudades desde JSON externo | Media |
| US-07 | Como usuario, quiero tener acceso a un set de 50 ciudades top globales con un clic | Baja |

### EP-03 Feeds de Pokémon
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-08 | Como usuario, quiero ver todos mis filtros de aparición de pokémon | Alta |
| US-09 | Como usuario, quiero crear un nuevo filtro con nombre, IV%, nivel, stats, distancia y pokémons específicos | Alta |
| US-10 | Como usuario, quiero seleccionar pokémons por nombre con autocompletado (no solo por ID) | Alta |
| US-11 | Como usuario, quiero editar y eliminar filtros existentes | Alta |
| US-12 | Como usuario, quiero usar plantillas rápidas (100IV todos, PvP GL, Gimnasios) | Media |

### EP-04 Raids
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-13 | Como usuario, quiero ver y gestionar mis filtros de raids | Alta |
| US-14 | Como usuario, quiero configurar nivel de raid, boost, ex, equipo y distancia | Alta |

### EP-05 Misiones (Quests)
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-15 | Como usuario, quiero ver y gestionar mis filtros de misiones de PokeStop | Alta |
| US-16 | Como usuario, quiero configurar el pokémon recompensa (por ID) y distancia | Alta |

### EP-07 Farm Spots
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-016 | Como usuario, quiero ver una lista curada de los mejores lugares para farmear (gyms, nidos, raids, stops) | Alta |
| US-017 | Como usuario, quiero agregar mis propios spots manualmente o via importacion JSON | Alta |
| US-018 | Como usuario, quiero seleccionar spots y agregarlos a Favoritos para exportarlos al .dat de PGSharp | Alta |
| US-019 | Como usuario, quiero ver metadata de cada spot (stops, gyms, spawn rate, comunidad, hora pico, hora local) solo dentro de la app | Media |

### EP-06 Herramientas
| ID | User Story | Prioridad |
|----|-----------|-----------|
| US-17 | Como usuario, quiero ver el JSON raw de mi configuración actual para copiarlo a una IA | Media |
| US-18 | Como usuario, quiero importar listas externas de favoritos o feeds en formato JSON | Media |

## Bugs conocidos (pendientes)

| ID | Descripción | Estado |
|----|-------------|--------|
| BUG-01 | El parser del `.dat` puede confundir sección `hlfeeds` con `hlfeedsquest`/`hlfeedsraid` cuando la key es prefijo de otra | Pendiente |
| BUG-02 | `rawDat` no se persiste en localStorage — al recargar la página se pierde y no se puede exportar | Pendiente |

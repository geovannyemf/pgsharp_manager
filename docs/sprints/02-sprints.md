# Control de Avance — Sprint

## Estado general

| Módulo | Completado | En progreso | Pendiente |
|--------|-----------|-------------|-----------|
| Carga/Exportación .dat | ✅ | — | BUG-01, BUG-02 |
| Favoritos | ✅ | — | — |
| Feeds Pokémon | ✅ UI | — | BUG-01 (datos mezclados) |
| Raids | ✅ | — | — |
| Misiones | ✅ | — | — |
| Importar JSON | ✅ | — | — |
| JSON Raw | ✅ | — | — |
| PVP Generator | ✅ | — | — |
| Farm Spots | — | diseno ✅ | US-016 a US-019 |
| Persistencia rawDat | — | — | BUG-02 |

---

## Sprint actual

### Objetivo
Estabilizar el parseo del `.dat` y garantizar que cada sección (feeds, raids, quests) se lea correctamente sin mezclar datos entre secciones.

### Tareas

| ID | Tarea | Estado |
|----|-------|--------|
| T-01 | Investigar estructura real del `.dat` de PGSharp (keys exactas, formato binario) | Pendiente |
| T-02 | Crear página de diagnóstico que muestre qué keys encontró el parser y qué parseó por sección | Pendiente |
| T-03 | Corregir BUG-01: parser mezcla feeds con quests/raids | Pendiente |
| T-04 | Corregir BUG-02: persistir rawDat en localStorage entre sesiones | Pendiente |

### Decisión de enfoque
Antes de corregir el parseo se necesita evidencia del archivo `.dat` real. La estrategia es añadir una **página de diagnóstico** que muestre el output crudo del parser para identificar qué está leyendo en cada sección antes de escribir código.

---

## Historial de sprints

### Sprint 0 — Setup inicial
- Estructura Angular Signals, routing, state service
- CRUD completo de favs, feeds, raids, quests
- Carga y exportación de `.dat`
- Pokemon picker con autocompletado por nombre
- Persistencia en localStorage (favs/feeds/raids/quests)
- Plantillas rápidas de feeds
- JSON Raw viewer

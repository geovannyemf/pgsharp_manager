# ROADMAP — PGSharp Manager

Vision a largo plazo del proyecto.

---

## Estado actual

| Sprint | Tema | Estado |
|--------|------|--------|
| Sprint 0 | Core parser .dat, UI basica, CRUD feeds/raids/quests | ✅ Completado |
| Sprint 1 | PVP Generator — skeleton, mock data, tabla reactiva | ✅ Completado |
| Sprint 2 | PVP Generator — API real, IVs rank 1, Add to Feeds verificado | ✅ Completado |
| Sprint 3 | Performance, cache, persistencia rankings | Proximo |

---

## Sprint 3 — Objetivos propuestos

- **Cache gamemaster.json** — `PvpLevelService` descarga el archivo N veces por request (una por pokemon en el `Promise.all`). Necesita cache compartido que persista entre todas las llamadas del mismo ciclo.
- **Persistencia de rankings** — guardar en localStorage los rankings obtenidos para no re-fetchear al volver a la pagina.
- **UX mejoras** — indicador de progreso por pokemon mientras se calculan IVs, no solo por liga.

---

## Fase futura (Sprint 4+)

Siguiendo el mismo patron Fetch → Transform → Preview → Export:

- **Top Defenders** — mejores para defender gimnasios
- **Mega Evolutions** — evoluciones mega con bonus
- **Raids** — contadores para raids activos
- **Top Attackers** — atacantes generales PvE

---

**Ultima actualizacion:** 2026-06-13
**Rama activa:** feature/pvp-generator-sprint-1

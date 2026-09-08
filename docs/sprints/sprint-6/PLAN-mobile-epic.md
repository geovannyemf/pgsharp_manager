# Plan -- Mobile Epic US-041/044 (Sprint 6)

**Branch:** `feature/pvp-inventory`
**Mockup:** `docs/mockups/09-mobile-us041-044.html` (interactivo, web + mobile + modal)
**Auditoria:** `docs/sprints/sprint-6/AUDIT-mobile-epic.md`

---

## Como vamos a trabajar

Una US a la vez, en orden de complejidad ascendente.
Cada US: implementar -> verificar en browser -> marcar checks en AUDIT -> commit -> siguiente.

---

## Orden

| # | US | Pantalla | SP |
|---|---|---|---|
| 1 | US-042 | Raids | 2 |
| 2 | US-043 | Misiones | 2 |
| 3 | US-041 | Favoritos | 3 |
| 4 | US-044 | Farm Spots | 3 |

**Total:** 10 SP

---

## Patron de implementacion (identico en las 4)

1. Agregar `isMobile` signal via `BreakpointObserver('(max-width: 768px)')` al componente
2. Bifurcar template con `@if (isMobile())` -- tabla desktop / lista mobile
3. CSS mobile dentro de `@media (max-width: 768px)` -- zero impacto desktop
4. Modales existentes (`app-modal`) sin cambios

## Clases compartidas a agregar en `styles.css` (una vez, antes de US-042)

- `.stat-row` / `.stat-cell` / `.stat-val` / `.stat-lbl` -- ya pueden existir, verificar antes
- `.action-bar` / `.search-input` -- patron compartido

---

## Cierre

Al terminar las 4 US: completar resumen en `AUDIT-mobile-epic.md` y cerrar sprint 6.

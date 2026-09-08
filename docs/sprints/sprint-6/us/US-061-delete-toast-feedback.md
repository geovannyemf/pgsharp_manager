# US-061 -- Delete Toast: Feedback de Eliminacion con Deshacer

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** US-060

---

## User Story

> As a user, when I delete one or more feeds, I want a toast notification with an "Undo" option so that I can recover from accidental deletions without a confirmation modal.

---

## Problem

Actualmente el delete muestra un `confirm()` bloqueante (modal nativo del browser). Es lento, interrumpe el flujo y no permite recuperar el item eliminado. El mockup 06 define un patron de toast no bloqueante con accion de deshacer.

---

## Acceptance Criteria

- [ ] Al eliminar un feed (individual o bulk), aparece un toast en la parte inferior con: texto "N filtro(s) eliminado(s)" + boton "Deshacer"
- [ ] El toast desaparece automaticamente despues de 5 segundos
- [ ] Si el usuario presiona "Deshacer" antes de 5s, el item/items son restaurados en su posicion original
- [ ] El item eliminado se muestra como ghost (opacidad .25) durante los 5s antes de desaparecer definitivamente
- [ ] No hay `confirm()` bloqueante -- la eliminacion es inmediata con undo como escape
- [ ] El toast usa el estilo del sistema: `--surface`, `--border`, `--danger` para el boton Deshacer
- [ ] En mobile el toast aparece encima del bottom-nav (`bottom: calc(56px + 12px)`)

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/feeds.component.ts` | Reemplazar `confirm()` por logica ghost + undo timer |
| `src/app/services/notif.service.ts` | Extender para soportar accion callback en toast |

---

## Design Reference

- `docs/mockups/06-toast-delete-feedback.html`

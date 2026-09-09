# US-061 -- Delete Toast: Feedback de Eliminacion con Deshacer

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-060

---

## User Story

> As a user, when I delete one or more feeds, I want a toast notification with an "Undo" option so that I can recover from accidental deletions without a confirmation modal.

---

## Problem

Actualmente el delete muestra un `confirm()` bloqueante (modal nativo del browser). Es lento, interrumpe el flujo y no permite recuperar el item eliminado. El mockup 06 define un patron de toast no bloqueante con accion de deshacer.

---

## Acceptance Criteria

- [x] Al eliminar un feed (individual o bulk), aparece un toast con boton "Deshacer"
- [x] El toast desaparece automaticamente (3.2s via notif.service timer)
- [x] Si el usuario presiona "Deshacer", el item/items son restaurados via callback
- [ ] El item eliminado se muestra como ghost (opacidad .25) -- fuera de scope (simplificacion)
- [x] No hay `confirm()` bloqueante -- eliminacion inmediata con undo como escape
- [x] El toast usa el estilo del sistema existente (notif-delete)
- [x] En mobile el toast aparece encima del bottom-nav (estilos existentes en notif.component)

---

## Files to Modify

| File | Action |
|---|---|
| `src/app/pages/feeds.component.ts` | Reemplazar `confirm()` por logica ghost + undo timer |
| `src/app/services/notif.service.ts` | Extender para soportar accion callback en toast |

---

## Design Reference

- `docs/mockups/06-toast-delete-feedback.html`

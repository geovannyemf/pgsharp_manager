# US-074 -- Extraer app-toolbar y app-tb-group como componentes compartidos

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Pending
**Dependencies:** --

---

## User Story

> Como desarrollador, quiero componentes `app-toolbar` y `app-tb-group` reutilizables,
> para que el patron toolbar/grupos no este duplicado entre manual-search y pvp-generator.

---

## Problem

El bloque `.inv-toolbar` > `.tb-grp` > `.tb-rail` esta copiado en `manual-search`
(4 grupos) y `pvp-generator` (3-4 grupos). Son estructuralmente identicos pero
cada pagina define sus propios chips. Un cambio de layout o espaciado requiere
modificar ambos archivos.

---

## Acceptance Criteria

- [ ] AC-01: `app-toolbar` standalone en `src/app/shared/toolbar/toolbar.component.ts`
- [ ] AC-02: `app-tb-group` standalone en `src/app/shared/toolbar/tb-group.component.ts`
- [ ] AC-03: Ambos usan `ng-content` sin logica interna
- [ ] AC-04: `manual-search` migrado (4 grupos: Agrupar, Ordenar, Filtrar, Nombrar)
- [ ] AC-05: `pvp-generator` migrado (3-4 grupos)
- [ ] AC-06: Divisores generados automaticamente via CSS entre grupos (`app-tb-group + app-tb-group`)
- [ ] AC-07: Scroll horizontal funcional en mobile

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/shared/toolbar/toolbar.component.ts` | Crear |
| `src/app/shared/toolbar/tb-group.component.ts` | Crear |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Migrar toolbar L1060-1112 |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Migrar toolbar global |

---

## Notes

- `app-toolbar`: wrapper puro, sin inputs ni outputs
- `app-tb-group`: unico input `label: string`
- Reutiliza CSS existente: `.inv-toolbar`, `.tb-grp`, `.tb-grp-lbl`, `.tb-rail`, `.inv-toolbar-divider`
- Spec: `docs/specs/SPEC-2026-11-26-app-toolbar-tb-group.md`

# US-038 -- Feed Name Format Selector

**Sprint:** 5
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-036 (busqueda manual mobile)

---

## User Story

> As a player, I want to choose the format of the feed name before adding them, so that I can identify each feed quickly in a long list.

---

## Problem

Cuando el usuario genera muchos feeds (10+), los nombres son dificiles de distinguir si tienen criterios similares (ej: varios GL sin rank). Ademas, no existe un identificador unico por feed, lo que impide referenciarlos individualmente.

---

## Acceptance Criteria

- [x] El panel de formato aparece entre la barra de conteo y la barra de agrupacion en PVP Generator
- [x] El usuario puede elegir uno de 4 formatos: Corto, Con rank, Con km, Completo
- [x] El formato seleccionado se refleja en los nombres de la lista preview en tiempo real
- [x] Default: Completo (comportamiento actual)
- [x] Cada feed recibe un ID secuencial global `#NN` (dos digitos con cero a la izquierda hasta 99, sin cero desde 100)
- [x] El `#NN` es inmutable -- no forma parte del selector de formato, siempre aparece
- [x] El ID se muestra en color `--accent2` (azul) para diferenciarlo visualmente del nombre
- [x] El contador secuencial es global por lista generada (se resetea al limpiar la lista, no persiste entre sesiones)

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Agregar signal `selectedFormat` |
| `src/app/pages/pvp-generator/pvp-generator.component.html` | Agregar `.format-panel` con 4 opciones radio antes del group-bar |
| `src/app/pages/pvp-generator/pvp-generator.component.css` | Agregar estilos `.format-panel`, `.format-opt`, `.radio-dot`, `.opt-id` |
| `src/app/services/pvp-generator/pvp-exporter.service.ts` | Modificar `formatFeedName` / `formatFeedNameGrouped` para aceptar formato y agregar `#NN` |
| `src/app/pages/pvp-generator/manual-search.component.ts` | Propagar `selectedFormat` a `addToFeeds()` — usa `row.label` como nombre |

---

## Notes

- Mockup aprobado: `docs/mockups/02-feed-name-format.md`
- Artifact: https://claude.ai/code/artifact/d90a931b-bba6-488f-b410-b5b4aa95e6db
- El ID `#NN` va siempre al final, sin importar el formato elegido
- El color del ID es `--accent2` (#0099ff) para distinguirlo del nombre
- Radio buttons (no dropdown) porque son 4 opciones que el usuario necesita comparar visualmente
- Si el contador supera 99: `#100` sin padding
- Formato Completo y Con km usan notacion compacta `U/MX` (dist/nivel fusionados). Fix aplicado en `manual-search.component.ts` `distSuffix()` -- `applyFormat` ya incluye distancia en `default`, `distSuffix` solo agrega `/nivel`.

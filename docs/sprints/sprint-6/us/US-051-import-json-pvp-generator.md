# US-051 -- Importar JSON en PVP Generator

**Sprint:** 6
**Story Points:** 2
**Priority:** Medium
**Status:** Done
**Dependencies:** US-045

---

## User Story

> Como usuario, quiero poder importar un JSON en el PVP Generator, para cargar builds o listas previamente exportadas sin tener que reconfigurarlo todo de nuevo.

---

## Problem

El PVP Generator ya permite exportar resultados como JSON. Sin embargo, no hay forma de importar ese JSON de vuelta -- el usuario tiene que reconfigurar manualmente cada vez. Ademas, la pagina `/import` que servia como punto central de importacion va a ser eliminada (US-050), por lo que cada tab debe ser autosuficiente.

---

## Acceptance Criteria

- [x] Existe un boton "Importar JSON" visible en la UI del PVP Generator
- [x] Al pulsar, se abre un modal/panel con un textarea para pegar el JSON
- [x] El usuario puede elegir: reemplazar todo o agregar a lo existente
- [x] Si el JSON es invalido, se muestra error sin romper el estado actual
- [x] Si el JSON es valido, se carga el contenido y se muestra notificacion de exito
- [x] El estado actual del generator (ligas, configuracion) no se pierde al abrir el panel

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Agregar boton + modal de importar JSON |

---

## Notes

- Tomar como referencia el patron de `openPaste` / `doPaste` que ya usan favs, feeds, raids y quests.
- El formato JSON a importar debe ser el mismo que exporta el generator (array de builds/rankings).
- Modal debe seguir el patron de `app-modal` ya usado en la app.

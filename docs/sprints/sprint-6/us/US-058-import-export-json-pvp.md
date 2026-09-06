# US-058 -- Import / Export JSON en vistas PVP

**Sprint:** 6
**Story Points:** 3
**Priority:** Medium
**Status:** Done
**Dependencies:** US-051, US-045

---

## User Story

> Como usuario, quiero importar y exportar JSON directamente desde Busqueda Manual, Inventario y Generador de Ligas, para mover datos entre dispositivos o sesiones sin reconfiguracion manual.

---

## Problem

Las vistas PVP no tienen forma directa de volcar ni cargar su estado como JSON. El patron ya existe en Feeds/Favs/Raids/Quests pero no fue extendido al modulo PVP.

---

## Acceptance Criteria

### Busqueda Manual
- [x] Boton "Import JSON" abre modal con textarea y opciones Reemplazar / Agregar / Cancelar
- [x] Boton "Export JSON" descarga el array de `ManualFeed[]` actual como `.json`
- [x] JSON invalido muestra notif error sin tocar el estado
- [x] JSON valido muestra notif exito con conteo de registros cargados

### Inventario
- [x] Boton "Import JSON" abre modal con textarea (esquema `Record<string, PvpInventoryEntry>`)
- [x] Boton "Export JSON" descarga el objeto Record actual como `.json`
- [x] JSON invalido o no-objeto muestra notif error
- [x] JSON valido muestra notif exito

### Generador de Ligas
- [x] Boton "Import JSON" abre modal con textarea (array de resultados/builds)
- [x] Boton "Export JSON" descarga el estado actual visible como `.json`
- [x] JSON invalido muestra notif error
- [x] JSON valido muestra notif exito

### General
- [x] Botones usan clase `.btn` neutro (mismo estilo que Feeds)
- [x] Modal sigue el patron `app-modal` existente con `pasteOpen` signal
- [x] Export usa `JSON.stringify(data, null, 2)` + `Blob` + anchor click

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/manual-search.component.ts` | Agregar `pasteOpen` signal + `openPaste` + `doPaste` + `doExport` + botones en toolbar |
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Idem -- esquema Record |
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Idem -- para tab Generador de Ligas |

---

## Notes

- Patron de referencia: `openPaste` / `doPaste` en `feeds.component.ts` y `favs.component.ts`
- Export: `const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nombre.json'; a.click()`
- Inventario: validar con `typeof parsed === 'object' && !Array.isArray(parsed)` en lugar de `Array.isArray`
- Manual Search: validar con `Array.isArray` -- mismo que Feeds
- Generador de Ligas: exportar resultados visibles; validar array
- Mockup aprobado: `docs/mockups/prototypes/` (ver sesion actual)

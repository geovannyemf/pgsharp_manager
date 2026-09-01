# US-046 -- PVP Inventory Add via Search

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Done
**Dependencies:** US-045, US-037 (evo-import-selector), US-039 (discriminant prefixes)

---

## User Story

> As a user, I want to search for a pokemon and select one or more leagues (GL/UL/ML) to add it to my inventory, so that I can keep track of which pokemon I already have ready for PVP.

---

## Problem

El usuario necesita registrar manualmente sus pokemon PVP listos. La busqueda es identica al autocomplete existente en ManualSearch pero el destino es el inventario (localStorage), no un feed.

---

## Acceptance Criteria

- [x] Flujo de alta inline (sin modal): textarea con autocomplete de ultimo token + chips de liga siempre visibles
- [x] Textarea acepta nombres separados por coma; autocomplete activo sobre el ultimo token (ej: "Meta" sugiere Metagross, Metang)
- [x] Navegacion del dropdown con flechas arriba/abajo, Enter/Tab confirma y agrega `, ` automaticamente
- [x] Chips GL / UL / ML multiselect; GL seleccionado por defecto; minimo 1 requerido (no se puede deseleccionar el ultimo)
- [x] Al confirmar, cada par `dexNumber_liga` reconocido se guarda en localStorage via Signal; duplicados omitidos automaticamente
- [x] Estado inicial (inventario vacio) muestra pantalla empty-state
- [x] Los chips GL/UL/ML son los 3 fijos: GL = great, UL = ultra, ML = master

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-inventory/pvp-inventory.component.ts` | Crear componente nuevo |
| `src/app/pages/pvp-inventory/pvp-inventory.component.html` | Template: busqueda + chips + empty state |
| `src/app/services/pvp-generator/pvp-inventory.service.ts` | Crear servicio: Signal + localStorage `inventario[dex_liga]` |
| `src/app/pages/pvp-generator/shared.css` | `.owned-tag`, `.liga-chip` si no existen |

---

## Notes

- Modelo de datos: `inventario[dexNumber_liga] = { name: string, timestamp: number }`
  - Ejemplo: `057_GL`, `108_UL`
- Clave compuesta evita duplicados por diseno
- Reusar `.liga-badge.gl/ul/ml` ya existentes para los chips de liga
- Reusar autocomplete de `ManualSearchComponent` o extraer logica a servicio compartido
- Referencia visual: mockup 03-inventory-mockup.html, seccion A-2 y A-3

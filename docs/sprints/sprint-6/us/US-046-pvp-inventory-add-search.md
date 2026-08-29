# US-046 -- PVP Inventory Add via Search

**Sprint:** 6
**Story Points:** 3
**Priority:** High
**Status:** Pending
**Dependencies:** US-045, US-037 (evo-import-selector), US-039 (discriminant prefixes)

---

## User Story

> As a user, I want to search for a pokemon and select one or more leagues (GL/UL/ML) to add it to my inventory, so that I can keep track of which pokemon I already have ready for PVP.

---

## Problem

El usuario necesita registrar manualmente sus pokemon PVP listos. La busqueda es identica al autocomplete existente en ManualSearch pero el destino es el inventario (localStorage), no un feed.

---

## Acceptance Criteria

- [ ] El flujo de alta abre un modal con dos tabs internos: "Busqueda" e "Importar lista" (ambos en el mismo modal, no pantallas separadas)
- [ ] Tab Busqueda: autocomplete contra Pokedex (reusar `PvpManualSearchService`); pokemon seleccionados aparecen como chips con X individual para quitar
- [ ] Chips GL / UL / ML multiselect debajo de la seleccion (minimo 1 requerido para habilitar "Ver preview →")
- [ ] Counter informativo inline: "Se generaran N entradas (X pokemon × Y ligas)" actualizado reactivamente
- [ ] Al confirmar preview, cada par `dexNumber_liga` se guarda en localStorage via Signal
- [ ] Estado inicial (inventario vacio) muestra pantalla empty-state con CTA de agregar
- [ ] Los chips GL/UL/ML son siempre los 3 fijos (no dinamicos): GL = group 'great', UL = 'ultra', ML = 'master'

---

## Files to Modify

| File | Action |
|------|--------|
| `src/app/pages/pvp-generator/pvp-inventory.component.ts` | Crear componente nuevo |
| `src/app/pages/pvp-generator/pvp-inventory.component.html` | Template: busqueda + chips + empty state |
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

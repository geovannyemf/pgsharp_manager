# app-pokemon-textarea -- Spec

**Fecha:** 2026-11-26
**Status:** Draft
**Related:** [MOCKUP docs/mockups/11-shared-components-v01.html], [SPEC-2026-11-25-shared-components.md]

---

## Contexto

La logica de autocomplete (textarea + busqueda + dropdown + keyboard nav) esta
duplicada en `manual-search` (como import textarea) y `pvp-inventory`.
Ambas copias son funcionalmente identicas salvo en como reemplazan el ultimo token
al seleccionar una sugerencia. Se extrae como componente compartido que emite el
evento de seleccion para que el padre aplique su propia logica de reemplazo.

---

## Decision de diseno

El componente encapsula textarea + dropdown + keyboard nav + reemplazo de token.
Usa `split(/([,;\n])/)` como separador universal (superset de ambos consumidores).
Emite `suggestionSelected(dex)` como notificacion opcional, pero el reemplazo
del texto lo maneja internamente -- el padre no necesita intervenir.

---

## Diferencia entre consumidores (riesgo verificado)

| Consumidor | Metodo | Split | Comportamiento |
|------------|--------|-------|----------------|
| `pvp-inventory` L186-200 | `selectSuggestion` | `split(',')` | Reemplaza ultimo segmento por coma |
| `manual-search` L1825-1838 | `selectImportSuggestion` | `split(/([,;\n])/)` | Acepta coma, punto y coma y salto de linea |

**Resolucion:** el componente adopta `split(/([,;\n])/)` como comportamiento unico --
es el superset que cubre ambos casos. `pvp-inventory` obtiene el mismo comportamiento
sin perder compatibilidad (coma sigue funcionando igual).
El reemplazo del token lo hace el componente internamente; ya no se expone como responsabilidad del padre.

---

## Anatomia

```
+-----------------------------------------------+
| Venusaur, Charizard, Blasto_                  |  <- textarea (.ac-textarea)
+-----------------------------------------------+
| #009  Blastoise                    [Enter]    |  <- item activo (.ac-item.active)
| #008  Wartortle                               |
| #007  Squirtle                                |
+-----------------------------------------------+  <- dropdown (.ac-dropdown)
  Separar por coma, salto de linea o punto y coma   <- hint (.ac-hint)

Estado sin foco (dropdown oculto):
+-----------------------------------------------+
| Venusaur, Charizard, Blastoise                |
| Meganium, Typhlosion, Feraligatr              |
+-----------------------------------------------+
  6 pokemon reconocidos

Cada item del dropdown:
  [dex#]  [Nombre]  [Enter / Tab hint si esta activo]
```

---

## Estados

| Estado | Trigger | Cambio visual |
|--------|---------|---------------|
| Inactivo | sin foco, dropdown cerrado | textarea normal, sin dropdown |
| Escribiendo | input con >= 2 chars en el ultimo token | dropdown visible con resultados |
| Item destacado | ArrowUp / ArrowDown | fondo `rgba(--accent,.07)` en item |
| Sin resultados | busqueda sin match | dropdown oculto |
| Blur | click fuera (150ms delay) | dropdown se cierra |

---

## Interacciones

| Accion | Resultado |
|--------|-----------|
| Escribir en textarea | filtra suggestions con `searchPokemon(lastToken)` |
| ArrowDown / ArrowUp | navega items del dropdown |
| Enter / Tab con item destacado | emite `suggestionSelected(dex)` |
| Click en item | emite `suggestionSelected(dex)` |
| Escape | cierra dropdown |
| Focus con >= 2 chars | reabre dropdown |
| Blur (click fuera) | cierra dropdown con delay de 150ms |

El cursor se mueve al final del texto despues de seleccionar (via `setSelectionRange`).
El padre aplica el reemplazo del token en su handler de `(suggestionSelected)`.

---

## Como usarlo

```html
<app-pokemon-textarea
  placeholder="Venusaur, Charizard, Blastoise..."
  [value]="addText()"
  (valueChange)="addText.set($event)"
  (suggestionSelected)="onSuggestionSelected($event)"
/>
```

```ts
// pvp-inventory: split por coma
onSuggestionSelected(dex: number) {
  const name = this.getName(dex);
  const parts = this.addText().split(',');
  parts[parts.length - 1] = name;
  this.addText.set(parts.join(', ') + ', ');
}

// manual-search: split por coma, punto y coma o newline
onSuggestionSelected(dex: number) {
  const name = this.getName(dex);
  const segments = this.importText().split(/([,;\n])/);
  segments[segments.length - 1] = name;
  this.importText.set(segments.join('') + ', ');
}
```

---

## API formal

| Propiedad | Tipo | Default | Descripcion |
|-----------|------|---------|-------------|
| `placeholder` | `input<string>` | `''` | Texto placeholder del textarea |
| `value` | `input<string>` | `''` | Valor actual del textarea (controlado por el padre) |
| `valueChange` | `output<string>` | -- | Emite el texto completo en cada cambio |
| `suggestionSelected` | `output<number>` | -- | Emite dex id al seleccionar (opcional; el reemplazo ya ocurrio internamente) |

---

## CSS

Clases nuevas encapsuladas en el componente -- no colisionan con `shared.css`:
- `.ac-wrap` -- posicion relativa para el dropdown absoluto
- `.ac-textarea` -- textarea con tokens `--surface2`, `--border`, `--text`
- `.ac-dropdown` -- panel flotante con `box-shadow` y `z-index`
- `.ac-item` -- fila de sugerencia con dex + nombre
- `.ac-hint` -- texto de ayuda debajo del textarea

Tokens usados: `--surface2`, `--border`, `--text`, `--muted`, `--accent` (focus border).

---

## Consumidores actuales

| Componente | Signal de texto | Metodo de seleccion | Archivo |
|------------|----------------|---------------------|---------|
| `pvp-inventory` | `addText` | `selectSuggestion` L186 | `pvp-inventory.component.ts` |
| `manual-search` | `importText` | `selectImportSuggestion` L1825 | `manual-search.component.ts` |

---

## Criterios de aceptacion

- [ ] AC-01: Componente standalone en `src/app/shared/pokemon-textarea/pokemon-textarea.component.ts`
- [ ] AC-02: Selector `app-pokemon-textarea`, standalone, sin NgModule
- [ ] AC-03: Keyboard nav (ArrowUp/Down, Enter, Tab, Escape) funcional
- [ ] AC-04: Cursor al final del texto tras seleccion (`setSelectionRange`)
- [ ] AC-05: `pvp-inventory` migrado -- usa `app-pokemon-textarea` con su propio handler
- [ ] AC-06: `manual-search` migrado -- usa `app-pokemon-textarea` con su propio handler
- [ ] AC-07: Logica de `onTextareaInput`, `onTextareaBlur`, `onTextareaFocus`, `onKeydown` eliminada de ambos consumidores origen

---

## Archivos relevantes

- `src/app/pages/pvp-inventory/pvp-inventory.component.ts` L148-200
- `src/app/pages/pvp-generator/manual-search.component.ts` L1825-1838, L1879-1885
- `src/app/data/pokemon.data.ts` -- `searchPokemon()` (funcion interna del componente)
- Mockup: `docs/mockups/11-shared-components-v01.html` (seccion 03)

---

## Pendiente antes de implementar

- [ ] Confirmar que `getName(dex)` es accesible desde el componente compartido o debe inyectarse via servicio

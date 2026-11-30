# app-filter-chips -- Spec

**Fecha:** 2026-11-26
**Status:** Draft
**Related:** [MOCKUP docs/mockups/11-shared-components-v01.html], [SPEC-2026-11-25-shared-components.md]

---

## Contexto

Las pills de filtro (liga, distancia, nivel) estan duplicadas en `manual-search`, `options-form` y `pvp-inventory`.
Cada copia mantiene su propia logica de toggle y sus propias opciones hardcodeadas.
Este componente unifica los 3 casos en un solo chip reutilizable.

---

## Decision de diseno

Un solo componente con `variant` que controla la paleta de color — en lugar de 3 componentes separados — porque la estructura visual y el comportamiento son identicos; solo cambia el color.

---

## Variantes

| Variante | Estado | Color activo | Uso |
|----------|--------|-------------|-----|
| `liga` | Activa | `--gl` / `--ul` / `--ml` segun valor | GL/UL/ML en manual-search, pvp-inventory |
| `dist` | Activa | azul `rgba(59,130,246,...)` | Distancias 0/5/10/50/100 KM |
| `nivel` | Activa | violeta `rgba(167,139,250,...)` | Base / Medio / Max |

---

## Anatomia

```
variant="dist"

  Dist.  [pin 0KM v]  [pin 5KM v]  [pin 10KM]  [pin 50KM]  [pin 100KM]
          activo            activo    inactivo     inactivo     inactivo

  Pill activa:
  +-------------------------------+
  | [icono]  LABEL  [check icon] |   <- borde coloreado, bg translucido
  +-------------------------------+

  Pill inactiva:
  +-------------------------------+
  | [icono]  LABEL               |   <- borde --border, bg --surface2
  +-------------------------------+

variant="liga"

  Liga  [● GL v]  [● UL]  [● ML]
         activo   inact.   inact.
         dot = color propio de cada liga (--gl, --ul, --ml)

variant="nivel"

  Nivel  [^ BASE v]  [o MEDIO]  [^ MAX]
          activa      inactiva   inactiva
```

Elementos de cada pill:
- **icono izquierdo** — semantico segun variante (pin=dist, flecha=nivel, circulo=liga)
- **label** — texto en MAYUSCULAS, `font-family: mono`, `font-size: 10px`
- **check icon** — visible solo cuando activo

---

## Estados

| Estado | Trigger | Cambio visual |
|--------|---------|---------------|
| Inactivo | `selected` no incluye el valor | borde `--border`, bg `--surface2`, color `--muted` |
| Activo | `selected` incluye el valor | borde coloreado, bg translucido, color de variante |
| Hover | cursor encima | leve brighten (opacity transition) |

---

## Interacciones

- **Click en pill** — emite `toggle` con el `value` del chip; el padre actualiza `selected`
- El componente no maneja estado interno — es stateless (pure output pattern)
- El padre decide si permite seleccion unica o multiple
- Keyboard: `Enter` / `Space` sobre pill activa el toggle (accesibilidad)

---

## Como usarlo

```html
<!-- variant liga — multi-seleccion -->
<app-filter-chips
  variant="liga"
  [options]="ligaOptions"
  [selected]="selectedLigas()"
  (toggle)="toggleLiga($event)"
/>

<!-- variant dist — multi-seleccion -->
<app-filter-chips
  variant="dist"
  [options]="distOptions"
  [selected]="selectedDist()"
  (toggle)="toggleDist($event)"
/>
```

```ts
// opciones estandar (no duplicar en cada componente)
ligaOptions = [
  { value: 'GL', label: 'GL' },
  { value: 'UL', label: 'UL' },
  { value: 'ML', label: 'ML' },
];

distOptions = [
  { value: 0,   label: '0KM'   },
  { value: 5,   label: '5KM'   },
  { value: 10,  label: '10KM'  },
  { value: 50,  label: '50KM'  },
  { value: 100, label: '100KM' },
];
```

---

## API formal

| Propiedad | Tipo | Default | Descripcion |
|-----------|------|---------|-------------|
| `variant` | `input<'dist' \| 'nivel' \| 'liga'>` | requerido | Paleta de color e icono |
| `options` | `input<{ value: any; label: string }[]>` | requerido | Chips a renderizar |
| `selected` | `input<any[]>` | `[]` | Valores activos |
| `toggle` | `output<any>` | — | Emite `value` al hacer click |

---

## CSS

Reutiliza clases existentes de `shared.css` — no agrega tokens nuevos:
- `.pill` — base (padding, border-radius, font)
- `.pill-dist` — color azul
- `.pill-nivel` — color violeta
- `.pill-gl`, `.pill-ul`, `.pill-ml` — colores de liga

---

## Deuda que resuelve

| Duplicado eliminado | Archivos origen |
|---------------------|-----------------|
| `distanceOptions = [0,5,10,50,100]` | `manual-search.component.ts` L1625, `options-form.component.ts` L32 |
| `toggleDistance()` | `manual-search.component.ts` L1849, `options-form.component.ts` L41 |
| `hasDistance()` | `manual-search.component.ts` L1845 |
| Pills liga duplicadas | `manual-search.component.ts` L793-842, `pvp-inventory.component.ts` |
| `LIGAS = ['GL','UL','ML']` local | `pvp-inventory.component.ts` L14 |

---

## Criterios de aceptacion

- [x] AC-01: Componente standalone en `src/app/shared/filter-chips/filter-chips.component.ts`
- [x] AC-02: Selector `app-filter-chips`, standalone, sin NgModule
- [x] AC-03: `manual-search` migrado — pills dist, nivel, liga usan `app-filter-chips`
- [x] AC-04: `options-form` migrado — pills dist, nivel usan `app-filter-chips`
- [x] AC-05: `pvp-inventory` migrado — pills liga usan `app-filter-chips`
- [x] AC-06: `distanceOptions`, `toggleDistance()`, `hasDistance()` eliminados de los archivos origen
- [x] AC-07: Comportamiento identico al actual en los 3 consumidores

---

## Archivos relevantes

- `src/app/pages/pvp-generator/manual-search.component.ts` L793-842, L1625, L1845, L1849
- `src/app/pages/pvp-generator/options-form.component.ts` L32, L41
- `src/app/pages/pvp-inventory/pvp-inventory.component.ts`
- `src/app/styles/shared.css` — clases `.pill`
- Mockup: `docs/mockups/11-shared-components-v01.html` (seccion 01)

---

## Pendiente antes de implementar

- [x] Verificar si `pvp-inventory` usa las mismas opciones de liga o las define localmente
  - Resultado: define `LIGAS: Liga[] = ['GL','UL','ML']` localmente en L14 -- se elimina al migrar

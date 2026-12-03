# app-toolbar + app-tb-group -- Spec

**Fecha:** 2026-11-26
**Status:** Approved
**Related:** [MOCKUP docs/mockups/13-app-toolbar-tb-group-v01.html], [SPEC-2026-11-25-shared-components.md]

---

## Contexto

El patron `.inv-toolbar` > `.tb-grp` > `.tb-rail` esta duplicado en
`manual-search` (4 grupos) y `pvp-generator` (3 grupos distintos).
Se extrae en dos componentes: `app-toolbar` como contenedor y
`app-tb-group` como cada bloque etiquetado, usando `ng-content` para
que el padre defina los chips libremente.

---

## Decision de diseno

Dos componentes en lugar de uno porque tienen roles distintos:
`app-toolbar` es solo layout (flex, borde, padding),
`app-tb-group` agrega la etiqueta y el rail interior.
El contenido de cada grupo (los chips) lo proyecta el padre via `ng-content`
porque cada instancia tiene chips con logica diferente.

---

## Variantes

| Componente | Estado | Descripcion |
|------------|--------|-------------|
| `app-toolbar` | Activo | Wrapper CSS puro. Sin inputs ni outputs. |
| `app-tb-group` | Activo | Bloque con label + rail. Un `@Input label` configura el titulo. |

---

## Anatomia

```
app-toolbar (contenedor horizontal)
+-------------------------------------------------------------------+
| app-tb-group "Agrupar"  | app-tb-group "Ordenar"  | ...          |
|  [Liga] [Dist.] [Pkmn]  |  [Nombre] [Rank] [KM]   |              |
+-------------------------------------------------------------------+
  ^-- .inv-toolbar (flex, border, padding, overflow-x)

app-tb-group (un bloque)
+-------------------------+
| AGRUPAR                 |  <- label (.tb-grp-lbl)
| [chip1] [chip2] [chip3] |  <- ng-content dentro de .tb-rail
+-------------------------+

Chips dentro del rail (definidos por el padre, no por el componente):
  .tz-chip          -- chip de seleccion unica/multiple con [class.active]
  .inv-chip         -- chip de inventario con clases .inv-owned / .inv-missing
  .tb-lg-pill       -- pill de liga con .pill-on y dot de color
```

Los divisores `.inv-toolbar-divider` los genera `app-toolbar` automaticamente
entre cada `app-tb-group` proyectado (CSS selector `app-tb-group + app-tb-group`).

---

## Estados

| Estado | Componente | Cambio visual |
|--------|-----------|---------------|
| Chip activo | padre define `[class.active]` | bg `rgba(--accent,.12)`, color `--accent` |
| Chip inactivo | sin clase `.active` | bg none, color `--muted` |
| inv-owned | `.inv-owned` en `.inv-chip` | bg verde, color `--accent` |
| inv-missing | `.inv-missing` en `.inv-chip` | bg rojo, color `--gl` |
| Liga activa | `.pill-on` en `.tb-lg-pill` | bg coloreado segun liga |

---

## Interacciones

- Todos los eventos (click, toggle) los manejan los chips del padre via `ng-content`
- `app-toolbar` y `app-tb-group` no emiten ningun output
- El padre coloca y ordena los `app-tb-group` que necesite (2, 3, 4...)
- En mobile: `overflow-x: auto` en `app-toolbar` permite scroll horizontal

---

## Como usarlo

```html
<app-toolbar>
  <app-tb-group label="Agrupar">
    <button class="tz-chip" [class.active]="groupBy().has('liga')"
            (click)="toggleGroupBy('liga')">Liga</button>
    <button class="tz-chip" [class.active]="groupBy().has('dist')"
            (click)="toggleGroupBy('dist')">Dist.</button>
  </app-tb-group>

  <app-tb-group label="Ordenar">
    <button class="tz-chip" [class.active]="sortBy() === 'name'"
            (click)="setSort('name')">Nombre</button>
    <button class="tz-chip" [class.active]="sortBy() === 'rank'"
            (click)="setSort('rank')">Rank</button>
  </app-tb-group>
</app-toolbar>
```

---

## API formal

### app-toolbar
| Propiedad | Tipo | Descripcion |
|-----------|------|-------------|
| — | — | Sin inputs ni outputs. Wrapper CSS puro via `ng-content`. |

### app-tb-group
| Propiedad | Tipo | Default | Descripcion |
|-----------|------|---------|-------------|
| `label` | `@Input() string` | `''` | Texto del encabezado del grupo (ej. "Agrupar") |
| — | `ng-content` | — | Chips y controles del padre |

---

## CSS

Reutiliza clases de `shared.css` -- no agrega tokens nuevos:
- `.inv-toolbar` -- layout del contenedor
- `.tb-grp` -- layout de cada grupo
- `.tb-grp-lbl` -- etiqueta superior
- `.tb-rail` -- fila de chips
- `.inv-toolbar-divider` -- separador vertical
- `.tz-chip`, `.inv-chip`, `.tb-lg-pill` -- chips (definidos por el padre)

---

## Consumidores actuales

| Componente | Grupos | Archivo |
|------------|--------|---------|
| `manual-search` | Agrupar, Ordenar, Filtrar, Nombrar | L1060-1112 |
| `pvp-generator` | Ordenar, Filtrar, Agrupar, Nombrar | pvp-generator.component.html |

---

## Criterios de aceptacion

- [x] AC-01: `app-toolbar` standalone en `src/app/shared/toolbar/toolbar.component.ts`
- [x] AC-02: `app-tb-group` standalone en `src/app/shared/toolbar/tb-group.component.ts`
- [x] AC-03: Ambos usan `ng-content` -- sin logica interna
- [x] AC-04: `manual-search` migrado a `app-toolbar` + `app-tb-group` (4 grupos)
- [x] AC-05: `pvp-generator` migrado a `app-toolbar` + `app-tb-group` (3-4 grupos)
- [x] AC-06: Divisores generados automaticamente entre grupos via CSS
- [x] AC-07: Scroll horizontal funcional en mobile

---

## Archivos relevantes

- `src/app/pages/pvp-generator/manual-search.component.ts` L1060-1112
- `src/app/pages/pvp-generator/pvp-generator.component.html` (toolbar global)
- `src/app/styles/shared.css` -- clases `.inv-toolbar`, `.tb-grp`, `.tb-rail`
- Mockup: `docs/mockups/11-shared-components-v01.html` (seccion 02)

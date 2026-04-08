# PVP Generator — Quick Start (Skeleton-First)

**Rama:** feature/pvp-generator-sprint-1  
**Estrategia:** Componentes skeleton (UI) → Funcionalidad  
**Duración:** 3-4 días

---

## 📋 Lo que necesitas saber

### Archivos que necesitarás consultar

1. **design.md** — Estilos, colores, componentes (¡LÉELO PRIMERO!)
2. **us-sprint1-skeleton.md** — User stories detalladas con AC
3. **architecture.md** — Decisiones técnicas, servicios
4. **implementation.md** — Código TypeScript listo para copiar

### Estructura de carpetas a crear

```
src/app/
├── pages/
│   └── pvp-generator/
│       ├── header.component.ts
│       ├── league-selector.component.ts
│       ├── options-form.component.ts
│       ├── progress-indicator.component.ts
│       ├── results-table.component.ts
│       ├── json-output.component.ts
│       ├── pvp-generator.component.ts (shell)
│       └── shared.css (variables + estilos globales)
│
├── services/
│   └── pvp-generator/
│       ├── pvp-api.service.ts
│       ├── pvp-transformer.service.ts
│       └── pvp-ranking.service.ts
│
└── models/
    └── pvp-generator/
        ├── pvp-ranking.model.ts
        ├── pvp-league.model.ts
        └── pvp-response.model.ts
```

---

## 🎯 Fase 1: Componentes Skeleton (Día 1-2)

### Qué es un "skeleton"

- ✓ Template HTML (estructura)
- ✓ Estilos CSS (colores, spacing, fonts)
- ✓ Mock data (hardcodeado en el componente)
- ✗ SIN event handlers
- ✗ SIN API calls
- ✗ SIN state management

**Objetivo:** Validar que se ve bien ANTES de agregar lógica.

### Pasos para cada componente skeleton

1. Leer la US (ej: SKEL-1 en us-sprint1-skeleton.md)
2. Crear archivo TypeScript: `{name}.component.ts`
3. Implementar:
   - Template HTML (copiar estructura del prototipo)
   - Estilos CSS (usar design.md como referencia)
   - Mock data (hardcodeado en el componente)
4. Compilar: `ng serve`
5. Validar en navegador
6. Commit: "feat: add {name} skeleton component"

### Orden de desarrollo (dependencias)

```
1. Header Skeleton (SKEL-1)
   ↓
2. League Selector (SKEL-2) — usa estilos del header
   ↓
3. Options Form (SKEL-3)
   ↓
4. Progress Indicator (SKEL-4)
   ↓
5. Results Table (SKEL-5)
   ↓
6. JSON Output (SKEL-6)
   ↓
7. PVP Generator Shell (agrupa los 6 componentes)
```

### CSS Variables a declarar

```css
/* src/app/pages/pvp-generator/shared.css */

:root {
  --bg: #0a0c14;
  --surface: #111420;
  --surface2: #181c2e;
  --border: #2a2f4a;
  --accent: #ff3d6b;     /* GL Rosa */
  --accent2: #00e5ff;    /* UL Cyan */
  --accent3: #c6a500;    /* ML Oro */
  --text: #e8eaf6;
  --muted: #5c6385;
  --success: #00e676;
  --warn: #ff9100;
  --gl: #ff3d6b;
  --ul: #00e5ff;
  --ml: #c6a500;
  --electric: #ffe135;
  --fantasy: #b388ff;
  --spring: #69f0ae;
}
```

### Validación visual (antes de funcionalidad)

Checklist para cada skeleton:

- [ ] Renders sin errores (console limpia)
- [ ] Colores correctos (comparar con design.md)
- [ ] Spacing/padding correcto
- [ ] Responsive (DevTools: mobile < 600px, tablet, desktop)
- [ ] Fonts correctos (Oxanium, Share Tech Mono)
- [ ] Mock data visible
- [ ] Matches prototipo HTML visualmente

---

## 🚀 Fase 2: Agregar Funcionalidad (Día 2-3)

Una vez skeletons aprobados, agregar:

1. **PvpApiService** — fetch desde PVPoke
2. **PvpTransformerService** — transform data
3. **PvpRankingService** — orquesta todo
4. **Event handlers** — wire en componentes
5. **State management** — pasar datos entre componentes
6. **JSON generation** — export results
7. **Testing** — localhost:4200 + PGSharp

---

## 📝 Template para crear un skeleton

```typescript
// src/app/pages/pvp-generator/{name}.component.ts

import { Component } from '@angular/core';

@Component({
  selector: 'app-{name}',
  templateUrl: './{name}.component.html',
  styleUrls: ['./{name}.component.css', '../shared.css'],
  standalone: true,
})
export class {NameComponent} {
  // Mock data (hardcodeado)
  mockData = [
    { /* ... */ }
  ];
}
```

```html
<!-- {name}.component.html -->
<!-- Template structure -->
```

```css
/* {name}.component.css */
/* Component-specific styles */
```

---

## 🧪 Testing mientras desarrollas

```bash
# Terminal 1: Compiler en watch mode
ng serve

# Terminal 2: Tests (si tienes)
ng test

# Browser: localhost:4200
```

Valida cada skeleton mientras lo haces.

---

## 📚 Referencia rápida de colores

| Elemento | Color | Hex |
|----------|-------|-----|
| Great League | Rosa/Magenta | #ff3d6b |
| Ultra League | Cyan | #00e5ff |
| Master League | Oro | #c6a500 |
| Electric Cup | Amarillo | #ffe135 |
| Fantasy Cup | Púrpura | #b388ff |
| Spring Cup | Verde | #69f0ae |
| Fondo | Gris muy oscuro | #0a0c14 |
| Surface | Gris oscuro | #111420 |
| Texto | Blanco grisáceo | #e8eaf6 |
| Muted | Gris | #5c6385 |

---

## 🎓 Ejemplo: Header Skeleton (SKEL-1)

### US-SKEL-1: Header Component Skeleton

Archivo: `src/app/pages/pvp-generator/header.component.ts`

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css', '../shared.css'],
  standalone: true,
})
export class HeaderComponent {}
```

Archivo: `src/app/pages/pvp-generator/header.component.html`

```html
<header class="pvp-header">
  <div class="logo-icon">⚔️</div>
  <div>
    <h1>PGSharp <span>PVP</span> Rank Importer</h1>
    <p>Obtén top rankings de PVPoke y genera JSON para PGSharp hlfeeds</p>
  </div>
  <span class="badge">v2.0</span>
</header>
```

Archivo: `src/app/pages/pvp-generator/header.component.css`

```css
.pvp-header {
  position: relative;
  z-index: 1;
  padding: 32px 40px 24px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 20px;
  background: linear-gradient(180deg, rgba(255,61,107,0.08) 0%, transparent 100%);
}

.logo-icon {
  width: 52px;
  height: 52px;
  background: var(--accent);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  box-shadow: 0 0 24px rgba(255,61,107,0.5);
  flex-shrink: 0;
}

.pvp-header h1 {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.pvp-header h1 span {
  color: var(--accent);
}

.pvp-header p {
  color: var(--muted);
  font-size: 0.85rem;
  margin-top: 2px;
}

.badge {
  margin-left: auto;
  background: rgba(0,229,255,0.1);
  border: 1px solid var(--accent2);
  color: var(--accent2);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

@media (max-width: 600px) {
  .pvp-header {
    padding: 20px;
  }
}
```

---

## ✅ Checklist antes de pasar a Fase 2

- [ ] 6 componentes skeleton creados y compilados
- [ ] Todos renderean sin errores
- [ ] Colores coinciden con design.md
- [ ] Responsive funciona (mobile/tablet/desktop)
- [ ] Mock data visible en cada componente
- [ ] Visual aprobado (matches prototipo)
- [ ] Commits hechos: "feat: add {component} skeleton"

---

## 🔗 Links útiles

- **Prototipo HTML:** docs/prototypes/pgsharp-pvp-importer.html
- **Design tokens:** docs/pvp-generator/design.md
- **User Stories:** docs/pvp-generator/us-sprint1-skeleton.md
- **Código TypeScript:** docs/pvp-generator/implementation.md (COPIAR servicios)

---

## 💡 Pro tips

1. **Crea shared.css al inicio** — declara todas las variables y resetea globales
2. **Usa clases CSS reutilizables** — .btn, .field-group, .badge, etc
3. **Hardcodea mock data** — Arrays pequeños, solo para visualizar
4. **No temas copiar HTML** — El prototipo tiene estructura lista
5. **Test en mobile primero** — Más fácil agregar desktop después
6. **Cada componente = 1-2 commits** — Pequeños, atómicos

---

¿Listo para comenzar con Header Skeleton?


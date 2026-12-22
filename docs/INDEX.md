# 📑 Documentación PGSharp Manager — Índice Central

Bienvenido a la documentación de **PGSharp Manager**. Este índice te guía hacia toda la información que necesitas.

## 🗺️ Estructura de Documentación

### 📖 Inicio Rápido
- **[ROADMAP.md](ROADMAP.md)** — Visión a largo plazo y planificación de sprints (8-12+)

### 🎯 Entender el Proyecto
- **[overview/01-project.md](overview/01-project.md)** — Resumen ejecutivo del proyecto
- **[overview/02-business-logic.md](overview/02-business-logic.md)** — Lógica de negocio y reglas
- **[overview/03-git-workflow.md](overview/03-git-workflow.md)** — Flujo de trabajo Git

### 🏗️ Arquitectura y Decisiones
- **[architecture/](architecture/)** — Decisiones arquitectónicas:
  - `01-pgsharp-app.md` — Arquitectura general de la app
  - `02-dat-structure.md` — Estructura del archivo .dat
  - `03-parser-strategy.md` — Análisis y estrategia del parser
  - `04-pvp-generator-architecture.md` — Arquitectura PVP Generator
  - `05-pvp-generator-implementation.md` — Implementación PVP Generator

### 🔧 Guías Técnicas
- **[technical/](technical/)** — Documentación operativa:
  - `01-dat-dictionary.md` — Diccionario de campos .dat
  - `02-dat-import-export.md` — Guía de importación/exportación
  - `03-business-rules.md` — Reglas de negocio técnicas
  - `04-validation-reference.md` — Referencias de validación
  - `05-debugging-parser.md` — Debugging del parser
  - `06-pvp-generator-api.md` — Referencia PVPoke API
  - `DESIGN-DOC-2026-12-22-pvp-generator-flow.md` — Flujo de datos PVP Generator: base stats, IVs rank-1, flujo ligas vs busqueda manual, doble calculo, unificacion (DEC-008)

### ⚙️ Procesos de Desarrollo
- **[workflow/](workflow/)** — CI/CD, testing, validación
- **[workflow/01-validation-guide.md](workflow/01-validation-guide.md)** — Guía de validación

### 🐛 Historial de Bugs
- **[bugfixes/](bugfixes/)** — Registro de bugs corregidos y lecciones aprendidas

### 📦 Features Completadas
- **[features-archive/](features-archive/)** — Documentación histórica de features

### 🚀 Sprints Activos
- **[sprints/](sprints/)** — Planning y ejecución:
  - `00-INDEX.md` — Índice de sprints
  - `01-backlog.md` — Backlog inicial
  - `02-sprints.md` — Resumen de sprints completados
  - **sprint-1/** — Sprint 1 (features activas: pgsharp-core, pvp-generator)
  - **sprint-2/** — Sprint 2 (planificado)

### 📱 Mobile Android
- **[mobile/01-mobile-overview.md](mobile/01-mobile-overview.md)** — Guia completa: como funciona Capacitor, estructura de carpetas, permisos Android, impacto en la web

### 🎨 Prototipos
- **[prototypes/](prototypes/)** — Wireframes, mockups, HTMLs

---

**Ultima actualizacion:** 2026-07-28
**Rama activa:** feature/mobile-android-sprint-4

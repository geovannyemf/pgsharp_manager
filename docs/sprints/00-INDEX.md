# 📋 Índice de Sprints — PGSharp Manager

Navegación centralizada para todos los sprints y documentación relacionada.

## 📖 Documentación General
- **[01-backlog.md](01-backlog.md)** — Backlog inicial del proyecto
- **[02-sprints.md](02-sprints.md)** — Resumen de sprints completados

---

## 🚀 Sprints por Estado

### ✅ Completados
- **[sprint-1/](sprint-1/)** — Core Parser + PVP Generator Fase 2
  - Features: Mock Data Service, Rankings Reactivos, Table/JSON Output
  - Status: Completado con validación en curso

### 📋 Planificados / En Curso
- **[sprint-2/](sprint-2/)** — PVP Generator Fase 3 (API Real, Caché)
  - Estado: Planificado

---

## 🎯 Estructura de Cada Sprint

Cada carpeta `sprint-N/` contiene:

```
sprint-N/
├── README.md                    ← Resumen del sprint
├── decisions.md                 ← Decisiones arquitectónicas
├── progress.md                  ← Progreso y estado
├── active-task.md               ← Tarea activa
│
├── us/                          ← User Stories individuales
│   ├── US-001.md
│   ├── US-002.md
│   └── ...
│
└── feature/nombre-feature/      ← Subfólders por feature
    ├── overview.md
    ├── architecture.md
    ├── implementation.md
    └── ...
```

---

## 📂 Referencias Rápidas

| Sprint | Carpeta | Features | Link |
|--------|---------|----------|------|
| 1 | [sprint-1/](sprint-1/) | pgsharp-core, pvp-generator | [Detalle](sprint-1/) |
| 2 | [sprint-2/](sprint-2/) | pvp-generator-fase-3 | [Detalle](sprint-2/) |

**Última actualización:** 2026-04-12

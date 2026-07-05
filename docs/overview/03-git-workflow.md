# 🔀 Git Workflow — PGSharp Manager

Guía del flujo de trabajo Git para desarrolladores.

## 📋 Convenciones de Commits

### Formato
```
<tipo>: <descripción breve>

<descripción opcional>

Co-Authored-By: Nombre <email>
```

### Tipos Permitidos
- `feat:` — Feature nueva
- `fix:` — Bug fix
- `refactor:` — Refactorización
- `docs:` — Cambios en documentación
- `test:` — Tests añadidos
- `chore:` — Cambios de configuración, dependencias

### Ejemplos
```
feat: implement mock data service for PVPoke API
fix: correct word-boundary check in parser
docs: update validation guide
test: add unit tests for ranking algorithm
```

---

## 🌿 Ramas

### Main Branch
- **`main`** — Producción estable
  - Protegida
  - Requiere PR review
  - CD/CI automático

### Feature Branches
- **`feature/feature-name`** — Features nuevas
- **`fix/bug-description`** — Bug fixes
- **`refactor/area-name`** — Refactores

**Patrón:** `<tipo>/<nombre-descriptivo>`

---

## 📥 PR Workflow

### 1. Crear Rama
```bash
git checkout -b feature/nombre-feature
```

### 2. Commit
```bash
git commit -m "feat: descripción"
```

### 3. Push y PR
```bash
git push -u origin feature/nombre-feature
# Crear PR en GitHub
```

### 4. Review
- Code review requerido
- Tests deben pasar
- Merge sin fast-forward

### 5. Merge
```bash
git checkout main
git pull
git merge --no-ff feature/nombre-feature
git push origin main
```

---

## ✅ Checklist Pre-Commit

- [ ] Tests locales pasan
- [ ] Linter sin errores
- [ ] Documentación actualizada
- [ ] Commits atómicos y bien mensajeados
- [ ] Sin archivos no deseados (.env, .dat, etc.)

---

## 🔗 Referencias
- **[../01-project.md](../01-project.md)** — Overview del proyecto
- **[../../sprints/00-INDEX.md](../../sprints/00-INDEX.md)** — Sprints activos

**Última actualización:** 2026-04-12

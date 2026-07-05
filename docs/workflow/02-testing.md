# 🧪 Testing Guide — PGSharp Manager

Estrategia de testing para el proyecto.

## 📊 Niveles de Testing

### Unit Tests
- Tests de funciones individuales
- Parser logic
- Validación de datos
- Transformaciones

### Integration Tests
- Service integration
- API mocking
- Data flow end-to-end

### E2E Tests
- UI workflows
- Complete user journeys
- Cross-browser validation

---

## 🏃 Ejecutar Tests

### Todos los Tests
```bash
npm test
```

### Tests Específicos
```bash
npm test -- --include='**/parser.spec.ts'
```

### Watch Mode
```bash
npm test -- --watch
```

### Coverage
```bash
npm test -- --code-coverage
```

---

## 🎯 Estándares

- Coverage mínimo: **80%**
- Tests por cada feature nueva
- No merged sin tests passing
- Documentar casos edge

---

## 🔗 Referencias
- **[01-validation-guide.md](01-validation-guide.md)** — Guía de validación
- **[../../sprints/sprint-1/feature/pvp-generator/](../../sprints/sprint-1/feature/pvp-generator/)** — PVP Generator docs

**Última actualización:** 2026-04-12

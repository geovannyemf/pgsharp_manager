# 🐛 Debugging Guide — Parser y Datos

Guía para debuggear el parser y el manejo de datos .dat.

## 🔍 Técnicas Comunes

### 1. Inspeccionar Datos Parseados
```typescript
// En el servicio
const parsed = this.parseDat(data);
console.log('Parsed Data:', JSON.stringify(parsed, null, 2));
```

### 2. Validar Estructura
```typescript
// Verificar keys vs expected
const missingKeys = expectedKeys.filter(k => !(k in parsed));
console.warn('Missing keys:', missingKeys);
```

### 3. Rastrear Colisiones
```typescript
// Ver qué keys chocan
const duplicates = data.filter((item, idx) => 
  data.findIndex(i => i.key === item.key) !== idx
);
```

---

## 📋 Checklist de Debugging

- [ ] ¿Los datos del .dat son válidos?
- [ ] ¿Las keys colisionan?
- [ ] ¿Falta word-boundary en regex?
- [ ] ¿El encoding es correcto?
- [ ] ¿Hay caracteres especiales problemáticos?

---

## 🔗 Referencias
- **[01-dat-dictionary.md](01-dat-dictionary.md)** — Diccionario de campos
- **[02-dat-import-export.md](02-dat-import-export.md)** — Guía de import/export
- **[03-business-rules.md](03-business-rules.md)** — Reglas de negocio

**Última actualización:** 2026-04-12

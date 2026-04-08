# Tarea Activa

> Actualizar este archivo al iniciar o terminar cualquier tarea.

---

## Estado actual

**Fecha:** 2026-04-07  
**Estado:** ✅ DOCUMENTACIÓN COMPLETADA — PVP Generator listo para implementación

---

## ✅ Tarea completada: Análisis y documentación de PVP Generator

**Problema:** Al editar feeds, exportar y re-importar el .dat en la app, el UI mostraba 0 feeds, 0 raids, 0 quests.

**Causa raíz:** En `exportDat()` con múltiples reemplazos, la variable `lengthOffsetAdjustment` se sumaba incorrectamente a las posiciones de los bytes de longitud big-endian, escribiéndolos en posiciones equivocadas dentro del buffer.

**Fix aplicado:** Remover `lengthOffsetAdjustment` de `lengthBytePos` y `oldStart`. En orden descendente los índices originales son válidos sin ajuste.

**Commit:** `d08fce0`  
**Validado:** Importa OK en UI + acepta en PGSharp ✓

---

## 🎯 Próxima tarea: Implementar PVP Generator (Sprint 1)

**Qué hacer:**
1. Crear modelos TypeScript en `src/app/models/pvp-generator/`
2. Crear 4 servicios en `src/app/services/pvp-generator/`
3. Crear 3 componentes en `src/app/pages/pvp-generator/`
4. Integrar en app.routes.ts
5. Tests manuales en localhost:4200

**Dónde empezar:**
- Lee `docs/pvp-generator/architecture.md` (15 min)
- Lee `docs/pvp-generator/implementation.md` (código listo)
- Copia/pega los servicios en TypeScript

**Decisiones ya aprobadas:**
- ✅ Módulo integrado (no separado)
- ✅ localStorage['pgsharp_pvp'] (no .dat)
- ✅ Export como Feed objects (compatible PGSharp)

**Expected output:**
- Importa GL, UL, ML desde PVPoke
- Muestra preview con IVs exactos
- Convierte a Feeds guardables en .dat

---

## Tareas futuras (backlog)

Ver [backlog.md](backlog.md) para detalle completo.

Candidatos para la siguiente sesión:

- [ ] Agregar tests de integración automatizados (actualmente solo hay script manual `test-fix8.js`)
- [ ] Validar que el export sin cambios sea byte-a-byte idéntico al original
- [ ] Mejorar UX: indicador de "archivo cargado" más visible
- [ ] Considerar IndexedDB para archivos .dat grandes (>5MB)

---

## Plantilla para nueva tarea

```markdown
## 🎯 Tarea: [NOMBRE]

**Fecha inicio:** YYYY-MM-DD  
**Tipo:** bug / feature / refactor  
**Archivo(s) afectado(s):** `ruta/al/archivo.ts`

### Descripción
...

### Criterios de aceptación
- [ ] ...

### Notas técnicas
...
```

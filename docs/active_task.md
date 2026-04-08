# Tarea Activa

> Actualizar este archivo al iniciar o terminar cualquier tarea.

---

## Estado actual

**Fecha:** 2026-04-07  
**Estado:** ✅ SIN TAREA ACTIVA — Todos los fixes mergeados y validados

---

## ✅ Última tarea completada: FIX-8

**Problema:** Al editar feeds, exportar y re-importar el .dat en la app, el UI mostraba 0 feeds, 0 raids, 0 quests.

**Causa raíz:** En `exportDat()` con múltiples reemplazos, la variable `lengthOffsetAdjustment` se sumaba incorrectamente a las posiciones de los bytes de longitud big-endian, escribiéndolos en posiciones equivocadas dentro del buffer.

**Fix aplicado:** Remover `lengthOffsetAdjustment` de `lengthBytePos` y `oldStart`. En orden descendente los índices originales son válidos sin ajuste.

**Commit:** `d08fce0`  
**Validado:** Importa OK en UI + acepta en PGSharp ✓

---

## Próximas tareas (backlog)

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

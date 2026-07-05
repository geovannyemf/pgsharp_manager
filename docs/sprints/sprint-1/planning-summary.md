# Tarea Activa

> Actualizar este archivo al iniciar o terminar cualquier tarea.

---

## Estado actual

**Fecha:** 2026-04-07  
**Rama:** feature/pvp-generator-sprint-1  
**Estado:** ✅ VALIDACIÓN, DOCUMENTACIÓN Y ESTRATEGIA COMPLETADAS — Listo para FASE 1 (Skeletons)

---

## ✅ Tarea completada: Diseño y planificación de PVP Generator Sprint 1

**Completado:**
1. ✅ Análisis técnico y arquitectura documentados
2. ✅ Wireframe detallado (componentes, layout, flujo de estado)
3. ✅ Design visual completo (colores, tipografía, responsive)
4. ✅ Sprint plan con cronograma (Día 1-3)
5. ✅ User stories formales con criterios de aceptación
6. ✅ Rama creada: feature/pvp-generator-sprint-1

**Documentación nueva:**
- `docs/pvp-generator/wireframe.md` — Estructura de 4 componentes
- `docs/pvp-generator/design.md` — Paleta, tipografía, componentes UI
- `docs/pvp-generator/sprint-plan.md` — Plan día a día + cronograma
- `docs/pvp-generator/user-stories.md` — 8 US formales: US-1 a US-8

---

## 🎯 Próxima tarea: Implementar PVP Generator Sprint 1 (US-1, US-2, US-4)

**Rama:** feature/pvp-generator-sprint-1  
**Duración:** 2-3 días (Día 1: Setup + US-1, Día 2: US-2 + US-4, Día 3: Polish)

### Día 1: Setup e Importación Great League (US-1)

**Tareas:**
1. Crear modelos TypeScript en `src/app/models/pvp-generator/`
   - PvpRanking, PvpLeague, PvpRankingState, PvpokePokemon
2. Crear PvpApiService (fetch desde PVPoke, timeout 5s, retry)
3. Crear PvpTransformerService (PVPoke → PvpRanking)
4. Crear PvpGeneratorComponent shell + signals
5. Crear PvpImporterComponent (selector de liga)
6. Crear PvpPreviewComponent (tabla 10 resultados)
7. Integrar en app.routes.ts + sidebar

**Validación:** Galvantula #1 con IVs 0/15/15 LV 51 CP 1499

### Día 2: Ultra & Master League + Export como Feeds (US-2 + US-4)

**Tareas:**
1. Extender selector a 3 ligas (GL, UL, ML)
2. Validar que cada liga tiene datos diferentes
3. Implementar toPvpFeed() transformer
4. Integrar StateService.addFeed()
5. Testing en PGSharp:
   - Descargar .dat
   - Importar en PGSharp
   - Validar feeds aparecen con notificaciones

**Validación:** 10 feeds en .dat, aceptados por PGSharp

### Día 3: Polish y debugging

**Tareas:**
1. UI responsive (mobile, tablet, desktop)
2. Error handling (timeout, CORS, offline)
3. Loading spinner
4. Notificaciones (toast)
5. Testing completo en localhost:4200 + PGSharp
6. Merge a main si todo OK

**Validación:** Zero breaking changes, docs actualizados

---

## Decisiones ya aprobadas

- ✅ Módulo integrado (no separado)
- ✅ localStorage['pgsharp_pvp'] (no .dat)
- ✅ Export como Feed objects (compatible PGSharp)
- ✅ PVPoke API (público, sin auth)
- ✅ 3 sprints: MVP (2d) + Persistencia (2d) + Polish (0.5d)

---

## Referencias rápidas

**Documentación:**
- `docs/pvp-generator/architecture.md` — Decisiones técnicas
- `docs/pvp-generator/implementation.md` — Código TypeScript listo
- `docs/pvp-generator/sprint-plan.md` — Cronograma detallado
- `docs/pvp-generator/user-stories.md` — AC para cada US

**Archivos a crear:**
- `src/app/models/pvp-generator/pvp-ranking.model.ts`
- `src/app/services/pvp-generator/pvp-api.service.ts`
- `src/app/services/pvp-generator/pvp-transformer.service.ts`
- `src/app/services/pvp-generator/pvp-cache.service.ts` (Sprint 2)
- `src/app/services/pvp-generator/pvp-ranking.service.ts`
- `src/app/pages/pvp-generator/pvp-generator.component.ts`
- `src/app/pages/pvp-generator/pvp-importer.component.ts`
- `src/app/pages/pvp-generator/pvp-preview.component.ts`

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

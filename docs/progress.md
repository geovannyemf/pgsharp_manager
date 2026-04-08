# Progress — PGSharp Manager

## Estado actual

**Fecha:** 2026-04-07  
**Rama activa:** feature/pvp-generator-sprint-1  
**Estado general:** ✅ DOCUMENTACIÓN, VALIDACIÓN Y ESTRATEGIA COMPLETADAS — PVP Generator listo para implementación skeleton-first

---

## Hitos del proyecto

| Fecha | Hito | Estado |
|-------|------|--------|
| 2026-04-05 | Scaffolding inicial Angular + modelos | ✅ |
| 2026-04-05 | Parser básico del .dat funcionando | ✅ |
| 2026-04-05 | CRUD de Feeds, Raids, Quests, Favs | ✅ |
| 2026-04-05 | Identificación de BUG-01 (feeds mezclados) | ✅ |
| 2026-04-05 | Identificación de BUG-02 (rawDat no persiste) | ✅ |
| 2026-04-06 | FIX-1 a FIX-3: Primera ronda de fixes | ✅ |
| 2026-04-06 | FIX-4 a FIX-7: Segunda ronda de fixes de exportación | ✅ |
| 2026-04-07 | FIX-8: Reimport mostraba 0 items — offset acumulado incorrecto | ✅ |
| 2026-04-07 | Merge a main + push a repositorio remoto | ✅ |
| 2026-04-07 | Validación final: importa OK en UI + acepta en PGSharp | ✅ |

---

## Historial completo de fixes

### FIX-1 — Word-boundary check en parseDat
- **Commit:** `51c8ffb`
- **Problema:** `findKeyIndex()` con word-boundary rechazaba todas las keys
- **Impacto:** Parser no encontraba ninguna sección del .dat
- **Solución:** Remover word-boundary check innecesario — el orden longest-first + `occupiedRanges` ya previene colisiones

### FIX-2 — Persistencia de rawDat en localStorage
- **Commit:** parte de `5f82cf7`
- **Problema:** rawDat no se guardaba entre sesiones
- **Impacto:** Usuario debía recargar el .dat cada vez que abría la app
- **Solución:** Serializar rawDat como Base64 en localStorage

### FIX-3 — Buscar en bytes, no en string
- **Commit:** parte de `5f82cf7`
- **Problema:** exportDat() buscaba en el string decodificado pero calculaba offsets en el buffer original
- **Impacto:** Offsets desalineados por bytes no-UTF8 → exportación corrupta
- **Solución:** Buscar directamente en Uint8Array con `findKeyIndexInBytes()`

### FIX-4 — Export truncaba archivo en primer reemplazo
- **Commit:** `c98fd6c`
- **Problema:** Al reemplazar la primera sección, el buffer se recortaba y las demás secciones desaparecían
- **Impacto:** Archivo exportado con solo 1 sección válida
- **Solución:** Reemplazos de atrás hacia adelante (orden descendente)

### FIX-5 — word-boundary check en findKeyIndexInBytes
- **Commit:** `2342bf4`
- **Problema:** `findKeyIndexInBytes()` tenía word-boundary que prevenía encontrar keys
- **Impacto:** Export no encontraba ninguna sección para reemplazar
- **Solución:** Remover check — la colisión se maneja con `occupiedRanges`

### FIX-6 — Colisión "hlfeeds" dentro de "hlfeedsraid"
- **Commit:** `93e59f9`
- **Problema:** Al buscar `hlfeeds` encontraba su posición dentro de `hlfeedsraid`
- **Impacto:** Export sobreescribía el JSON de raids con el de feeds
- **Solución:** `findKeyIndexInBytesWithExclusion()` — salta rangos ya ocupados

### FIX-7 — Bytes de longitud big-endian no se actualizaban
- **Commit:** `6c97693`
- **Problema:** Java serialization requiere 2 bytes de longitud antes del JSON; no se actualizaban
- **Impacto:** PGSharp leía longitud incorrecta → "Unknown error" al importar
- **Solución:** Calcular y escribir `[len_hi][len_lo]` en posición `idx + keyLen + 1`

### FIX-8 — Offset acumulado incorrecto en múltiples reemplazos
- **Commit:** `d08fce0`
- **Problema:** `lengthOffsetAdjustment` se sumaba a `lengthBytePos` y `oldStart` en cada iteración
- **Impacto:** Con 2+ secciones, los bytes de longitud se escribían en posiciones equivocadas → reimport vacío (0 feeds, 0 raids)
- **Solución:** Remover `lengthOffsetAdjustment` de las posiciones — en orden descendente las posiciones ya son correctas en el buffer actual

---

## Deuda técnica conocida

| Ítem | Prioridad | Notas |
|------|-----------|-------|
| No hay tests automatizados | Media | Se creó `test-fix8.js` con Playwright pero no está integrado en CI |
| localStorage puede desbordarse en archivos grandes | Baja | Considerar IndexedDB si rawDat > 5MB |
| Export sin cambios debería ser idéntico al original | Baja | Validar byte a byte después de round-trip |

---

## PVP Generator — Nueva funcionalidad (2026-04-07)

**Status:** ✅ Análisis, documentación y planificación completados

Se realizó análisis exhaustivo desde 3 perspectivas:

**Arquitecto SR:**
- Decisión: Módulo integrado (no separado) ✅
- Almacenamiento: localStorage separado + export como Feed ✅
- Estructura: 4 servicios + 3 componentes ✅

**Desarrollador SR:**
- API: PVPoke (CORS OK, sin autenticación) ✅
- Rate limit: ~10 req/min (caché 1 hora TTL) ✅
- Error handling: timeout 5s + retry + offline ✅

**Analista SR:**
- 8 User Stories con criterios de aceptación ✅
- 3 sprints: MVP (2d) + Persistencia (2d) + Polish (1d) ✅
- Roadmap futuro: Defenders, Mega, Raids, Attackers, Research ✅

**Documentación entregada:** 13 archivos en `docs/pvp-generator/`
- overview.md (análisis)
- architecture.md (decisiones arquitectónicas)
- api-reference.md (endpoints)
- requirements.md (user stories iniciales)
- implementation.md (código TypeScript listo)
- user-guide.md (guía de usuario)
- wireframe.md (estructura, REVISAR)
- **[ACTUALIZADO] design.md** — Dark mode, Oxanium, 6 ligas, colores cyberpunk
- sprint-plan.md (plan original, REVISAR)
- user-stories.md (original, REVISAR)
- **[NUEVO] validation-vs-prototype.md** — Análisis vs HTML prototipo (5 diferencias clave)
- **[NUEVO] us-sprint1-skeleton.md** — Estrategia skeleton-first: 6 SKEL-US (14 pts) + 2 FUNC-US (21 pts)
- **[NUEVO] QUICK-START.md** — Guía rápida con ejemplo Header Skeleton (código completo)
- README.md (overview)

---

## Repositorio

- **Remoto:** https://github.com/geovannyemf/pgsharp_manager.git
- **Rama principal:** `main`
- **Última acción:** Commit de documentación PVP Generator (9627b51)

# PVP Generator — Sprint Plan

## Sprint 1: MVP - Importar y exportar rankings básico

**Fecha inicio:** 2026-04-07  
**Fecha fin:** 2026-04-09 (2 días)  
**Total puntos:** 26  
**Estado:** 🎯 EN PROGRESO

---

## Objetivo del Sprint

Implementar el flujo completo: **Seleccionar liga → Fetchear desde PVPoke → Preview → Guardar como Feeds**.

Al final del sprint, el usuario puede:
1. ✅ Importar Top 10 de any liga (GL, UL, ML)
2. ✅ Ver tabla preview con datos correctos
3. ✅ Guardar como Feed objects
4. ✅ Exportar .dat con los nuevos feeds
5. ✅ Validar en PGSharp

---

## User Stories Sprint 1

### US-1: Importar Top 10 Great League

**Tipo:** Feature | **Puntos:** 13 | **Prioridad:** P0

**Descripción:**
```
COMO usuario competitivo de Pokémon GO
QUIERO importar automáticamente el top 10 de Great League desde PVPoke
PARA no tener que agregar manualmente cada ranking al .dat
```

**Tareas técnicas:**
- [ ] Crear modelos TypeScript (PvpRanking, PvpLeague, etc)
- [ ] Crear PvpApiService + fetchear desde PVPoke
- [ ] Crear PvpTransformerService (PVPoke → PvpRanking)
- [ ] Crear UI: Selector de liga + tabla preview
- [ ] Validar primeros 5 resultados contra PVPoke

**Criterios de aceptación:**
- [ ] Botón "PVP Generator" visible en sidebar
- [ ] Click muestra modal con selector: GL, UL, ML
- [ ] Click en GL → fetch desde PVPoke
- [ ] Tabla muestra exactamente 10 resultados
- [ ] Primer resultado es Galvantula con IVs 0/15/15
- [ ] Datos coinciden con pvpoke.com/rankings

**Subtarea - Modelos:**
- [ ] `src/app/models/pvp-generator/pvp-ranking.model.ts`
- [ ] Campos: rank, speciesId, name, dexNum, atk, def, hp, level, cp, score, league

**Subtarea - API Service:**
- [ ] `src/app/services/pvp-generator/pvp-api.service.ts`
- [ ] Método: getLeagueRankings(league, topN)
- [ ] URL base: https://pvpoke.com/api/v1/rankings
- [ ] Timeout: 5 segundos
- [ ] Retry: 1 intento con 1s delay

**Subtarea - Transformer:**
- [ ] `src/app/services/pvp-generator/pvp-transformer.service.ts`
- [ ] transformPvpoke(data, league): PvpRanking[]
- [ ] Mapping de PVPoke fields → PvpRanking fields

**Subtarea - UI:**
- [ ] `src/app/pages/pvp-generator/pvp-generator.component.ts` (shell)
- [ ] `src/app/pages/pvp-generator/pvp-importer.component.ts` (selector)
- [ ] `src/app/pages/pvp-generator/pvp-preview.component.ts` (tabla)
- [ ] Template HTML con cards de liga
- [ ] Tabla con columnas: Rank, Pokémon, ATK, DEF, HP, LV, CP, Score

**Testing:**
- [ ] Test manual: ng serve → localhost:4200/pvp
- [ ] Click en GL → verifica que se fetcha
- [ ] Tabla se llena con 10 pokémon
- [ ] Primer resultado es Galvantula

**Notas:**
- Usar Angular signals para estado (currentStep, fetchedRankings, etc)
- HttpClient debe estar importado en app.config.ts
- Reutilizar modelos existentes (DEX_MAP para pokédex)

**DoD (Definition of Done):**
- [ ] Código compilado sin errores
- [ ] Tests manuales pasan
- [ ] Commit hecho con mensaje descriptivo
- [ ] Documentación actualizada

---

### US-2: Importar Ultra League y Master League

**Tipo:** Feature | **Puntos:** 5 | **Prioridad:** P0

**Descripción:**
```
COMO usuario competitivo
QUIERO importar rankings de Ultra League y Master League
PARA cubrir todas las ligas principales (GL, UL, ML)
```

**Tareas técnicas:**
- [ ] Extender selector de liga a UL y ML
- [ ] Validar CP limits: UL 2500, ML 0
- [ ] Testear que cada liga devuelve datos diferentes

**Criterios de aceptación:**
- [ ] Selector de liga muestra 3 opciones: GL, UL, ML
- [ ] GL: CP limit 1500
- [ ] UL: CP limit 2500
- [ ] ML: CP limit 0 (sin límite)
- [ ] Un pokémon puede estar en 3 rankings diferentes (con IVs distintos)
- [ ] Los datos de cada liga son correctos

**Subtarea:**
- [ ] Agregar enum PvpLeagueId con 'gl', 'ul', 'ml'
- [ ] Agregar LEAGUES const con configuración
- [ ] Extender PvpImporterComponent a 3 cards
- [ ] Validar URL: `/all/overall/{cpLimit}/`

**Testing:**
- [ ] Test: GL Galvantula ATK 0, DEF 15, HP 15
- [ ] Test: UL Galvantula diferente IV spread
- [ ] Test: ML Galvantula nivel 51, ATK diferente

**DoD:**
- [ ] Las 3 ligas funcionan
- [ ] Commit hecho

---

### US-4: Exportar rankings como feeds al .dat

**Tipo:** Feature | **Puntos:** 8 | **Prioridad:** P0

**Descripción:**
```
COMO usuario
QUIERO exportar los rankings a mi .dat de PGSharp
PARA usarlos directamente en la app del móvil
```

**Tareas técnicas:**
- [ ] Crear toPvpFeed(ranking): Feed transformer
- [ ] Integrar con StateService.addFeed()
- [ ] Validar que se exportan correctamente en .dat
- [ ] Testear reimport en PGSharp

**Criterios de aceptación:**
- [ ] Botón "Guardar como Feeds" en preview
- [ ] Cada ranking → Feed con IVs exactos
- [ ] Nombre: "[PVP GL #1] Galvantula"
- [ ] IVs: minAtk=maxAtk=atk del ranking, etc
- [ ] Level: exacto del ranking
- [ ] Notificaciones activadas
- [ ] Feeds aparecen en sección Feeds
- [ ] .dat exportado es aceptado por PGSharp
- [ ] Reimport en PGSharp muestra feeds correctos

**Subtarea - Transformer Feed:**
- [ ] Extender PvpTransformerService.toPvpFeed(ranking): Feed
- [ ] Mapear campos PvpRanking → Feed
- [ ] Usar POKEMON_DATA.getDexNumber(speciesId)

**Subtarea - Integration:**
- [ ] Inyectar StateService en PvpGeneratorComponent
- [ ] Llamar state.addFeed(feed) para cada ranking
- [ ] Mostrar notif "✓ 10 feeds guardados"

**Subtarea - Validación:**
- [ ] Descargar .dat
- [ ] Copiar a móvil con PGSharp
- [ ] Import en PGSharp
- [ ] Verificar feeds aparecen con notificaciones

**Testing:**
- [ ] 10 rankings → 10 feeds
- [ ] Nombre formato correcto
- [ ] IVs son 0-15 (válidos)
- [ ] Level 0.5-51 (válido)
- [ ] .dat se exporta sin error
- [ ] PGSharp acepta sin "Unknown error"
- [ ] Reimport muestra feeds correctos

**DoD:**
- [ ] Feeds en StateService
- [ ] .dat válido en PGSharp
- [ ] Commit + push

---

## Tareas de infraestructura

### Setup y integración

**Puntos:** 0 (incluido en US-1)

- [ ] Actualizar `src/app/models/state.model.ts` (agregar pvpRankings field)
- [ ] Actualizar `src/app/app.routes.ts` (agregar ruta /pvp)
- [ ] Agregar link en sidebar
- [ ] Verificar HttpClient en app.config.ts

**DoD:**
- [ ] Rutas funcionan
- [ ] Sidebar tiene link
- [ ] Compilación sin errores

---

## Cronograma

### Día 1 (2026-04-07)

- **Mañana:**
  - [ ] Setup modelos y servicios base (US-1 task 1-3)
  - [ ] PvpApiService funcional (fetch GL)
  - [ ] Integration en app.routes

- **Tarde:**
  - [ ] PvpGeneratorComponent shell
  - [ ] PvpImporterComponent (selector)
  - [ ] Primera tabla preview (US-1 task 4)

**Target:** US-1 y US-2 completamente funcionales

### Día 2 (2026-04-08)

- **Mañana:**
  - [ ] Pulir UI (responsive, estilos)
  - [ ] Validar US-1 datos contra PVPoke
  - [ ] Error handling básico

- **Tarde:**
  - [ ] Implementar US-4 (export como feeds)
  - [ ] Integración StateService
  - [ ] Testing manual en PGSharp

**Target:** US-4 completamente funcional, validado en PGSharp

### Día 3 (2026-04-09) — Buffer/Polish

- **Mañana:**
  - [ ] Bugs encontrados en testing
  - [ ] UI polish (animaciones, responsivo)
  - [ ] Documentación

- **Tarde:**
  - [ ] Testing final
  - [ ] Merge a main
  - [ ] Demo

**Target:** Sprint completado, listo para producción

---

## Dependencias bloqueantes

```
None — Sprint es self-contained.

Suposiciones:
- ✓ HttpClient ya está en app.config
- ✓ StateService tiene método addFeed()
- ✓ POKEMON_DATA tiene getDexNumber()
- ✓ NotifService funciona
```

---

## Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|-----------|
| PVPoke API cambia formato | Baja | Alto | Validar contra schema, logs detallados |
| CORS bloqueado | Media | Medio | Usar proxy si es necesario, documentar |
| Desalineación de IVs | Media | Alto | Validar contra .dat real, test byte-to-byte |
| Rendimiento en tabla 50+ | Baja | Bajo | Virtual scroll si es necesario (Sprint 2+) |

---

## Criterios de éxito del Sprint

✅ **Definition of Success:**

- [ ] US-1, US-2 y US-4 completamente implementadas
- [ ] Top 10 de GL, UL, ML se importan correctamente
- [ ] Datos coinciden con PVPoke
- [ ] Feeds se crean y exportan sin error
- [ ] .dat aceptado por PGSharp
- [ ] Reimport muestra feeds correctamente
- [ ] Cero breaking changes
- [ ] Documentación actualizada
- [ ] Código compilado sin warnings

---

## Métricas

**Velocity:** 26 puntos (baseline)  
**Burndown:** Por completo al final del sprint  

**KPIs a trackear:**
- Tiempo de fetch: < 2 segundos (sin red lenta)
- Errores en testing: 0 blockers al final
- Cobertura de tests: Tests manuales en todos los caminos

---

## Next Sprint (Sprint 2)

Candidatos para Sprint 2 (2026-04-10):

- [ ] US-3 — Persistencia en localStorage (TTL, caché)
- [ ] US-5 — Vista previa (mejorada, scroll, etc)
- [ ] US-6 — Selector Top N (5, 10, 25, 50, custom)
- [ ] US-7 — Manejo de errores (offline, timeout, retry)
- [ ] US-8 — Filtrado y búsqueda en tabla

**Total puntos Sprint 2:** 16 puntos (2 días)

---

## Notas para el equipo

1. **Validación contra PVPoke:** Antes de marcar como done, correr fetch real y comparar primeros 5 resultados.
2. **IVs exactos:** Los IVs son críticos — si fallan, PGSharp rechaza. Doble check en testing.
3. **Responsive:** Testear en mobile (< 640px) y desktop. Tabla debe tener scroll horizontal.
4. **Error messages:** Usar NotifService para todos los errores (timeout, CORS, etc).
5. **Commits:** Hacer commits pequeños y frecuentes (1 US = 3-5 commits).


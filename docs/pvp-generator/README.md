# PVP Generator — Documentación completa

## Índice de documentos

Guía de lectura por rol:

### 👤 Para **Usuarios finales**

Lee estos documentos **en este orden:**

1. [**overview.md**](overview.md) — Qué es y para qué sirve (2 min)
2. [**user-guide.md**](user-guide.md) — Cómo usar paso a paso (5 min)

**Resultado esperado:** Entiendes cómo importar rankings y exportarlos a PGSharp.

---

### 👨‍💻 Para **Developers**

Lee estos documentos **en este orden:**

1. [**overview.md**](overview.md) — Propósito general del módulo (2 min)
2. [**architecture.md**](architecture.md) — Decisiones y estructura (15 min)
3. [**api-reference.md**](api-reference.md) — Endpoints de PVPoke (5 min)
4. [**implementation.md**](implementation.md) — Código paso a paso (30 min)
5. [**requirements.md**](requirements.md) — USs y criterios de aceptación (10 min)

**Resultado esperado:** Puedes implementar el módulo completo sin preguntas.

**Stack técnico requerido:**
- Angular 19+
- TypeScript 5+
- HttpClient
- Signals (@angular/core)
- RxJS (observables, operadores)

---

### 🏗️ Para **Arquitectos**

Lee estos documentos **en este orden:**

1. [**overview.md**](overview.md) — Contexto y por qué (2 min)
2. [**architecture.md**](architecture.md) — Decisiones clave (20 min)
3. [**requirements.md**](requirements.md) — User stories y backlog (10 min)

**Resultado esperado:** Entiendes las decisiones y puedes validarlas con stakeholders.

**Decisiones clave:**
- ✅ Módulo integrado (no separado)
- ✅ localStorage para rankings (no .dat)
- ✅ Exportar como Feeds (compatible con PGSharp)
- ✅ Reutilizar StateService existente

---

### 📊 Para **Product Owners / Managers**

Lee estos documentos **en este orden:**

1. [**overview.md**](overview.md) — El "qué" y el "por qué" (3 min)
2. [**requirements.md**](requirements.md) — User stories y priorización (10 min)

**Resultado esperado:** Entiendes el alcance, priorización y roadmap.

**Roadmap:**
- **Sprint 1:** MVP (GL, UL, ML + export)
- **Sprint 2:** Persistencia y UX
- **Sprint 3:** Filtrado y búsqueda
- **Futuro:** Defenders, Mega, Raids, Attackers, Research

---

## Resumen ejecutivo

### El problema

Agregar rankings de PVP manualmente es:
- Tedioso (1-2 horas por liga)
- Propenso a errores (IVs incorrectos)
- No escalable (cada actualización de meta = rehacerlo todo)

### La solución

**PVP Generator** — módulo que:
- Fetcha automáticamente desde PVPoke.com
- Muestra preview interactiva
- Convierte a Feeds de PGSharp
- Exporta al .dat con 2 clicks

### Tiempo de implementación

- **MVP (GL/UL/ML):** 2 días (Sprint 1)
- **Completo (+ persistencia + UX):** 4 días (Sprint 1-2)
- **Pulido (filtrado, búsqueda, etc):** 5 días (Sprint 1-3)

### Riesgo

✅ **BAJO**
- API pública y confiable (PVPoke)
- localStorage separado (no afecta .dat existente)
- Componentes desacoplados
- Zero breaking changes

---

## Estadísticas

| Métrica | Valor |
|---------|-------|
| Líneas de código nuevas | ~1,000 |
| Servicios nuevos | 4 |
| Componentes nuevos | 3 |
| Puntos de historia | 39 |
| Sprints | 3 |
| Documentación | 5 archivos |
| Test coverage (recomendado) | 80%+ |

---

## Roadmap futuro (Post-MVP)

Una vez que Rankings esté estable, agregar (mismo patrón):

1. **Top Defenders** — Mejores pokémon para defender gimnasios
2. **Mega Evolutions** — Evoluciones mega con bonus
3. **Raid Counters** — Mejores atacantes para raids
4. **Top Attackers** — DPS general para contenido PvE
5. **Research Rewards** — Misiones raras (Rare Candy, Mega Energy, Stardust)

Cada uno reutilizaría:
- PvpApiService (con endpoints diferentes)
- PvpTransformerService (adaptar transformaciones)
- PvpCacheService (mismo caché)
- UI (adaptada pero componentes similares)

---

## Contacto

Para preguntas:
- **Implementación:** Ver [implementation.md](implementation.md)
- **Errores en producción:** Ver troubleshooting en [user-guide.md](user-guide.md)
- **Cambios arquitectónicos:** Actualizar [architecture.md](architecture.md)

---

## Versión

- **Documentación:** v1.0
- **Fecha:** 2026-04-07
- **Status:** Plan aprobado, listo para implementación


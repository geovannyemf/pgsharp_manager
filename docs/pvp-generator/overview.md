# PVP Generator — Overview

## ¿Qué es?

**PVP Generator** es un módulo que automatiza la importación de rankings de PVP (Pokémon GO Competitive) desde la API pública de **PVPoke**.

Permite al usuario:
- Importar los mejores pokémon para cada liga (Great League, Ultra League, Master League)
- Ver sus IVs óptimos y niveles recomendados
- Convertirlos automáticamente en **Feeds** (filtros de PGSharp)
- Exportar todo al `.dat` de PGSharp

---

## Por qué existe

### El problema original

El usuario quería tener los mejores pokémon para competir en Pokémon GO pero:

1. **Tedioso manual:** Agregar cada ranking uno a uno es muy lento
2. **Propenso a errores:** Es fácil cometer errores en IVs, niveles, etc
3. **Baja escalabilidad:** Si hay actualización de meta, hay que rehacerlo todo
4. **Falta de automatización:** No existía un flujo automático

### La solución

Conectar PGSharp Manager con **PVPoke** (comunidad de competitive PvP) para traer automáticamente los rankings actualizados, con datos verificados.

---

## Cómo funciona

### Flujo de alto nivel

```
1. Usuario abre "PVP Generator" en la app
        ↓
2. Selecciona una liga: Great League, Ultra League o Master League
        ↓
3. Elige cuántos top N rankings importar (default: 10)
        ↓
4. App fetcha desde PVPoke.com/api/v1/rankings
        ↓
5. Se muestra tabla preview con:
   - Rank | Pokémon | IVs (ATK/DEF/HP) | Level | CP | Score
        ↓
6. Usuario puede revisar y editar si quiere
        ↓
7. Click "Guardar como Feeds" → convierte a Feed objects
        ↓
8. Los feeds aparecen en sección Feeds
        ↓
9. Al exportar .dat → incluye los nuevos feeds
        ↓
10. Importa en PGSharp → ve las notificaciones
```

### Datos de ejemplo

**Great League (CP ≤ 1500)** — Top 3:

```
Rank 1: Galvantula
  IVs: ATK 0, DEF 15, HP 15
  Level: 51
  CP: 1499
  Score: 50.0
  
Rank 2: Crobat
  IVs: ATK 0, DEF 14, HP 15
  Level: 51
  CP: 1499
  Score: 49.5
  
Rank 3: Scrafty
  IVs: ATK 0, DEF 13, HP 15
  Level: 50
  CP: 1500
  Score: 48.2
```

---

## Integración con el resto del sistema

### Almacenamiento

```
┌─────────────────────────────────────┐
│ PVPoke API                          │
│ (https://pvpoke.com/api/v1/...)    │
└────────────┬────────────────────────┘
             ↓
┌─────────────────────────────────────┐
│ localStorage['pgsharp_pvp']         │
│ (persistencia local entre sesiones) │
└────────────┬────────────────────────┘
             ↓
    Dos destinos:
    ↙              ↘
JSON backup    Feed objects
(exportable)   (en .dat)
```

### Relación con StateService

- **PVP Rankings** se almacenan en localStorage aparte (sin afectar .dat existente)
- Cuando exportas "como Feeds", se convierten en `Feed` objects y se guardan en `state.service.ts`
- Los Feeds se exportan normalmente en la sección `hlfeeds` del .dat
- **Ventaja:** Bajo riesgo, no modifica el parser binario existente

---

## Fases de desarrollo

### Fase 1: Setup y documentación
- Crear modelos TypeScript
- Crear servicios de lógica
- Documentar arquitectura

### Fase 2: Componentes UI
- Selector de liga
- Tabla de preview
- Modal de importación

### Fase 3: Exportación
- Transformador: PvpRanking → Feed
- Integración con StateService
- Validación de .dat

### Fase 4: Persistencia y Polish
- Cache en localStorage
- Manejo de errores
- Tests manuales

---

## Roadmap futuro

Una vez que Rankings esté listo, se pueden agregar similar (mismo patrón):

- **Top Defenders** — Pokémon mejores para defender gimnasios
- **Mega Evolutions** — Evoluciones mega con bonus de ataque
- **Raids** — Pokémon mejores para raids y contadores
- **Top Attackers** — Atacantes generales para PvE
- **Research** — Misiones con recompensas raras (Rare Candy, Mega Energy, Stardust)

Cada uno seguiría el mismo flujo: **Fetch → Transform → Preview → Export as Feeds/Raids/Quests**

---

## Stack técnico

- **API:** PVPoke (https://pvpoke.com/api/v1/)
- **Auth:** Ninguna (público)
- **Rate limit:** ~10 req/min recomendado
- **CORS:** ✅ Permitido
- **Cache:** localStorage (1 hora TTL)

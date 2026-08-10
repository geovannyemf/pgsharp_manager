# Design: PvP Feed Naming + Ligas Dinamicas

**Fecha:** 2026-07-10
**US relacionadas:** US-013, US-014

---

## Resumen

Dos mejoras al PvP Generator:

1. **US-013** — Cambiar nombre del feed de `[PVP GL #1] Lickilicky` a `Lickilicky GL Rank 1`
2. **US-014** — Ligas dinamicas desde `gamemaster.json` de PVPoke con chips horizontales

US-015 (temporales) queda absorbida por US-014: el enfoque dinamico cubre permanentes
y temporales sin distincion.

---

## Decision clave: lista dinamica vs hardcodeada

PVPoke expone el array `cups` en `gamemaster.json` (ya descargado por la app).
Cada cup tiene `name`, `title` y `league` (CP limit).

Con lista dinamica:
- Cups nuevas aparecen automaticamente sin cambios de codigo
- Cups inactivas muestran chip deshabilitado (404 en fetch)
- Una sola fuente de verdad: el gamemaster de PVPoke

Con lista hardcodeada: requiere edicion de codigo por cada cup nueva. Descartado.

---

## US-013: Nomenclatura de feeds

### Cambio

```ts
// pvp-exporter.service.ts
private leagueAbbr(cup: string): string {
  // GL/UL/ML como casos especiales; resto en mayusculas
  const map: Record<string, string> = {
    all:    'GL',  // great league usa path 'all'
    ultra:  'UL',
    master: 'ML',
  };
  return map[cup] ?? cup.toUpperCase();
}

// template (linea 14):
name: `${r.pokemon} ${this.leagueAbbr(league)} Rank ${r.rank}`,
```

### Archivos

| Archivo | Cambio |
|---------|--------|
| `pvp-exporter.service.ts` | Template campo `name` + helper `leagueAbbr` |

---

## US-014: Ligas dinamicas con chips

### Flujo de datos

```
App inicia
  -> PvpLevelService.fetchGameMaster() [ya existente, US-011]
  -> getCups() extrae gamemaster.cups, filtra 'all' y 'custom'
  -> Componente renderiza chips dinamicos

Usuario selecciona chip (cup)
  -> PvpApiService.getLeagueRankings(cup.name, cup.league)
  -> PvpRankingsService.fetchLeagueRankings(cup.name, cup.league)
  -> URL: rankings/{path}/overall/rankings-{cup.league}.json
     Excepcion: great/ultra/master usan 'all' como path
  -> 200: rankings enriquecidos -> tabla + feed
  -> 404: CupNotAvailableError -> chip deshabilitado
```

### Nuevo modelo

```ts
export interface CupDefinition {
  name: string;    // id para URL y feed (ej: 'catch')
  title: string;   // label en chip (ej: 'Catch Cup')
  league: number;  // CP limit; fallback 1500 si ausente
}
```

### URL pattern

Las 3 ligas base son excepcion al patron general:

| name | path en URL |
|------|-------------|
| great | all |
| ultra | all |
| master | all |
| cualquier otro | {name} |

URL: `https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings/{path}/overall/rankings-{league}.json`

### Cups confirmadas en PVPoke (julio 2026)

✅ great (all/1500), ultra (all/2500), master (all/10000), little (500),
   catch (1500), fantasy (2500), premier (10000), remix (1500)

### Archivos

| Archivo | Cambio |
|---------|--------|
| `pvp-ranking.model.ts` | Agregar `CupDefinition` |
| `pvp-level.service.ts` | `getCups()` desde gamemaster |
| `pvp-rankings.service.ts` | URL dinamica; `CupNotAvailableError` en 404 |
| `pvp-api.service.ts` | Recibe `cpLimit` como param; elimina mapas hardcodeados |
| Componente selector | Chips dinamicos + estado unavailable |

---

## Orden de implementacion

1. **US-013** — 1 linea + helper; sin dependencias externas
2. **US-014** — depende del helper `leagueAbbr` de US-013

---

## Verificacion

### US-013
- GL rank 1 Lickilicky → `Lickilicky GL Rank 1`
- Catch Cup rank 1 Mandibuzz → `Mandibuzz CATCH Rank 1`

### US-014
- Chips generados desde gamemaster, no hardcodeados
- Cup inactiva → chip gris + "No disponible"
- Cup nueva en gamemaster → aparece sin cambios de codigo
- GL/UL/ML sin regresiones

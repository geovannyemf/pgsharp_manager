# PVP Generator — API Reference

## PVPoke API

### Base URL

```
https://pvpoke.com/api/v1/rankings
```

### Endpoints principales

#### 1. League Rankings (Ranking por liga)

```
GET /rankings/{cup}/overall/{cpLimit}/
```

**Parámetros:**
- `cup` (string): Tipo de copa
  - `all` — Rankings generales (default)
  - `premier` — Premier Cup (sin legendaríos)
  - `remix` — Remix Cup (pokémon limitados)
  - `retro` — Retro Cup (generación 1-4 solo)
  - `limited` — Limited Cup (rotativo)

- `cpLimit` (number): Límite de CP
  - `1500` — Great League
  - `2500` — Ultra League
  - `0` o sin especificar — Master League (sin límite)

**Ejemplo de llamada:**

```
GET https://pvpoke.com/api/v1/rankings/all/overall/1500/
GET https://pvpoke.com/api/v1/rankings/all/overall/2500/
GET https://pvpoke.com/api/v1/rankings/all/overall/10000/
```

**Respuesta (array de pokémon):**

```json
[
  {
    "speciesId": "galvantula",
    "speciesName": "Galvantula",
    "dex": 596,
    "score": 50.0,
    "ivs": {
      "atk": 0,
      "def": 15,
      "hp": 15,
      "level": 51,
      "cp": 1499
    }
  },
  {
    "speciesId": "crobat",
    "speciesName": "Crobat",
    "dex": 169,
    "score": 49.5,
    "ivs": {
      "atk": 0,
      "def": 14,
      "hp": 15,
      "level": 51,
      "cp": 1499
    }
  }
]
```

**Campos:**
- `speciesId` — ID único de la especie (usado para mapeo)
- `speciesName` — Nombre del pokémon
- `dex` — Número Pokédex
- `score` — Puntuación (ELO aproximado, más alto = mejor)
- `ivs.atk` — IV de Ataque (0-15)
- `ivs.def` — IV de Defensa (0-15)
- `ivs.hp` — IV de HP (0-15)
- `ivs.level` — Nivel recomendado para alcanzar el CP limit (0.5-51)
- `ivs.cp` — CP alcanzable con esos IVs y nivel

---

#### 2. Team Meta (Meta de equipos)

```
GET /rankings/{cup}/team/{cpLimit}/
```

Similar al anterior pero ordenado por sinergia de equipo (futuro).

---

#### 3. Lead Meta (Meta de líderes)

```
GET /rankings/{cup}/leads/{cpLimit}/
```

Similar al anterior pero pokémon usados como switch inicial (futuro).

---

## Response Format

### Estructura esperada por PvpRanking

```typescript
interface PvpokePokemon {
  speciesId: string;       // ej: "galvantula"
  speciesName: string;     // ej: "Galvantula"
  dex?: number;            // ej: 596 (puede estar o no)
  score?: number;          // ej: 50.0
  
  ivs: {
    atk: number;           // 0-15
    def: number;           // 0-15
    hp: number;            // 0-15
    level: number;         // 0.5-51
    cp: number;            // CP alcanzable
  }
}
```

**Validación requerida:**
```typescript
// IVs deben estar en rango [0-15]
if (data.ivs.atk < 0 || data.ivs.atk > 15) throw new Error('Invalid ATK');

// Level debe estar en rango [0.5-51]
if (data.ivs.level < 0.5 || data.ivs.level > 51) throw new Error('Invalid level');

// CP debe ser > 0
if (data.ivs.cp <= 0) throw new Error('Invalid CP');
```

---

## Rate Limiting

PVPoke no impone rate limit oficial, pero se recomienda:

```
Max ~10 requests/min
Max ~100 requests/hour
```

**Estrategia en la app:**
- Cache en localStorage con TTL de 1 hora
- No refetch si datos son recientes
- Mostrar timestamp: "Actualizado hace 45 min"
- Botón "Refresh" con cooldown de 5 minutos

---

## CORS

✅ **Permitido** — PVPoke tiene CORS configurado correctamente

```
Access-Control-Allow-Origin: *
```

Sin necesidad de proxy o autenticación.

---

## Error Handling

### HTTP Status Codes

| Código | Significado | Acción |
|--------|-------------|--------|
| 200 | OK | Procesar respuesta |
| 404 | Not Found | Validar parámetros (cup/cpLimit) |
| 503 | Service Unavailable | Usar caché, mostrar advertencia |
| Timeout | > 5s | Cancelar, permitir reintentar |

### Errores comunes

**1. CORS bloqueado**
```
Error: No 'Access-Control-Allow-Origin' header
→ Usuario está en proxy corporativo
→ Sugerir VPN o contactar admin de red
```

**2. Respuesta vacía**
```
HTTP 200 pero body: []
→ Validar parámetros: ¿cup existe? ¿cpLimit válido?
→ Mostrar: "No hay datos para esa liga"
```

**3. Timeout (> 5s)**
```
→ Red lenta
→ Permitir retry automático (1 intento más)
→ Si falla: "PVPoke no responde, intente más tarde"
```

---

## Datos de ejemplo (Validación)

### Great League (CP ≤ 1500) — Top 3 (2026-04)

```json
[
  {
    "speciesId": "galvantula",
    "speciesName": "Galvantula",
    "dex": 596,
    "score": 50.0,
    "ivs": {
      "atk": 0,
      "def": 15,
      "hp": 15,
      "level": 51,
      "cp": 1499
    }
  },
  {
    "speciesId": "crobat",
    "speciesName": "Crobat",
    "dex": 169,
    "score": 49.5,
    "ivs": {
      "atk": 0,
      "def": 14,
      "hp": 15,
      "level": 51,
      "cp": 1499
    }
  },
  {
    "speciesId": "scrafty",
    "speciesName": "Scrafty",
    "dex": 560,
    "score": 48.2,
    "ivs": {
      "atk": 0,
      "def": 13,
      "hp": 15,
      "level": 50,
      "cp": 1500
    }
  }
]
```

**Valida con:**
```typescript
assert(data[0].speciesId === 'galvantula');
assert(data[0].ivs.atk === 0);
assert(data[0].ivs.def === 15);
assert(data[0].ivs.hp === 15);
assert(data[0].ivs.level === 51);
assert(data[0].ivs.cp === 1499);
```


# PVP Generator — User Stories (Requerimientos formales)

## Sprint 1 — User Stories

---

## 🎯 US-1: Importar Top 10 Great League

**ID:** PVP-US-001  
**Prioridad:** P0 (MVP)  
**Puntos de historia:** 13  
**Tipo:** Feature  
**Sprint:** 1  
**Status:** Pendiente

### Descripción

```
COMO usuario competitivo de Pokémon GO
QUIERO importar automáticamente el top 10 de Great League desde PVPoke
PARA no tener que agregar manualmente cada ranking al .dat
```

### Criterios de aceptación (AC)

```
Escenario 1: Usuario navega a PVP Generator
  DADO que el usuario está en la app PGSharp Manager
   CUANDO hace click en "PVP Generator" en la barra lateral
   ENTONCES se abre la pantalla de PVP Generator
    Y se muestra selector con 3 ligas: Great League, Ultra League, Master League

Escenario 2: Usuario selecciona Great League
  DADO que el usuario está en la pantalla de selector
   CUANDO hace click en la card "Great League"
   ENTONCES la app comienza a fetchar datos de PVPoke
    Y se muestra un spinner/loading
    Y el usuario ve "Importando Great League..."

Escenario 3: Datos se traen correctamente
  DADO que el fetch se completó exitosamente
   CUANDO la respuesta llega de PVPoke
   ENTONCES se muestra una tabla con exactamente 10 pokémon
    Y la tabla tiene columnas: Rank, Pokémon, ATK, DEF, HP, LV, CP, Score
    Y el primer resultado es "Galvantula" con IVs: ATK=0, DEF=15, HP=15
    Y el nivel es 51
    Y el CP es 1499
    Y todos los datos coinciden con pvpoke.com/rankings/all/overall/1500

Escenario 4: Tabla está completa y visible
  DADO que se muestra la tabla de resultados
   CUANDO el usuario la revisa
   ENTONCES puede ver todos los 10 pokémon
    Y hay scroll horizontal si es necesario (mobile)
    Y los números de IVs están bien alineados
    Y el contraste es suficiente (WCAG AA mínimo)

Escenario 5: Validación de datos
  DADO que la tabla está llena
   CUANDO se revisan los datos
   ENTONCES todos los IVs están en rango [0-15]
    Y todos los levels están en rango [0.5-51]
    Y los CP están dentro de límite 1500 para GL
```

### Criterios de rechazo (CR)

```
✗ La tabla muestra menos de 10 resultados
✗ Los datos no coinciden con PVPoke (diferencias en IVs o levels)
✗ La interfaz se ve "cortada" o ilegible en mobile
✗ El usuario no puede ver claramente qué pokémon es el #1
✗ La tabla está vacía o muestra error sin contexto
✗ El timeout no funciona (respuesta >5s cuelga la UI)
```

### Notas técnicas

```
API Endpoint: https://pvpoke.com/api/v1/rankings/all/overall/1500/
Timeout: 5 segundos máximo
Retry: 1 intento automático con 1s delay
Rate limit: ~10 req/min (respetar)
CORS: ✓ Permitido en PVPoke

Mapping de campos (PVPoke → PvpRanking):
- speciesId (PVPoke) → speciesId (PvpRanking)
- speciesName → name
- dex → dexNum (o extraer de DEX_MAP)
- score → score
- ivs.atk → atk
- ivs.def → def
- ivs.hp → hp
- ivs.level → level
- ivs.cp → cp
- (derivado) rank → index + 1
- (derivado) league → 'gl'
```

### Archivos a crear/modificar

```
CREAR:
- src/app/models/pvp-generator/pvp-ranking.model.ts
- src/app/services/pvp-generator/pvp-api.service.ts
- src/app/services/pvp-generator/pvp-transformer.service.ts
- src/app/pages/pvp-generator/pvp-generator.component.ts
- src/app/pages/pvp-generator/pvp-importer.component.ts
- src/app/pages/pvp-generator/pvp-preview.component.ts
- src/app/pages/pvp-generator/pvp-generator.component.html

MODIFICAR:
- src/app/models/state.model.ts (agregar pvpRankings field)
- src/app/app.routes.ts (agregar ruta /pvp)
- src/app/app.component.ts (agregar link sidebar)
```

### Testing

**Test manual:**
```
1. npm start → localhost:4200
2. Click en "PVP Generator" en sidebar
3. Verifica que aparecen 3 cards de liga
4. Click en "Great League"
5. Espera el spinner (máx 2s)
6. Verifica tabla con 10 pokémon
7. Verifica primer resultado: Galvantula 0/15/15 LV 51 CP 1499
8. Compara con https://pvpoke.com/rankings/all/overall/1500 (los primeros 5)
9. Verifica responsive en mobile view (DevTools)
10. Si todo OK → AC completado
```

**Validación contra PVPoke:**
```
Run: curl 'https://pvpoke.com/api/v1/rankings/all/overall/1500/' | jq '.[0]'
Expected:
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
}
Compare with app output
```

### Definition of Done

- [ ] Código compilado sin errores ni warnings
- [ ] HttpClient funciona (GET a https://pvpoke.com)
- [ ] Tabla renderiza 10 pokémon
- [ ] Datos coinciden con PVPoke (validado)
- [ ] Tests manuales pasan
- [ ] Responsive en mobile/tablet/desktop
- [ ] No hay breaking changes en módulos existentes
- [ ] Commit hecho: "feat: implement PVP GL importer (US-1)"
- [ ] Documentación de code comentada donde sea compleja

---

## 🎯 US-2: Importar Ultra League y Master League

**ID:** PVP-US-002  
**Prioridad:** P0 (MVP)  
**Puntos de historia:** 5  
**Tipo:** Feature  
**Sprint:** 1  
**Depende de:** US-1  
**Status:** Pendiente

### Descripción

```
COMO usuario competitivo
QUIERO importar rankings de Ultra League y Master League
PARA cubrir todas las ligas principales (GL, UL, ML)
```

### Criterios de aceptación

```
Escenario 1: Selector muestra 3 ligas
  DADO que el usuario está en PVP Generator
   CUANDO ve el selector de liga
   ENTONCES hay 3 opciones visibles:
    - Great League (CP ≤ 1500)
    - Ultra League (CP ≤ 2500)
    - Master League (Sin límite CP)

Escenario 2: Ultra League se importa correctamente
  DADO que el usuario selecciona Ultra League
   CUANDO la app fetcha de PVPoke
   ENTONCES se muestra tabla con ranking de UL
    Y el URL de fetch es: /api/v1/rankings/all/overall/2500/
    Y los datos son distintos a GL
    Y los pokémon pueden tener levels diferentes a GL

Escenario 3: Master League se importa correctamente
  DADO que el usuario selecciona Master League
   CUANDO la app fetcha de PVPoke
   ENTONCES se muestra tabla con ranking de ML
    Y el URL de fetch es: /api/v1/rankings/all/overall/0/ (o sin cpLimit)
    Y los datos incluyen legendarios y megas
    Y los pokémon pueden estar a nivel 51 incluso sin CP limit

Escenario 4: Un pokémon puede estar en 3 ligas distintas
  DADO que Galvantula aparece en GL, UL y ML (probables)
   CUANDO el usuario importa cada liga
   ENTONCES verá a Galvantula 3 veces
    CON IVs diferentes en cada liga
    CON levels diferentes en cada liga
    CON CP diferentes en cada liga

Escenario 5: Diferenciación visual
  DADO que se importa una liga
   CUANDO se muestra la tabla
   ENTONCES el nombre de la liga aparece claramente en el header
    Y el color o icono refleja la liga (GL=azul, UL=verde, ML=púrpura)
    Y el usuario sabe qué datos está viendo
```

### Notas técnicas

```
Enums y constantes:
export enum PvpLeagueId { 'gl' | 'ul' | 'ml' }
export const LEAGUES = {
  gl: { id: 'gl', name: 'Great League', cpLimit: 1500 },
  ul: { id: 'ul', name: 'Ultra League', cpLimit: 2500 },
  ml: { id: 'ml', name: 'Master League', cpLimit: 0 },
}

URLs por liga:
GL: /api/v1/rankings/all/overall/1500/
UL: /api/v1/rankings/all/overall/2500/
ML: /api/v1/rankings/all/overall/0/

Ejemplo de pokémon en 3 ligas:
Gyarados GL: Level 15, CP ~1500, ATK 12, DEF 10, HP 12
Gyarados UL: Level 40, CP ~2500, ATK 14, DEF 11, HP 13
Gyarados ML: Level 51, CP 4000+, ATK 15, DEF 15, HP 15
```

### Definition of Done

- [ ] PvpImporterComponent muestra 3 cards (no 1)
- [ ] Cada card tiene nombre y CP limit correctos
- [ ] El click en cada una fetcha del endpoint correcto
- [ ] UL y ML devuelven datos diferentes a GL
- [ ] Validado: un pokémon en GL vs UL tiene IVs distintos
- [ ] Commit: "feat: add UL and ML importer (US-2)"

---

## 🎯 US-4: Exportar rankings como feeds al .dat

**ID:** PVP-US-004  
**Prioridad:** P0 (MVP)  
**Puntos de historia:** 8  
**Tipo:** Feature  
**Sprint:** 1  
**Depende de:** US-1, US-2  
**Status:** Pendiente

### Descripción

```
COMO usuario
QUIERO exportar los rankings a mi .dat de PGSharp
PARA usarlos directamente en la app del móvil
```

### Criterios de aceptación

```
Escenario 1: Botón "Guardar como Feeds" en preview
  DADO que la tabla de preview está visible
   CUANDO el usuario revisa los datos
   ENTONCES hay un botón "Guardar como Feeds"
    Y el botón está enabled (no deshabilitado)
    Y al hacer click muestra notif "Guardando..."

Escenario 2: Ranking se convierte a Feed
  DADO que el usuario hace click en "Guardar"
   CUANDO la conversión ocurre
   ENTONCES cada ranking se transforma en un Feed object
    Y el Feed tiene estructura:
      name: "[PVP GL #1] Galvantula"
      pokemons: [596] (dexNum)
      level: 51
      lvmax: 51 (ceil del level)
      minAtk: 0, maxAtk: 0 (exacto del ranking)
      minDef: 15, maxDef: 15 (exacto del ranking)
      minSta: 15, maxSta: 15 (exacto del ranking)
      notif: true (activado por defecto)
      (resto de campos Feed con defaults)

Escenario 3: Feeds aparecen en sección Feeds
  DADO que se guardaron 10 feeds
   CUANDO el usuario navega a la sección "Feeds"
   ENTONCES ve los 10 feeds nuevos
    Y el nombre de cada uno es "[PVP GL #N] Pokémon"
    Y pueda ver que tienen los IVs exactos

Escenario 4: .dat se exporta correctamente
  DADO que los feeds están guardados
   CUANDO el usuario hace "Exportar .dat"
   ENTONCES el archivo descargado contiene los feeds
    Y en la sección hlfeeds están los 10 feeds nuevos
    Y el archivo es válido (validar estructura binaria)

Escenario 5: PGSharp acepta el .dat sin error
  DADO que el .dat fue descargado
   CUANDO se copia al móvil y se importa en PGSharp
   ENTONCES PGSharp acepta el archivo
    Y muestra "Import successful" (o similar)
    Y NO muestra "Unknown error"
    Y los feeds aparecen en la app

Escenario 6: Re-import en PGSharp muestra feeds correctos
  DADO que PGSharp importó el .dat
   CUANDO el usuario abre PGSharp y vuelve a la sección de Feeds
   ENTONCES ve los 10 feeds PVP
    Y cada uno tiene el nombre "[PVP GL #N] Pokémon"
    Y las notificaciones funcionan correctamente
    Y los IVs son exactos (se puede validar en feed details)
```

### Notas técnicas

```
Transformación PvpRanking → Feed:

Input: PvpRanking {
  rank: 1,
  speciesId: 'galvantula',
  name: 'Galvantula',
  dexNum: 596,
  atk: 0,
  def: 15,
  hp: 15,
  level: 51,
  cp: 1499,
  score: 50.0,
  league: 'gl'
}

Output: Feed {
  name: '[PVP GL #1] Galvantula',
  checkAll: false,
  pokemons: [596],
  level: 51,
  lvmax: 51,
  minIV: 0,
  maxIV: 100,
  minAtk: 0,
  maxAtk: 0,
  minDef: 15,
  maxDef: 15,
  minSta: 15,
  maxSta: 15,
  attrMode: 0,
  gender: 0,
  form: 0,
  size: 0,
  onlyShiny: false,
  shiny: true,
  notif: true,
  distance: 0,
  priority: 0,
  sortValue: 0,
  sortDirection: 0
}

Método en PvpTransformerService:
toPvpFeed(ranking: PvpRanking): Feed {
  return {
    name: `[PVP ${ranking.league.toUpperCase()} #${ranking.rank}] ${ranking.name}`,
    checkAll: false,
    pokemons: [ranking.dexNum],
    level: Math.floor(ranking.level),
    lvmax: Math.ceil(ranking.level),
    minIV: 0,
    maxIV: 100,
    minAtk: ranking.atk,
    maxAtk: ranking.atk,
    minDef: ranking.def,
    maxDef: ranking.def,
    minSta: ranking.hp,
    maxSta: ranking.hp,
    attrMode: 0,
    gender: 0,
    form: 0,
    size: 0,
    onlyShiny: false,
    shiny: true,
    notif: true,
    distance: 0,
    priority: 0,
    sortValue: 0,
    sortDirection: 0,
  };
}
```

### Testing

**Test en app:**
```
1. Importar GL (US-1)
2. Click "Guardar como Feeds"
3. Notif "10 feeds guardados"
4. Navegar a Feeds
5. Verificar que aparecen 10 feeds nuevos
6. Verificar nombre: "[PVP GL #1] Galvantula", "[PVP GL #2] Crobat", etc
7. Hacer click en un feed → editar → verificar IVs exactos
8. Exportar .dat desde la app
9. Descargar archivo .dat
```

**Test en PGSharp (móvil):**
```
1. Conectar móvil a PC
2. Copiar .dat descargado a carpeta de PGSharp
3. Abrir PGSharp → Settings → Import
4. Seleccionar .dat
5. Esperar a que se importe (progress bar)
6. Verificar: "Import successful" ✓
7. Navegar a Feed list
8. Buscar feeds con "[PVP GL #" en el nombre
9. Debería haber exactamente 10 feeds nuevos
10. Click en uno → verificar IVs (ej: 0/15/15 para Galvantula)
11. Caminar afuera y verificar que aparecen notificaciones cuando ve ese pokémon
```

**Validación de .dat:**
```
Estructura esperada en hlfeeds:
- Sección hlfeeds contiene JSON
- JSON es array de Feed objects
- Cada feed tiene name "[PVP GL #N] ..."
- Cada feed tiene pokemons: [596]
- Cada feed tiene minAtk, maxAtk, minDef, maxDef, minSta, maxSta exactos
- NO hay duplication

Si hay error:
- .dat se trunca → FIX-4 ya está resuelto (order descendente)
- Offsets incorrectos → FIX-8 ya está resuelto (sin lengthOffsetAdjustment)
- IVs fuera de rango → validar en toPvpFeed
```

### Definition of Done

- [ ] toPvpFeed() método implementado y funcional
- [ ] 10 feeds se crean correctamente
- [ ] Feeds aparecen en StateService
- [ ] Feeds aparecen en la UI (sección Feeds)
- [ ] .dat se exporta sin error
- [ ] .dat es aceptado por PGSharp
- [ ] Feeds aparecen en PGSharp después de import
- [ ] IVs son exactos en PGSharp
- [ ] Notificaciones funcionan en PGSharp
- [ ] Commit: "feat: export PVP rankings as feeds (US-4)"

---

## 🎯 US-3: Almacenar rankings localmente (Sprint 2)

**ID:** PVP-US-003  
**Prioridad:** P1  
**Puntos:** 5  
**Sprint:** 2  
**Status:** Backlog

### Descripción

```
COMO usuario
QUIERO que los rankings se almacenen en el navegador
PARA no tener que refetchar desde PVPoke si cierro/abro la app
```

### Criterios de aceptación

```
[ ] Rankings se guardan en localStorage['pgsharp_pvp']
[ ] Al abrir app, se cargan automáticamente
[ ] Timestamp: "Actualizado hace 30 min" ✓ Datos fresh
[ ] Si datos >1 hora: "Datos antiguos - [Actualizar]"
[ ] Si error red: "Usando datos offline de hace 2h"
[ ] Botón "Limpiar cache" borra localStorage
[ ] Botón "Refrescar" fetcha nuevamente de PVPoke
```

---

## 🎯 US-5: Vista previa mejorada (Sprint 2)

**ID:** PVP-US-005  
**Prioridad:** P1  
**Puntos:** 3  
**Sprint:** 2  
**Status:** Backlog

### Descripción

```
COMO usuario
QUIERO ver una preview completa de los rankings
PARA confirmar que se traen correctamente
```

### Criterios de aceptación

```
[ ] Tabla tiene scroll horizontal en mobile
[ ] Botón "Descargar JSON" para backup
[ ] Se muestra liga en header
[ ] Se muestra "Top 10" o cantidad seleccionada
[ ] Puedo editar manualmente antes de guardar (futuro)
```

---

## 🎯 US-6: Selector Top N (Sprint 2)

**ID:** PVP-US-006  
**Prioridad:** P2  
**Puntos:** 3  
**Sprint:** 2  
**Status:** Backlog

### Descripción

```
COMO usuario
QUIERO elegir cuántos rankings importar (Top 5, 10, 25, 50)
PARA no importar todos si solo quiero los mejores
```

### Criterios de aceptación

```
[ ] Opciones predefinidas: 5, 10, 25, 50
[ ] Opción custom: input de número
[ ] Rango válido: 1-100
[ ] Se recuerda la selección (caché)
[ ] Se muestra en preview: "Top 25..."
```

---

## 🎯 US-7: Manejo de errores robusto (Sprint 2)

**ID:** PVP-US-007  
**Prioridad:** P2  
**Puntos:** 5  
**Sprint:** 2  
**Status:** Backlog

### Descripción

```
COMO usuario
QUIERO que la app maneje errores elegantemente
PARA no ver la interfaz rota
```

### Criterios de aceptación

```
[ ] Timeout >5s → "Timeout... [Reintentar]"
[ ] CORS error → "Error de red (proxy?)"
[ ] Respuesta vacía → "No hay datos para esa liga"
[ ] PVPoke down → "PVPoke no disponible. [Usar offline]"
[ ] La UI no se cuelga en ningún error
```

---

## 🎯 US-8: Búsqueda en rankings (Sprint 2)

**ID:** PVP-US-008  
**Prioridad:** P2  
**Puntos:** 2  
**Sprint:** 2  
**Status:** Backlog

### Descripción

```
COMO usuario
QUIERO buscar un pokémon en la tabla
PARA encontrarlo rápidamente
```

### Criterios de aceptación

```
[ ] Input de búsqueda en tiempo real
[ ] Busca por nombre y speciesId
[ ] Case-insensitive
[ ] Ejemplo: "galv" → filtra Galvantula
[ ] Muestra: "Mostrando 1 de 10"
```

---

## Resumen de priorización

| US | Descripción | Sprint | Puntos | Prioridad |
|----|-------------|--------|--------|-----------|
| US-1 | Importar GL | 1 | 13 | P0 |
| US-2 | Importar UL + ML | 1 | 5 | P0 |
| US-4 | Exportar como feeds | 1 | 8 | P0 |
| US-3 | Persistencia localStorage | 2 | 5 | P1 |
| US-5 | Preview mejorada | 2 | 3 | P1 |
| US-6 | Top N selector | 2 | 3 | P2 |
| US-7 | Error handling | 2 | 5 | P2 |
| US-8 | Búsqueda | 2 | 2 | P2 |

**Total Sprint 1:** 26 puntos (2 días)  
**Total Sprint 2:** 16 puntos (2 días)  
**Total Backlog:** 2 puntos (0.5 días - Polish)


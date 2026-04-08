# PVP Generator — Arquitectura

## Decisiones arquitectónicas

### 1. ¿Módulo separado vs. Integrado?

**Decisión:** Integrado en PGSharp Manager (Opción B)

**Ventajas:**
- ✅ Single source of truth (un solo proyecto)
- ✅ Reutilizar StateService, StorageService, etc
- ✅ Compartir modelos y utilities
- ✅ Mismo .dat, múltiples fuentes de datos
- ✅ Deploy más sencillo (un solo repo)

**Tradeoffs:**
- ⚠️ Menos desacoplado (pero aceptable)
- ⚠️ Si PVP Generator crece mucho, habría que refactorizar

### 2. ¿Dónde guardar los rankings?

**Decisión:** localStorage separado (Opción B) + Convertir a Feeds (Opción C)

**localStorage['pgsharp_pvp']:**
```json
{
  "rankings": [
    {
      "rank": 1,
      "speciesId": "galvantula",
      "league": "gl",
      "atk": 0,
      "def": 15,
      "hp": 15,
      "level": 51
    }
  ],
  "lastUpdated": "2026-04-07T15:30:00Z",
  "selectedLeague": "gl"
}
```

**Ventajas de esta decisión:**
- Bajo riesgo: no toca el parser de .dat
- Independiente: puede evolucionar sin afectar lo existente
- Rápido: desarrollo sin bloqueos

**En el export final:**
- Los rankings se convierten a Feed objects
- Se guardan en `state.service.ts` (igual que feeds manuales)
- Se exportan en la sección `hlfeeds` del .dat
- PGSharp ve feeds normales con IVs exactos

---

## Estructura de carpetas

```
src/app/
│
├── models/
│   ├── state.model.ts                     (EXISTENTE — extender AppState)
│   └── pvp-generator/                     (NUEVO)
│       ├── pvp-ranking.model.ts           (interface PvpRanking)
│       ├── pvp-league.model.ts            (enum/types PvpLeague)
│       └── pvp-response.model.ts          (tipos de respuesta PVPoke)
│
├── services/
│   ├── state.service.ts                   (EXISTENTE — modificar)
│   ├── notif.service.ts                   (EXISTENTE — usar)
│   └── pvp-generator/                     (NUEVO — subsistema)
│       ├── pvp-api.service.ts             (fetch desde PVPoke)
│       ├── pvp-transformer.service.ts     (normalizar datos)
│       ├── pvp-ranking.service.ts         (orquestación)
│       └── pvp-cache.service.ts           (localStorage + TTL)
│
├── pages/
│   ├── pvp-generator/                     (NUEVO — subsistema)
│   │   ├── pvp-generator.component.ts     (shell/coordinador)
│   │   ├── pvp-importer.component.ts      (selector liga + fetch)
│   │   ├── pvp-preview.component.ts       (tabla resultados)
│   │   └── pvp-generator.component.html
│   │
│   ├── feeds.component.ts                 (EXISTENTE)
│   └── ... otros
│
├── shared/
│   ├── pokemon-stats-display.component.ts (NUEVO — mostrar IVs)
│   ├── pokemon-stats-display.html
│   └── modal.component.ts                 (EXISTENTE — reutilizar)
│
└── data/
    └── pokemon.data.ts                    (EXISTENTE — reutilizar DEX_MAP)
```

---

## Modelos de datos

### PvpRanking (Core model)

```typescript
export interface PvpRanking {
  // Identidad
  rank: number;                    // 1-100+
  speciesId: string;               // "galvantula" (de PVPoke)
  name: string;                    // "Galvantula" (derivado)
  dexNum: number;                  // 596 (derivado de DEX_MAP)
  
  // IVs
  atk: number;                     // 0-15
  def: number;                     // 0-15
  hp: number;                      // 0-15
  level: number;                   // 0.5-51
  cp: number;                      // Power
  
  // Meta
  score: number;                   // ELO/rating
  league: 'gl' | 'ul' | 'ml';     // Liga
  cup?: string;                    // 'all', 'premier', 'remix', etc
  winRate?: number;                // % de victorias (futuro)
}
```

### PvpLeague (Configuración de liga)

```typescript
export enum PvpLeagueId {
  GreatLeague = 'gl',
  UltraLeague = 'ul',
  MasterLeague = 'ml',
}

export interface PvpLeague {
  id: PvpLeagueId;
  name: string;                    // "Great League"
  cpLimit: number;                 // 1500, 2500, 0
  cup?: string;                    // 'all', 'premier', 'remix'
  active: boolean;                 // ¿Está en rotación actual?
}

// Datos estáticos (en servicio)
export const LEAGUES: Record<string, PvpLeague> = {
  gl: { id: 'gl', name: 'Great League', cpLimit: 1500, active: true },
  ul: { id: 'ul', name: 'Ultra League', cpLimit: 2500, active: true },
  ml: { id: 'ml', name: 'Master League', cpLimit: 0, active: true },
};
```

### PvpRankingState (Guardado en localStorage)

```typescript
export interface PvpRankingState {
  rankings: PvpRanking[];
  lastUpdated: string;             // ISO timestamp
  selectedLeague?: PvpLeagueId;
  topN: number;                    // Cuántos top N se importaron
}
```

### Extensión a AppState

```typescript
export interface AppState {
  // Existente
  favs: Fav[];
  feeds: Feed[];
  raids: Raid[];
  quests: Quest[];
  rawDat: Uint8Array | null;
  
  // NUEVO — Para usar en preview antes de guardar
  pvpRankings: PvpRanking[];
  pvpSelectedLeague?: PvpLeagueId;
}
```

---

## Diagrama de flujo de datos

```
┌──────────────────────────────────────┐
│   PvpGeneratorComponent              │
│   (Shell/Coordinador)                │
└──────────────┬───────────────────────┘
               │
               ├─ onLeagueSelect(league)
               │  └─> PvpRankingService.importLeagueRankings()
               │
               ├─ Flujo:
               │  1. PvpApiService.getLeagueRankings()
               │     └─ HTTP GET desde PVPoke
               │
               │  2. PvpTransformerService.transformPvpoke()
               │     └─ Normalizar a PvpRanking[]
               │
               │  3. PvpCacheService.save()
               │     └─ localStorage['pgsharp_pvp']
               │
               │  4. StateService.setPvpRankings()
               │     └─ Guardar en signal de estado
               │
               └─ onExportAsFeeds()
                  └─ PvpTransformerService.toPvpFeeds()
                     └─ Feed[] (para guardar en .dat)
```

---

## Servicios

### PvpApiService

**Responsabilidad:** Comunicación con PVPoke API

```typescript
@Injectable({ providedIn: 'root' })
export class PvpApiService {
  private readonly PVPOKE_BASE = 'https://pvpoke.com/api/v1/rankings';
  
  constructor(private http: HttpClient) {}
  
  getLeagueRankings(league: PvpLeague, topN: number): Observable<PvpokePokemon[]> {
    const cup = league.cup || 'all';
    const url = `${this.PVPOKE_BASE}/${cup}/overall/${league.cpLimit}/`;
    
    return this.http.get<PvpokePokemon[]>(url).pipe(
      timeout(5000),
      retry({ count: 1, delay: 1000 }),
      catchError(this.handleError)
    );
  }
  
  private handleError(error: any) {
    // Logging y error handling
  }
}
```

**Métodos:**
- `getLeagueRankings(league, topN)` → Observable<PvpokePokemon[]>
- `getAvailableLeagues()` → Observable<PvpLeague[]>

---

### PvpTransformerService

**Responsabilidad:** Normalizar datos de PVPoke a modelos internos

```typescript
@Injectable({ providedIn: 'root' })
export class PvpTransformerService {
  constructor(private pokeDex: PokemonData) {}
  
  // PVPoke response → PvpRanking[]
  transformPvpoke(data: PvpokePokemon[], league: PvpLeague): PvpRanking[] {
    return data.map((mon, idx) => ({
      rank: idx + 1,
      speciesId: mon.speciesId || mon.id,
      name: mon.speciesName || mon.name,
      dexNum: this.pokeDex.getDexNumber(mon.speciesId),
      atk: mon.ivs?.atk ?? 0,
      def: mon.ivs?.def ?? 15,
      hp: mon.ivs?.hp ?? 15,
      level: mon.ivs?.level ?? 20,
      cp: mon.ivs?.cp ?? 0,
      score: mon.score ?? 0,
      league: league.id,
      cup: league.cup,
    }));
  }
  
  // PvpRanking → Feed (para exportar a .dat)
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
      // ... resto de campos Feed con valores por defecto
      notif: true,
      distance: 0,
      priority: 0,
    };
  }
  
  toPvpFeeds(rankings: PvpRanking[]): Feed[] {
    return rankings.map(r => this.toPvpFeed(r));
  }
}
```

---

### PvpCacheService

**Responsabilidad:** Persistencia en localStorage con TTL

```typescript
@Injectable({ providedIn: 'root' })
export class PvpCacheService {
  private readonly STORAGE_KEY = 'pgsharp_pvp';
  private readonly TTL_MS = 1 * 60 * 60 * 1000; // 1 hora
  
  constructor(private notif: NotifService) {}
  
  save(state: PvpRankingState): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        ...state,
        lastUpdated: new Date().toISOString(),
      }));
    } catch (e) {
      this.notif.show('Error al guardar en localStorage', 'error');
    }
  }
  
  load(): PvpRankingState | null {
    const cached = localStorage.getItem(this.STORAGE_KEY);
    if (!cached) return null;
    
    try {
      const state: PvpRankingState = JSON.parse(cached);
      const lastUpdated = new Date(state.lastUpdated);
      const age = Date.now() - lastUpdated.getTime();
      
      if (age > this.TTL_MS) {
        return { ...state, rankings: [] }; // Stale, pero devuelvo metadata
      }
      
      return state;
    } catch (e) {
      localStorage.removeItem(this.STORAGE_KEY);
      return null;
    }
  }
  
  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
  
  isStale(state: PvpRankingState): boolean {
    const age = Date.now() - new Date(state.lastUpdated).getTime();
    return age > this.TTL_MS;
  }
}
```

---

### PvpRankingService

**Responsabilidad:** Orquestación de todo el flujo

```typescript
@Injectable({ providedIn: 'root' })
export class PvpRankingService {
  constructor(
    private api: PvpApiService,
    private transformer: PvpTransformerService,
    private cache: PvpCacheService,
    private state: StateService,
    private notif: NotifService,
  ) {}
  
  async importLeagueRankings(league: PvpLeague, topN: number = 10): Promise<PvpRanking[]> {
    this.notif.show(`Importando ${league.name}...`);
    
    try {
      const data = await this.api.getLeagueRankings(league, topN).toPromise();
      const rankings = this.transformer.transformPvpoke(data || [], league);
      
      // Guardar en cache
      this.cache.save({
        rankings,
        lastUpdated: new Date().toISOString(),
        selectedLeague: league.id,
        topN,
      });
      
      // Guardar en state para preview
      this.state.setPvpRankings(rankings);
      
      this.notif.show(`✓ ${topN} rankings importados`);
      return rankings;
    } catch (err) {
      this.notif.show('Error al importar de PVPoke', 'error');
      throw err;
    }
  }
  
  exportRankingsAsFeeds(rankings: PvpRanking[]): Feed[] {
    return this.transformer.toPvpFeeds(rankings);
  }
  
  saveRankingsAsFeeds(rankings: PvpRanking[]): void {
    const feeds = this.exportRankingsAsFeeds(rankings);
    feeds.forEach(f => this.state.addFeed(f));
    this.notif.show(`✓ ${feeds.length} feeds guardados`);
  }
}
```

---

## Componentes

### PvpGeneratorComponent (Shell)

```typescript
export class PvpGeneratorComponent {
  private pvpService = inject(PvpRankingService);
  
  currentStep = signal<'select' | 'fetch' | 'preview' | 'export'>('select');
  selectedLeague = signal<PvpLeague | null>(null);
  topN = signal(10);
  fetchedRankings = signal<PvpRanking[]>([]);
  isLoading = signal(false);
  
  async onLeagueSelect(league: PvpLeague) {
    this.selectedLeague.set(league);
    this.currentStep.set('fetch');
    this.isLoading.set(true);
    
    try {
      const rankings = await this.pvpService.importLeagueRankings(league, this.topN());
      this.fetchedRankings.set(rankings);
      this.currentStep.set('preview');
    } catch (err) {
      this.currentStep.set('select');
    } finally {
      this.isLoading.set(false);
    }
  }
  
  onSaveAsFeeds() {
    this.pvpService.saveRankingsAsFeeds(this.fetchedRankings());
    this.currentStep.set('export');
  }
  
  onCancel() {
    this.currentStep.set('select');
    this.fetchedRankings.set([]);
    this.selectedLeague.set(null);
  }
}
```

---

## Flujo de estado (Signals)

```
┌─────────────────────────────────┐
│ PVP Generator Shell             │
│ - currentStep: 'select'         │
│ - selectedLeague: null          │
│ - fetchedRankings: []           │
│ - isLoading: false              │
└────────────┬────────────────────┘
             │
             ├─ User clicks "Great League"
             │  └─ currentStep: 'fetch'
             │  └─ Llamar PvpRankingService
             │
             ├─ Fetch completa
             │  └─ fetchedRankings: [Galvantula, Crobat, ...]
             │  └─ currentStep: 'preview'
             │
             ├─ User revisa y click "Guardar"
             │  └─ Llamar state.addFeed() para cada ranking
             │  └─ currentStep: 'export'
             │
             └─ User puede navegar a Feeds y ver nuevos items
```

---

## Integración con StateService

**Cambios necesarios en state.service.ts:**

```typescript
export interface AppState {
  // ... existente ...
  pvpRankings: PvpRanking[];        // NUEVO
  pvpSelectedLeague?: PvpLeagueId;   // NUEVO (opcional)
}

// En StateService:
setPvpRankings(rankings: PvpRanking[]) {
  this._state.update(s => ({ ...s, pvpRankings: rankings }));
  // NO guardar en localStorage aquí — PvpCacheService lo hace
}

setPvpSelectedLeague(league: PvpLeagueId) {
  this._state.update(s => ({ ...s, pvpSelectedLeague: league }));
}

// Computed signal (derivado)
readonly pvpRankings = computed(() => this._state().pvpRankings);
```

---

## Resumen de dependencias

```
PvpGeneratorComponent
  ├─ PvpRankingService (orquestación)
  │  ├─ PvpApiService (fetch)
  │  ├─ PvpTransformerService (transform)
  │  ├─ PvpCacheService (storage)
  │  ├─ StateService (guardar estado)
  │  └─ NotifService (mensajes UI)
  │
  └─ StateService (acceso a feeds para guardar)
```


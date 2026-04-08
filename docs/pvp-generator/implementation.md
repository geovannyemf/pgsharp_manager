# PVP Generator — Guía de Implementación

Documento técnico para developers que implementen este módulo.

---

## Setup inicial

### Fase 1: Modelos y tipos TypeScript

#### 1.1 Crear archivo `src/app/models/pvp-generator/pvp-ranking.model.ts`

```typescript
export interface PvpRanking {
  rank: number;
  speciesId: string;
  name: string;
  dexNum: number;
  
  atk: number;
  def: number;
  hp: number;
  level: number;
  cp: number;
  score: number;
  
  league: 'gl' | 'ul' | 'ml';
  cup?: string;
}

export interface PvpLeague {
  id: 'gl' | 'ul' | 'ml';
  name: string;
  cpLimit: number;
  cup?: string;
  active: boolean;
}

export interface PvpRankingState {
  rankings: PvpRanking[];
  lastUpdated: string;
  selectedLeague?: 'gl' | 'ul' | 'ml';
  topN: number;
}

// Respuesta de PVPoke
export interface PvpokePokemon {
  speciesId: string;
  speciesName: string;
  dex?: number;
  score?: number;
  ivs: {
    atk: number;
    def: number;
    hp: number;
    level: number;
    cp: number;
  };
}
```

#### 1.2 Extender `src/app/models/state.model.ts`

```typescript
import { PvpRanking } from './pvp-generator/pvp-ranking.model';

export interface AppState {
  // Existente
  favs: Fav[];
  feeds: Feed[];
  raids: Raid[];
  quests: Quest[];
  rawDat: Uint8Array | null;
  
  // NUEVO — para preview/preview
  pvpRankings: PvpRanking[];
  pvpSelectedLeague?: 'gl' | 'ul' | 'ml';
}
```

---

### Fase 2: Servicios

#### 2.1 Crear `src/app/services/pvp-generator/pvp-api.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, retry, catchError, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { PvpLeague, PvpokePokemon } from '../../models/pvp-generator/pvp-ranking.model';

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
      map(data => (data || []).slice(0, topN)),
      catchError(err => {
        console.error('PVPoke API error:', err);
        return throwError(() => new Error('No se pudo conectar a PVPoke'));
      })
    );
  }
}
```

#### 2.2 Crear `src/app/services/pvp-generator/pvp-transformer.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { PvpRanking, PvpLeague, PvpokePokemon } from '../../models/pvp-generator/pvp-ranking.model';
import { Feed } from '../../models/state.model';
import { POKEMON_DATA } from '../../data/pokemon.data'; // Reutilizar pokédex

@Injectable({ providedIn: 'root' })
export class PvpTransformerService {
  
  transformPvpoke(data: PvpokePokemon[], league: PvpLeague): PvpRanking[] {
    return data.map((mon, idx) => ({
      rank: idx + 1,
      speciesId: mon.speciesId || mon.id || '',
      name: mon.speciesName || mon.name || mon.speciesId || 'Unknown',
      dexNum: mon.dex || this.extractDex(mon.speciesId),
      
      atk: mon.ivs?.atk ?? 0,
      def: mon.ivs?.def ?? 15,
      hp: mon.ivs?.hp ?? 15,
      level: mon.ivs?.level ?? 20,
      cp: mon.ivs?.cp ?? 0,
      score: mon.score ?? 0,
      
      league: league.id as 'gl' | 'ul' | 'ml',
      cup: league.cup,
    }));
  }
  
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
      notif: true, // Activar notificaciones por defecto
      distance: 0,
      priority: 0,
      sortValue: 0,
      sortDirection: 0,
    };
  }
  
  toPvpFeeds(rankings: PvpRanking[]): Feed[] {
    return rankings.map(r => this.toPvpFeed(r));
  }
  
  private extractDex(speciesId: string): number {
    // Reutilizar DEX_MAP del prototipo
    return POKEMON_DATA.getDexNumber(speciesId) || 0;
  }
}
```

#### 2.3 Crear `src/app/services/pvp-generator/pvp-cache.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { PvpRankingState } from '../../models/pvp-generator/pvp-ranking.model';
import { NotifService } from '../notif.service';

@Injectable({ providedIn: 'root' })
export class PvpCacheService {
  private readonly STORAGE_KEY = 'pgsharp_pvp';
  private readonly TTL_MS = 1 * 60 * 60 * 1000; // 1 hora
  
  constructor(private notif: NotifService) {}
  
  save(state: PvpRankingState): void {
    try {
      const data = {
        ...state,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      this.notif.show('Error al guardar en localStorage', 'error');
    }
  }
  
  load(): PvpRankingState | null {
    const cached = localStorage.getItem(this.STORAGE_KEY);
    if (!cached) return null;
    
    try {
      return JSON.parse(cached) as PvpRankingState;
    } catch (e) {
      this.clear();
      return null;
    }
  }
  
  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
  
  isStale(state: PvpRankingState): boolean {
    if (!state.lastUpdated) return true;
    const age = Date.now() - new Date(state.lastUpdated).getTime();
    return age > this.TTL_MS;
  }
  
  getAge(state: PvpRankingState): string {
    const age = Date.now() - new Date(state.lastUpdated).getTime();
    const minutes = Math.floor(age / 60000);
    if (minutes < 1) return 'hace menos de 1 min';
    if (minutes < 60) return `hace ${minutes}min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `hace ${hours}h`;
    return 'más de 1 día';
  }
}
```

#### 2.4 Crear `src/app/services/pvp-generator/pvp-ranking.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { PvpRanking, PvpLeague } from '../../models/pvp-generator/pvp-ranking.model';
import { Feed } from '../../models/state.model';
import { PvpApiService } from './pvp-api.service';
import { PvpTransformerService } from './pvp-transformer.service';
import { PvpCacheService } from './pvp-cache.service';
import { StateService } from '../state.service';
import { NotifService } from '../notif.service';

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
      
      if (rankings.length === 0) {
        throw new Error('No hay datos disponibles');
      }
      
      // Guardar en caché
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
  
  saveRankingsAsFeeds(rankings: PvpRanking[]): void {
    const feeds = this.transformer.toPvpFeeds(rankings);
    feeds.forEach(f => this.state.addFeed(f));
    this.notif.show(`✓ ${feeds.length} feeds guardados`);
  }
}
```

---

### Fase 3: Componentes UI

#### 3.1 Crear `src/app/pages/pvp-generator/pvp-generator.component.ts`

```typescript
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PvpRanking, PvpLeague } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpRankingService } from '../../services/pvp-generator/pvp-ranking.service';
import { PvpImporterComponent } from './pvp-importer.component';
import { PvpPreviewComponent } from './pvp-preview.component';

@Component({
  selector: 'app-pvp-generator',
  standalone: true,
  imports: [CommonModule, PvpImporterComponent, PvpPreviewComponent],
  template: `
    <div class="container">
      <h1>PVP Generator</h1>
      
      <ng-container [ngSwitch]="currentStep()">
        <app-pvp-importer 
          *ngSwitchCase="'select'"
          (leagueSelected)="onLeagueSelect($event)">
        </app-pvp-importer>
        
        <app-pvp-preview 
          *ngSwitchCase="'preview'"
          [rankings]="fetchedRankings()"
          [league]="selectedLeague()"
          [isLoading]="isLoading()"
          (save)="onSaveAsFeeds()"
          (cancel)="onCancel()">
        </app-pvp-preview>
      </ng-container>
    </div>
  `,
  styles: [`
    .container { padding: 20px; }
  `]
})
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
    setTimeout(() => this.onCancel(), 3000); // Auto-reset después de 3s
  }
  
  onCancel() {
    this.currentStep.set('select');
    this.fetchedRankings.set([]);
    this.selectedLeague.set(null);
  }
}
```

#### 3.2 Crear `src/app/pages/pvp-generator/pvp-importer.component.ts`

(Similar pattern — selector de liga, botón fetch)

#### 3.3 Crear `src/app/pages/pvp-generator/pvp-preview.component.ts`

(Tabla de resultados, botones save/cancel)

---

### Fase 4: Integración en routing

#### 4.1 Actualizar `src/app/app.routes.ts`

```typescript
import { PvpGeneratorComponent } from './pages/pvp-generator/pvp-generator.component';

export const routes: Routes = [
  { path: '', redirectTo: 'favs', pathMatch: 'full' },
  { path: 'favs', component: FavsComponent },
  { path: 'feeds', component: FeedsComponent },
  { path: 'raids', component: RaidsComponent },
  { path: 'quests', component: QuestsComponent },
  { path: 'pvp', component: PvpGeneratorComponent }, // NUEVO
  // ... resto
];
```

#### 4.2 Agregar link en sidebar

En `app.component.ts`, agregar a la navegación:
```html
<a routerLink="/pvp" routerLinkActive="active">
  <span class="icon">📊</span> PVP Rankings
</a>
```

---

### Fase 5: Testing

#### 5.1 Tests manuales (localhost:4200)

```bash
npm start
```

1. ✓ Cargar página, ver "PVP Generator"
2. ✓ Click en "Great League", esperar fetch
3. ✓ Ver tabla con 10 pokémon (Galvantula primero)
4. ✓ Click "Guardar" → aparecen en Feeds
5. ✓ Exportar .dat → descargar
6. ✓ Importar en PGSharp → validar
7. ✓ Refetch → usar caché
8. ✓ Error handling → intentar sin internet

---

## Checklist final

- [ ] Todos los archivos compilas sin errores
- [ ] HttpClient está importado en app.config.ts
- [ ] Modelos están bien tipados (sin any)
- [ ] Servicios están inyectados correctamente
- [ ] Componentes usan signals y @angular/core
- [ ] Rutas están configuradas
- [ ] Tests manuales pasan
- [ ] Zero breaking changes en módulos existentes
- [ ] Documentación está actualizada


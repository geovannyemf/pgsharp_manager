# US-016 League Multiselect — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar 3 chips toggle (GL/UL/ML) encima del buscador de la tab "Busqueda manual" para que el usuario elija cuales ligas incluir al buscar un Pokemon.

**Architecture:** El estado de ligas activas vive en `ManualSearchComponent` como un `Signal<Set<'GL'|'UL'|'ML'>>`. Se pasa al servicio como parametro en cada busqueda. El servicio filtra que ligas procesar segun el set recibido.

**Tech Stack:** Angular 17+ standalone, signals, inline styles existentes en el componente.

## Global Constraints

- No agregar dependencias nuevas
- Mantener inline styles (el componente ya los usa asi)
- Minimo 1 liga activa en todo momento
- No cambiar el formato de `ManualFeed` ni `StateService.addFeed`

---

### Task 1: Modificar `PvpManualSearchService` para aceptar ligas activas

**Files:**
- Modify: `src/app/services/pvp-generator/pvp-manual-search.service.ts`

**Interfaces:**
- Produces: `searchPokemonForFeeds(speciesName: string, dexNumber: number, activeLeagues: Set<'GL'|'UL'|'ML'>): Promise<ManualFeed[]>`

- [ ] **Step 1: Cambiar la firma del metodo**

En `pvp-manual-search.service.ts`, cambiar la linea 32:

```typescript
async searchPokemonForFeeds(speciesName: string, dexNumber: number, activeLeagues: Set<'GL' | 'UL' | 'ML'> = new Set(['GL', 'UL', 'ML'])): Promise<ManualFeed[]> {
```

- [ ] **Step 2: Filtrar LEAGUES segun activeLeagues**

Reemplazar las lineas 34-43 (el Promise.all fijo) con:

```typescript
const nameNorm = speciesName.toLowerCase();

const activeLl = LEAGUES.filter(l => activeLeagues.has(l.key));
const apiResults = await Promise.all(
  activeLl.map(l => this.api.getLeagueRankings(l.cup, l.cp, 500).catch(() => []))
);
const leagueResults = activeLl.map((league, i) => ({ league, results: apiResults[i] }));
```

- [ ] **Step 3: Aplicar filtro ML al bloque final**

El bloque ML (lineas 88-110) debe quedar envuelto en un guard:

```typescript
// Feed ML fijo: 15/15/15, nivel 1-50
if (activeLeagues.has('ML')) {
  const evolutionChainMl: number[] = feeds[0]?.evolutionChain?.length
    ? feeds[0].evolutionChain
    : dexNumber ? [dexNumber] : [];

  feeds.push({
    pokemonName: speciesName,
    league: 'ML',
    rank: 1,
    evolutionChain: evolutionChainMl,
    feedData: {
      name: `${speciesName} ML Rank 1`,
      pokemons: evolutionChainMl.length ? evolutionChainMl : [dexNumber],
      minAtk: 15, maxAtk: 15,
      minDef: 15, maxDef: 15,
      minSta: 15, maxSta: 15,
      level: 1,
      lvmax: 50,
      notif: true,
    },
  });
}
```

- [ ] **Step 4: Build check**

```bash
npx ng build --configuration development 2>&1 | tail -20
```

Expected: sin errores de compilacion.

- [ ] **Step 5: Commit**

```bash
git add src/app/services/pvp-generator/pvp-manual-search.service.ts
git commit -m "feat(us-016): service accepts activeLeagues param, filters GL/UL/ML"
```

---

### Task 2: Agregar chips toggle en `ManualSearchComponent`

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Consumes: `searchPokemonForFeeds(name, dex, activeLeagues)` de Task 1

- [ ] **Step 1: Agregar signal de ligas activas**

Dentro de la clase `ManualSearchComponent`, despues de `pendingFeeds = signal<ManualFeed[]>([]);`:

```typescript
activeLeagues = signal<Set<'GL' | 'UL' | 'ML'>>(new Set(['GL', 'UL', 'ML']));
```

- [ ] **Step 2: Agregar metodo toggleLeague**

```typescript
toggleLeague(league: 'GL' | 'UL' | 'ML') {
  const current = this.activeLeagues();
  if (current.has(league) && current.size === 1) return; // minimo 1
  const next = new Set(current);
  next.has(league) ? next.delete(league) : next.add(league);
  this.activeLeagues.set(next);
}
```

- [ ] **Step 3: Pasar activeLeagues al servicio en selectPokemon**

Cambiar la linea que llama al servicio (actualmente linea ~251):

```typescript
const feeds = await this.manualSearch.searchPokemonForFeeds(name, dex, this.activeLeagues());
```

- [ ] **Step 4: Agregar estilos de chips**

Dentro del array `styles`, agregar al final (antes del cierre del template literal):

```css
.league-chips { display: flex; gap: 8px; margin-bottom: 4px; }
.league-chip {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 5px 12px;
  border-radius: 20px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: opacity 0.15s, background 0.15s;
  user-select: none;
}
.league-chip.inactive { opacity: 0.35; background: var(--surface2); color: var(--muted); border-color: var(--border); }
.chip-gl { background: rgba(62,207,142,0.12); color: #3ecf8e; border-color: #3ecf8e; }
.chip-ul { background: var(--accent-soft, rgba(108,99,255,0.12)); color: var(--accent); border-color: var(--accent); }
.chip-ml { background: rgba(150,150,150,0.12); color: #aaa; border-color: #aaa; }
```

- [ ] **Step 5: Agregar chips al template**

En el template, insertar antes de `<!-- Search field -->`:

```html
<!-- League chips -->
<div class="league-chips">
  @for (lg of ['GL', 'UL', 'ML']; track lg) {
    <span
      class="league-chip"
      [class.chip-gl]="lg === 'GL' && activeLeagues().has('GL')"
      [class.chip-ul]="lg === 'UL' && activeLeagues().has('UL')"
      [class.chip-ml]="lg === 'ML' && activeLeagues().has('ML')"
      [class.inactive]="!activeLeagues().has(lg)"
      (click)="toggleLeague(lg)"
    >{{ lg }}</span>
  }
</div>
```

- [ ] **Step 6: Build check**

```bash
npx ng build --configuration development 2>&1 | tail -20
```

Expected: sin errores de compilacion.

- [ ] **Step 7: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-016): add GL/UL/ML toggle chips to manual search"
```

---

## Self-Review

**Spec coverage:**
- [x] 3 chips visibles → Task 2 Step 5
- [x] Por defecto todos activos → `new Set(['GL','UL','ML'])`
- [x] Toggle al hacer click → `toggleLeague`
- [x] Minimo 1 activo → guard en `toggleLeague`
- [x] Solo genera feeds de ligas activas → Task 1 Steps 2+3
- [x] Colores distintos por liga → estilos chip-gl/ul/ml
- [x] Estado persiste entre busquedas → signal en el componente (no se resetea)

**Placeholder scan:** ninguno.

**Type consistency:** `Set<'GL'|'UL'|'ML'>` usado consistentemente en ambas tasks.

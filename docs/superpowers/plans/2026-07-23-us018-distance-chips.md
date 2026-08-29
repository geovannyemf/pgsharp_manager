# US-018 Distance Chips Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar 3 checkboxes globales de distancia (5km, 10km, 50km) en ManualSearchComponent; al confirmar, expandir cada ManualFeed pendiente por cada distancia seleccionada.

**Architecture:** Todo el cambio vive en `manual-search.component.ts` (inline component). Se agrega un signal `selectedDistances`, chips de distancia en el template, y se modifica `addToFeeds()` para expandir feeds por distancia.

**Tech Stack:** Angular 17+ signals, standalone component inline.

## Global Constraints

- No separar el componente en archivos .html/.css — sigue siendo inline
- `distance: 0` = Unlimited (comportamiento actual cuando no hay distancias seleccionadas)
- Los valores validos son: 0, 5, 10, 50
- El nombre del feed incluye sufijo ` · Xkm` cuando distance > 0
- Los checkboxes NO se resetean al limpiar la lista ni al agregar feeds

---

### Task 1: Signal + logica de expansion en addToFeeds

**Files:**
- Modify: `src/app/pages/pvp-generator/manual-search.component.ts`

**Interfaces:**
- Produce: `selectedDistances = signal<Set<number>>(new Set())` — set de distancias activas (0 = ninguna seleccionada)
- Produce: `addToFeeds()` expandido — por cada feed en `pendingFeeds`, genera N entradas (una por distancia) o 1 con distance:0 si el set esta vacio

- [ ] **Step 1: Agregar signal selectedDistances y metodo toggleDistance**

En `ManualSearchComponent`, despues de `readonly leagueOptions`:

```typescript
selectedDistances = signal<Set<number>>(new Set());
readonly distanceOptions = [5, 10, 50];

toggleDistance(km: number) {
  const next = new Set(this.selectedDistances());
  next.has(km) ? next.delete(km) : next.add(km);
  this.selectedDistances.set(next);
}
```

- [ ] **Step 2: Modificar addToFeeds() para expandir por distancia**

Reemplazar el metodo `addToFeeds()` completo:

```typescript
addToFeeds() {
  const feeds = this.pendingFeeds();
  if (feeds.length === 0) return;
  const distances = [...this.selectedDistances()].sort((a, b) => a - b);
  const toAdd = distances.length === 0 ? [0] : distances;
  let count = 0;
  feeds.forEach(f => {
    toAdd.forEach(dist => {
      const suffix = dist > 0 ? ` · ${dist}km` : '';
      this.state.addFeed({
        name: f.feedData.name + suffix,
        pokemons: f.feedData.pokemons as number[],
        checkAll: false,
        level: f.feedData.level,
        lvmax: f.feedData.lvmax,
        minIV: 0,
        maxIV: 100,
        onlyShiny: false,
        attrMode: 1,
        minatk: f.feedData.minAtk,
        maxatk: f.feedData.maxAtk,
        mindef: f.feedData.minDef,
        maxdef: f.feedData.maxDef,
        minsta: f.feedData.minSta,
        maxsta: f.feedData.maxSta,
        gender: 0,
        form: 0,
        size: 0,
        notif: true,
        distance: dist,
        priority: 0,
        shiny: false,
        sortValue: 0,
        sortDirection: 0,
      });
      count++;
    });
  });
  this.notif.show(`${count} feeds agregados`);
  this.pendingFeeds.set([]);
}
```

- [ ] **Step 3: Agregar chips de distancia en el template**

Agregar despues del bloque `<!-- League chips -->` y antes de `<!-- Search field -->`:

```html
<!-- Distance chips -->
<div class="league-chips">
  @for (km of distanceOptions; track km) {
    <span
      class="league-chip"
      [class.chip-dist-active]="selectedDistances().has(km)"
      [class.inactive]="!selectedDistances().has(km)"
      (click)="toggleDistance(km)"
    >{{ km }}km</span>
  }
</div>
```

- [ ] **Step 4: Agregar estilos para chip de distancia activo**

En el bloque `styles`, agregar despues de `.chip-ml`:

```css
.chip-dist-active { background: rgba(251,191,36,0.12); color: #fbbf24; border-color: #fbbf24; }
```

- [ ] **Step 5: Verificar manualmente**

1. `ng serve` (o app ya corriendo)
2. Ir a PVP Generator > Manual Search
3. Buscar "Medicham", seleccionarlo
4. Sin distancias marcadas: click "Agregar a Feeds" → 1 feed por liga, `distance: 0`
5. Marcar [5km][10km], click "Agregar a Feeds" → 2 feeds por liga (sufijo ` · 5km` y ` · 10km`), `distance: 5` y `distance: 10`
6. Verificar en la tab Feeds que los nombres y distancias son correctos
7. Verificar que los chips de distancia NO se resetean despues de agregar

- [ ] **Step 6: Commit**

```bash
git add src/app/pages/pvp-generator/manual-search.component.ts
git commit -m "feat(us-018): distance chips in manual search — 5/10/50km per feed"
```

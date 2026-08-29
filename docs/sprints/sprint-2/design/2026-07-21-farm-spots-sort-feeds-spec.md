# Farm Spots — Sort + Feed Actions Spec
**Fecha:** 2026-07-21
**US:** US-017
**Branch:** feature/pvp-generator-sprint-1

---

## Objetivo

Agregar ordenamiento por nombre y hora real al listado de Farm Spots, sincronizar isFav al importar un .dat, y reemplazar la accion bulk unica por dos acciones: "Reemplazar feeds" (con confirmacion) y "Agregar a feeds".

---

## Requerimientos

### R1 — Ordenamiento

El usuario puede ordenar la lista de Farm Spots por:

- **Nombre** (A-Z / Z-A): orden alfabetico sobre `spot.name`
- **Hora actual** (asc / desc): hora absoluta real en el timezone del spot

La hora se compara como timestamp absoluto, no como string. Ejemplo:
- Mexico City: 10:00 AM dia 16 → timestamp X
- Auckland: 09:00 AM dia 17 → timestamp X+23h

Auckland va despues en orden asc porque su momento absoluto es mayor.

UI: dos controles (o un selector) que indiquen campo + direccion. El sort se aplica sobre el resultado ya filtrado (`filtered` computed).

### R2 — Sync isFav al importar .dat

Al cargar un .dat que ya contiene feeds (`hlfavor`), los spots de Farm Spots cuyo nombre+lat+lng coincidan con alguno de esos feeds deben tener `isFav: true` automaticamente.

La logica ya existe parcialmente en `loadCurated()`. El fix es extenderla para que tambien aplique a spots custom y que se ejecute cada vez que se importa un .dat (no solo al cargar curated).

### R3 — Dos acciones bulk sobre feeds

Reemplaza la accion "Agregar a Feeds" actual por dos botones en la barra de seleccion bulk:

| Accion | Comportamiento |
|--------|---------------|
| **Agregar a feeds** | Los spots seleccionados se suman al final de los feeds existentes en el .dat. Duplicados se ignoran (mismo nombre+lat+lng). |
| **Reemplazar feeds** | Dialog de confirmacion: "Esto reemplazara todos los feeds actuales. Continuar?" Si confirma, borra todos los feeds y pone los seleccionados en el orden en que aparecen en la lista. |

---

## Diseno tecnico

### Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `farm-spots.service.ts` | Agregar `absoluteTime(tz): number` |
| `farm-spots.component.ts` | Signals `sortBy`, `sortDir`; computed `filtered` con sort; metodos `replaceFavs()`, `confirmReplace` flag |
| `farm-spots.component.html` | Controles de sort, segundo boton bulk, confirm dialog inline |
| `state.service.ts` | Metodo `replaceFavsFromSpots(spots: FarmSpot[])` |
| `farm-spots.service.ts` | Metodo `syncIsFav()` reutilizable post-import |

### `absoluteTime(tz: string): number`

```ts
absoluteTime(tz: string): number {
  try {
    // Obtiene la hora local en ese tz como offset desde epoch
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).formatToParts(now);
    // Reconstruye fecha en ese timezone y devuelve timestamp
    const get = (t: string) => +parts.find(p => p.type === t)!.value;
    return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  } catch { return 0; }
}
```

### `replaceFavsFromSpots(spots: FarmSpot[])`

En `state.service.ts`, nuevo metodo que convierte FarmSpot[] a Fav[] y reemplaza `s.favs` completo, luego llama `saveLocal()` y exporta al .dat.

### Sync isFav post-import

Extraer logica de sync a metodo `syncIsFav(spots: FarmSpot[]): FarmSpot[]` en el servicio. Llamarlo desde:
1. `loadCurated()` — ya existente
2. Hook en `state.service.ts` post-`parseDat()` / post-`loadLocal()` — para cubrir import de .dat

### Computed `filtered` con sort

```ts
readonly filtered = computed(() => {
  // ... filtro existente ...
  const sorted = [...base];
  const dir = this.sortDir() === 'asc' ? 1 : -1;
  if (this.sortBy() === 'name') {
    sorted.sort((a, b) => dir * a.sp.name.localeCompare(b.sp.name));
  } else if (this.sortBy() === 'tz') {
    sorted.sort((a, b) => dir * (this.svc.absoluteTime(a.sp.tz) - this.svc.absoluteTime(b.sp.tz)));
  }
  return sorted;
});
```

### Confirm dialog

No usar `window.confirm()`. Usar un flag signal `showConfirmReplace` que muestra un dialog inline en el HTML con dos botones: Cancelar / Confirmar.

---

## Criterios de aceptacion

- [ ] Ordenar por nombre A-Z y Z-A funciona correctamente
- [ ] Ordenar por hora: timezone con dia posterior aparece despues en asc aunque su hora local sea menor
- [ ] Al importar .dat, feeds existentes aparecen con isFav=true en Farm Spots
- [ ] "Agregar a feeds" no duplica feeds ya existentes
- [ ] "Reemplazar feeds" muestra dialog de confirmacion antes de ejecutar
- [ ] El orden de los feeds en el .dat exportado refleja el orden de la lista al momento de la accion

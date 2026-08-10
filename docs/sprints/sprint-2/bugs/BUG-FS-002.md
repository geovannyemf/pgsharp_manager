# BUG-FS-002 — Spots importados del .dat desaparecen al hacer refresh

**Estado:** ✅ Resuelto
**Archivo afectado:** `src/app/services/farm-spots.service.ts`

## Descripcion

Al cargar un `.dat` y navegar a Farm Spots, los spots `source: 'imported'` (derivados de los favs del .dat) aparecian correctamente. Al hacer refresh del navegador desaparecian, quedando solo los spots curated y custom.

## Causa raiz

`saveLocal()` en `StateService` no persiste spots con `source !== 'custom'` (correcto, son derivados). Al recargar, `loadLocal()` restaura `farmSpots` solo con los custom.

`loadCurated()` armaba el array de imported leyendo del existing (`existing.filter(fs => fs.source === 'imported')`), que al arrancar estaba vacio. Los favs del .dat si se restauraban desde localStorage, pero nadie los re-convertia en spots imported.

## Fix

En `loadCurated()`, en lugar de leer imported del existing, se re-derivan desde `state.favs()` — identico a lo que hace `importFavsAsSpots()`.

```ts
// antes
const imported = existing.filter(fs => fs.source === 'imported');

// despues
const imported = favs.map(f => ({
  name: f.name, lat: f.lat, lng: f.lng, tz: f.tz,
  isFav: true, source: 'imported' as const, meta: emptyMeta(),
}));
```

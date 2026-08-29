# BUG-FS-001 -- Excepcion al "Agregar a Favoritos" en Farm Spots

**Sprint:** Sprint 2
**Rama:** `feature/pvp-generator-sprint-1`
**Estado:** Resuelto
**Fecha:** 2026-07-22
**Severidad:** Alta -- accion bulk principal falla con excepcion

---

## Sintoma

Al marcar spots con estrella y pulsar "Agregar a Favoritos" en la bulk bar,
se produce una excepcion en runtime. La operacion no se completa.

---

## Causa raiz

`bulkAddToFavs()` en el componente usa indices numericos de `selected()` para
recuperar spots de `state.farmSpots()`:

```ts
const spots = [...this.selected()].map(i => this.state.farmSpots()[i]);
```

Con el nuevo `toggleStar` (UX Redesign 2026-07-22), al marcar estrella se llama
`state.updateFarmSpot(i, { ...sp, isFav: true })`, que reconstruye el array interno.
Si previamente se elimino algun spot via `deleteFarmSpot()` (que usa `.filter()` y
reasigna indices), los indices en `selected` quedan desalineados con el array actual.
`farmSpots()[i]` devuelve `undefined`, y `addFarmSpotsToFavs` falla al acceder a
`sp.name` de un elemento undefined.

Adicionalmente, `addFarmSpotsToFavs` llama `setFavs()` (que internamente hace
`_state.update` + `saveLocal()`) y luego hace otro `_state.update` + `saveLocal()` --
doble escritura innecesaria, aunque no causa el crash.

---

## Archivos afectados

| Archivo | Metodo | Problema |
|---------|--------|---------|
| `src/app/pages/farm-spots/farm-spots.component.ts` | `bulkAddToFavs()` | No filtra undefined antes de llamar al service |
| `src/app/services/state.service.ts` | `addFarmSpotsToFavs()` | Doble update/saveLocal |

---

## Fix aplicado

Filtrar undefined en `bulkAddToFavs()` antes de pasar al service:

```ts
bulkAddToFavs() {
  const spots = [...this.selected()]
    .map(i => this.state.farmSpots()[i])
    .filter((sp): sp is FarmSpot => sp != null);
  ...
}
```

Misma guardia aplicada en `bulkReplaceFavs()` y `bulkDelete()`.

# ENH-PVP-012: Tab default Busqueda Manual = Importar Lista

**Fecha:** 2026-07-27
**Estado:** ✅ Aplicado
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Descripcion

Al abrir Busqueda Manual, el tab activo era "Buscar Pokemon". Se cambio para que
abra directamente en "Importar Lista", que es el flujo principal de uso.

## Fix

```ts
activeMode = signal<'search' | 'import'>('import');
```

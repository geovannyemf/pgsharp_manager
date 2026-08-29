# BUG-PVP-014: Calculo incorrecto de nivel minimo en modos BAS/MED/MAX

**Fecha:** 2026-07-27
**Estado:** ✅ Resuelto
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Descripcion

El nivel minimo (`level`) del feed exportado a PGSharp era incorrecto segun el modo seleccionado:

- **BAS**: correcto (level=1)
- **MED**: mandaba `level=lvmax` en vez de `level=1`; luego corregido a que `level=ceil(lvmax/2)` segun logica de negocio
- **MAX**: no limitaba el nivel minimo a 35 (tope salvaje)

Ademas, para ML el `lvmax` no estaba limitado a 35 aunque el nivel optimo calculado fuera mayor.

## Logica correcta

| Modo | level (min)       | lvmax (max)         |
|------|-------------------|---------------------|
| BAS  | 1                 | opt calculado       |
| MED  | ceil(opt/2)       | opt calculado       |
| MAX  | min(opt, 35)      | min(opt, 35) para ML|

Regla adicional: el nivel minimo nunca puede superar 35 en ninguna liga (tope salvaje).

## Fix

Funcion `getLevel` en `groupedBlocks` computed:

```ts
const getLevel = (opt: number, mode: 'base' | 'mid' | 'max', league: string) => {
  const cap = league === 'ML' ? Math.min(opt, 35) : opt;
  if (mode === 'base') return { level: 1, lvmax: cap };
  if (mode === 'mid')  return { level: Math.min(Math.ceil(cap / 2), 35), lvmax: cap };
  return { level: Math.min(cap, 35), lvmax: cap };
};
```

Campo `levelMin` agregado a `FeedRow` y propagado en agrupacion por IVs.
`addToFeeds` usa `row.levelMin ?? 1` en vez de logica hardcodeada.

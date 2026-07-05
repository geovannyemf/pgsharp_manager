# FIX: Add to Feeds — datos correctos de IVs, attrMode y dex number

**Estado:** Implementado y verificado en device ✅
**Fecha doc:** 2026-06-13

---

## Resumen de bugs corregidos

### BUG 1: IVs incorrectos (r.atk/def/hp vs r.atkIV/defIV/hpIV)

`PvpExporterService.generateFeedsJson()` usaba `r.atk`, `r.def`, `r.hp` (IVs de PVPoke API),
no los calculados localmente por `pvp-iv.service.ts`.

**Fix:** usar `r.atkIV ?? r.atk`, `r.defIV ?? r.def`, `r.hpIV ?? r.hp` con fallback.

### BUG 2: attrMode incorrecto (0 vs 1)

Con `attrMode: 0` PGSharp filtra por IV total (`minIV/maxIV`) e ignora los IVs individuales.
Con `attrMode: 1` filtra por `minatk/maxatk/mindef/maxdef/minsta/maxsta` exactos.

Verificado en `.dat` real: todos los feeds PvP del usuario tienen `attrMode: 1`.

**Fix:** cambiar `attrMode: 0` a `attrMode: 1` en `onAddToFeeds()`.

### BUG 3: pokemons[] con string en vez de numero Pokedex

PVPoke API devuelve `speciesId` como string (`"lickilicky"`, `"altaria"`).
PGSharp espera `pokemons: number[]` — el numero de Pokedex entero (ej: `446`, `334`).

Verificado en `PGSharp_export (5).dat`: los feeds exportados tenian `pokemons: ["lickilicky"]`
y PGSharp mostraba `#0` en la pantalla "Select Pokemon".

El gamemaster de PVPoke (`pokemon.json`) tiene campo `dex: number` con el numero de Pokedex.

**Fix:** extraer `dex` de `speciesData?.['dex']` en `pvp-api.service`, propagarlo por
`pvp-transformer` → `PvpRanking`, y usar `r.dex ? [r.dex] : [r.speciesId]` en el exporter.

---

## Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `pvp-ranking.model.ts` | Agrega `dex?: number` a `PvpRanking` y `PvpResponse` |
| `pvp-api.service.ts` | Extrae `speciesData?.['dex']` y lo incluye en `PvpResponse` |
| `pvp-transformer.service.ts` | Propaga `dex: item.dex` al `PvpRanking` |
| `pvp-exporter.service.ts` | `pokemons: r.dex ? [r.dex] : [r.speciesId]`; IVs con `??` |
| `pvp-generator.component.ts` | `attrMode: 1`; operadores `??` en lugar de `\|\|` para IVs que pueden ser 0 |

---

## Estructura del feed generado (correcto)

```json
{
  "name": "[PVP GREAT #1] Lickilicky",
  "pokemons": [446],
  "checkAll": false,
  "level": 1,
  "lvmax": 23.5,
  "minIV": 0,
  "maxIV": 100,
  "onlyShiny": false,
  "attrMode": 1,
  "minatk": 0,
  "maxatk": 0,
  "mindef": 15,
  "maxdef": 15,
  "minsta": 10,
  "maxsta": 10,
  "gender": 0,
  "form": 0,
  "size": 0,
  "notif": true,
  "distance": 0,
  "priority": 0,
  "shiny": false,
  "sortValue": 0,
  "sortDirection": 0
}
```

---

## Resultado de verificacion

- Importado en PGSharp en device fisico
- Pokemon detectado correctamente (no mas `#0`)
- IVs exactos filtrados por attrMode=1
- `distance: 0` = ilimitado — confirmado OK

# BUG-003 -- Encoding UTF-8 BOM corrompe emojis en notificaciones PVP Generator

**Sprint:** 6
**Status:** Fixed
**Severity:** Medium
**Reported:** 2026-11-24

---

## Description

Las notificaciones toast en `PvpGeneratorComponent` mostraban texto corrupto con caracteres ilegibles (`âœ…`, `pokÃ©mon`) en lugar de los emojis y acentos correctos (`✅`, `pokémon`). Causado por BOM (Byte Order Mark) al inicio del archivo `.ts` que corrompió los literales Unicode al ser procesados.

## Reproduction

1. Ir a `/pvp-generator`
2. Seleccionar una liga y presionar "OBTENER RANKINGS"
3. **Resultado actual:** toast muestra `âœ… 1 ligas cargadas correctamente`

**Expected result:** `✅ 1 ligas cargadas correctamente`

---

## Root Cause

`pvp-generator.component.ts` tenia BOM (`EF BB BF`) al inicio. Los literales de string con emojis y caracteres acentuados quedaron codificados como secuencias Latin-1 en lugar de UTF-8. Afecto 5 llamadas a `this.notif.show(...)`.

---

## Fix

| File | Change |
|------|--------|
| `src/app/pages/pvp-generator/pvp-generator.component.ts` | Reemplazar 5 strings corruptos por literales UTF-8 correctos (lineas 274, 296, 353, 381, 387) |

---

## Closure Criteria

- [x] Toast "OBTENER RANKINGS" muestra `✅ N ligas cargadas correctamente`
- [x] Toast "sin seleccion" muestra `Selecciona al menos un pokémon`
- [x] Toasts de agregar feeds muestran `✅` correctamente

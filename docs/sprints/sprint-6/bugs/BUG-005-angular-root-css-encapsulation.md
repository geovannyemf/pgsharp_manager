# BUG-005 -- Angular encapsula `:root {}` en styleUrls y rompe CSS custom properties

**Sprint:** 6
**Status:** Closed
**Severity:** High
**Reported:** 2026-12-03

---

## Description

Al incluir `:root { --token: value; }` dentro de un archivo CSS referenciado en `styleUrls` de un componente Angular standalone, Angular emite la regla como `[_ngcontent-ng-cXXX]:root { }`. Ese selector nunca coincide con el `:root` real del DOM, por lo que los custom properties no son accesibles en ningun lado de la app.

## Reproduction

1. Crear un componente standalone con `styleUrls: ['./shared.css']`
2. En `shared.css` definir tokens: `:root { --border2: #353a58; --success-rgb: 0, 230, 118; }`
3. En otro componente usar `var(--border2)` o `rgba(var(--success-rgb), .5)`
4. Resultado: los tokens resuelven como `undefined`, colores transparentes o invisibles

**Expected result:** Los tokens de `:root` estan disponibles globalmente como en cualquier CSS normal.

---

## Root Cause

Angular `ViewEncapsulation.Emulated` (default) scopes todas las reglas del archivo CSS al componente agregando un atributo `[_ngcontent-ng-cXXX]`. Esto incluye `:root`, convirtiendolo en `[_ngcontent-ng-cXXX]:root` -- un selector invalido para el elemento raiz del documento.

---

## Fix

| File | Change |
|------|--------|
| `src/styles.css` | Mover todos los tokens compartidos al `:root {}` global -- nunca definirlos en `styleUrls` de componentes |

Tokens movidos en esta sesion: `--success`, `--success-rgb`, `--border2`, `--rail-bg`, `--surface3`, `--accent-soft`.

---

## Regla de oro

> Cualquier CSS custom property que deba ser accesible fuera del componente que la define **debe vivir en `src/styles.css`**, no en `styleUrls`.

---

## Closure Criteria

- [x] Tokens PVP movidos a `src/styles.css` `:root`
- [x] Colores y divisores visibles en la app (verificado con ag-app-debugger)
- [x] `shared.css` `:root` puede quedar como documentacion interna del modulo, pero los tokens activos estan en `styles.css`

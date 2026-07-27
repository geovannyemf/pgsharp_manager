# ENH-PVP-015: Boton detalle feed + tooltips chips Nivel + columna LV min-max

**Fecha:** 2026-07-27
**Estado:** ✅ Aplicado
**Archivo:** `src/app/pages/pvp-generator/manual-search.component.ts`

## Mejoras aplicadas

### 1. Boton "Ver detalle" en cada fila de feed pendiente

Boton circular con icono SVG de lupa (estilo acento verde) en cada fila de la tabla
de feeds pendientes. Al hacer click abre un modal overlay con los datos completos del
feed seleccionado: nombre, liga, cadena evo, rank, nivel min-max, IVs ATK/DEF/STA, notif.

El modal recibe el `FeedRow` completo para mostrar los niveles calculados correctamente
(no los del feed original). Se cierra con click fuera o en la X.

### 2. Tooltips en chips de Nivel

Cada chip (Base / Medio / Max) tiene un `title` explicativo:

- **Base**: "Nivel 1 hasta el maximo calculado para la liga"
- **Medio**: "Nivel 1 hasta la mitad del nivel maximo (para poder evolucionar y seguir subiendo)"
- **Max**: "Solo el nivel exacto maximo (lv35 tope salvaje para ML)"

### 3. Columna LV muestra min-max

La columna "Nivel" en la tabla ahora muestra `{levelMin}-{lvmax}` en vez de solo `lvmax`.
Ejemplos: `1-18` (BAS), `9-18` (MED), `18-18` (MAX).

Header renombrado de "Lv" a "Nivel", ancho ampliado a 70px, alineacion centrada.
Columna IVs (ATK/DEF/STA) centrada, ancho 90px.
Columna de acciones con header "Accion" agrupa lupa + X.

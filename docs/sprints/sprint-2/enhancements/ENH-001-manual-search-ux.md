# ENH-001 — UX Redesign Busqueda Manual

**Sprint:** 2
**Branch:** feature/pvp-generator-sprint-1
**Estado:** Completado

## Descripcion

Mejoras de UX sobre la busqueda manual de PVP (US-015/016) para consolidar
configuracion, navegacion y presentacion de resultados en una sola pantalla cohesiva.

## Cambios implementados

### 1. Config panel inline (Liga + Distancia)
- Pills con icono SVG + color por categoria reemplazan los chips de texto plano
- **Liga**: GL (escudo, rosa), UL (estrella, cyan), ML (corona, dorado)
- **Distancia**: pin de mapa (azul) — opciones: Unlim, 5km, 10km, 50km, 100km
- Estado activo: borde + fondo suave del color de categoria; inactivo: opacity baja
- Minimo 1 liga siempre activa (toggle protegido)

### 2. Tabs Buscar / Importar con icono SVG
- Tab "Buscar Pokemon": icono lupa
- Tab "Importar lista": icono upload
- Reemplazan emojis `&#128270;` / `&#43;`

### 3. Importar lista batch
- Textarea para pegar N Pokemon separados por coma/salto/punto y coma
- Analisis con preview: OK (verde), sugerencia (amarillo), no encontrado (rojo)
- Progreso por Pokemon con estado GL/UL/ML individual
- Barra de progreso con porcentaje

### 4. Agrupamiento multi-criterio
- Selector "Agrupar por": Liga / Distancia / Pokemon (combinables)
- Bloques colapsables en la lista de feeds pendientes
- Sin agrupamiento: lista plana

### 5. Feed name format
- `formatFeedName`: max 28 chars, pad con espacios, prefijo NR si sin ranking
- Formato: `[Pokemon8] [Liga] Rank [###] [Dist]`

## Archivos modificados

- `src/app/pages/pvp-generator/manual-search.component.ts` — todo lo anterior
- `src/app/services/pvp-generator/pvp-exporter.service.ts` — formatFeedName

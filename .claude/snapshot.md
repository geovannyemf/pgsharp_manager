# Snapshot: pgsharp-manager

## What it is
Angular 19 mobile app (Capacitor/Android) para gestionar Pokemon GO: generador de feeds PvP, inventario PvP, farm spots, favoritos, raids, quests. Apunta a dispositivos Android via PGSharp.

## Domain entities
- `AppState` -- estado global persistido en localStorage via `StateService.saveLocal`
- `Feed` / `FeedData` -- feeds PvP exportables a PGSharp (formato JSON)
- `FarmSpot` / `FarmSpotMeta` -- spots de farmeo con coordenadas
- `Fav` -- pokemon favorito
- `CupDefinition` -- definicion de liga PvP (GL, UL, ML)
- `GameMasterSpecies` -- datos de especie desde gamemaster.json

## Critical flows
- Feed generation: `ManualSearchComponent` -> `PvpGeneratorComponent._commitFeeds` -> `PvpExporterService.buildFeedRows/applyFormat`
- State persistence: cualquier cambio -> `StateService.saveLocal` (hotspot: 24 llamadas)
- Rankings fetch: `PvpApiService.fetchRankings` -> pvpoke API externa
- GameMaster fetch: `PvpLevelService.fetchGameMaster` -> `/assets/gamemaster.json`

## Views / Navigation
- Bottom nav (shared): Feeds | PvP Generator | PvP Inventory | Farm Spots | Favs | Raids | Quests
- `pvp-generator` -- pagina principal, subcomponentes: header, league-selector, options-form, progress-indicator, results-table, manual-search, json-output
- `pvp-inventory` -- tabla de pokemon con sortBy
- `farm-spots` -- lista con mapa
- `favs` / `raids` / `quests` / `feeds` -- paginas simples

## Stack
- Framework: Angular 19 (standalone components, signals)
- Styling: CSS puro por componente (`*.component.css`) + `src/styles.css` global + `shared.css` en pvp-generator
- Mobile: Capacitor 8 (Android), `@capacitor/filesystem` para persistencia nativa
- Angular CDK: `^19.2.19` (usado para overlays/modales)
- TypeScript: ~5.7.2
- No Tailwind, no SCSS, no CSS modules -- CSS vanilla con variables CSS en styles.css
- No UI library (Material, etc.) -- componentes propios

## Conventions
- Un componente = tres archivos: `.ts` + `.html` + `.css` (colocados juntos)
- Componentes shared en `src/app/shared/`
- Modelos en `src/app/models/<dominio>/<nombre>.model.ts`
- Servicios en `src/app/services/<dominio>/<nombre>.service.ts`
- Paginas en `src/app/pages/<nombre>/`
- CSS: clases kebab-case, sin inline styles, variables CSS para tokens (definidas en `styles.css`)
- No usar `styleUrls` array -- un solo archivo CSS por componente

## Config
- Build: `ng build` -> `dist/`, deploy via `npx cap sync android`
- Dev: `ng serve` (port 4200) o `ng serve --host 0.0.0.0` para device fisico
- Assets estaticos: `src/assets/` (gamemaster.json, farm-spots.json)

## Git
- Branch activa: `feature/pvp-inventory`
- Main: `main`
- Ultimo commit: `docs(sync): US-065/066/067 + PLAN -- replicar toolbar manual-search a generador ligas`
- Estado: limpio (sin cambios staged/unstaged)

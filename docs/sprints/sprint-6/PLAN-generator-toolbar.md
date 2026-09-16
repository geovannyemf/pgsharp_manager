# Sprint 6 -- Plan: Funcionalidades Manual Search -> Generador de Ligas

**Branch:** feature/pvp-inventory
**Objetivo:** Replicar toolbar, stats bar y prevolucion de feeds desde busqueda manual al generador de ligas.

## US incluidas

| US | Titulo | Estado |
|----|--------|--------|
| [US-065](us/US-065.md) | Prevolucion en feeds del generador | Pendiente |
| [US-066](us/US-066.md) | Stats bar en generador de ligas | Pendiente |
| [US-067](us/US-067.md) | Toolbar sort/group/filter/nombrar | Pendiente |

## Orden de implementacion

US-065 -> US-066 -> US-067

US-065 primero: es logica de datos, independiente de UI. US-066 y US-067 son UI y pueden ir juntas si se prefiere.

## Decision de arquitectura: duplicar vs unificar

| Elemento | Decision | Razon |
|---|---|---|
| Stats bar HTML/CSS | Duplicar y adaptar | Bindings distintos, modelo diferente |
| Toolbar HTML | Duplicar y adaptar | Misma UI, logica diferente |
| sort/group/filter signals | Local en generator | PvpRanking[] vs ManualFeed[] son incompatibles |
| getEvolutionChainDexes | Reusar directo | Ya centralizado en service |
| buildFeedRows | Reusar directo | Ya centralizado en exporter service |

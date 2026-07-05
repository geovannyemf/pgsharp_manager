## Estado Sprint 2 (branch: `feature/pvp-generator-sprint-1`)

**Completado:**
- US-010 IVs rank 1 PvP ✅ — GL (Lickilicky 0/15/10 lv23.5) y UL (Tinkaton 10/15/15 lv51 CP=2499)
- BUG-UL-001 ✅ — `@Input() league`, `@Output() rankingsEnriched`, `MAX_LEVEL_IDX=100`
- UI cleanup ✅ — eliminados inputs nivel min, nivel max y distancia de `options-form`
- Fix Add to Feeds ✅ — IVs rank 1 local, `attrMode=1`, `pokemons=[dex]`; verificado en device PGSharp OK

**Siguiente:**
- US-011 — cache gamemaster.json: agregar `await this.levels.fetchGameMaster()` antes del `Promise.all` en `pvp-api.service.ts:46`; doc en `docs/sprints/sprint-2/us/US-011.md`

**Backlog critico pendiente:**
- Merge a main (rama lleva varios sprints abierta; Sprint 2 completo y verificado)

---


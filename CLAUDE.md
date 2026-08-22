## Estado Sprint 5 (branch: `feature/mobile-android-sprint-4`)

**Completado:**
- Sprint 4 cerrado ✅ — US-022 al US-031, ENH-003/004/005
- US-032 parcial — bottom-nav creado, sidebar oculto; faltan: orden correcto, color active cyan, Misiones tab
- US-033 parcial — CSS responsive en league-selector y options-form; faltan clases canonicas (.league-grid, .opt-row)
- US-034 parcial — bifurcacion @if(isMobile) tabla/cards; faltan: ::before liga, iv-row en card cerrada, dstat, detail-actions
- US-035 parcial — columnas ocultas en mobile; falta vista .feeds-list con dot de liga
- US-036 parcial — footer sticky implementado; faltan clases .bm-* y lista .bm-result-item

**Siguiente:**
- Corregir discrepancias criticas del AUDIT (ver `docs/sprints/sprint-5/AUDIT-mobile-responsive.md`)
- Prioridad 1: US-034 iv-row en card cerrada + ::before franja liga
- Prioridad 2: US-032 orden tabs + Misiones + color cyan active
- Prioridad 3: US-035 feeds-list real

**Scripts build:** `npm run android` (APK debug) | `android:release` (APK firma) | `android:dev` (live reload WiFi)

---


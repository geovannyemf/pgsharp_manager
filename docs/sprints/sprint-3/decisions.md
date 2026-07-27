# Decisiones de arquitectura — Sprint 3

## DEC-001 — Capacitor como estrategia de migracion Android (2026-07-27)

**Fecha:** Sprint 3 — Sesion 2026-07-27
**Estado:** Aprobada
**Afecta:** `capacitor.config.ts`, `android/`, `src/app/services/native-file.service.ts`

### Contexto

El flujo actual requiere la PC como intermediario: exportar .dat del celular, editar en la app web, volver a importar al celular. Se evaluo como eliminarlo.

### Decision

Usar **Ionic Capacitor** para empaquetar la app Angular existente como APK nativa de Android. Los archivos .dat se guardan en `Directory.Documents` del dispositivo (accesible por PGSharp).

### Consecuencias

- Se reutiliza 100% del codigo Angular existente
- Nuevo `NativeFileService` abstrae la diferencia entre browser y Android
- El build pipeline agrega: `ng build` -> `npx cap sync android` -> Android Studio APK

### Alternativas descartadas

- **PWA** — acceso a archivos en Android/iOS muy limitado; no viable para leer/escribir .dat en storage externo
- **React Native / Flutter** — reescritura total sin beneficio dado el codigo Angular ya funcional

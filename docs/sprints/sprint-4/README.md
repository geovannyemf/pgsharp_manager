# Sprint 4 — Epica Mobile Android

**Branch:** `feature/mobile-android-sprint-4`
**Estado:** En progreso
**Fecha inicio:** 2026-07-27

## Objetivo

Completar la migracion Android iniciada en Sprint 3 (ENH-004). Producir una APK funcional e instalable que reemplace la PC en el flujo de edicion de .dat para PGSharp.

## Contexto

La base de Capacitor ya existe (carpeta `android/`, `NativeFileService`, exports migrados). Lo que falta es resolver los bloqueantes criticos (storage, permisos, layout) y los requisitos de release (firma, build script, branding).

## Riesgo critico

El path `Directory.Documents` en Android 10+ apunta al storage privado de la app, NO a `/sdcard/Documents/`. Si PGSharp no puede leer desde ahi, el flujo central de la app no funciona. **US-022 debe resolverse primero.**

## User Stories

| ID | Descripcion | Prioridad | Estado |
|----|-------------|-----------|--------|
| [US-022](us/US-022.md) | Permisos storage Android 10+ (scoped storage) | Critica | Completado |
| [US-023](us/US-023.md) | requestPermissions() en runtime | Critica | Completado |
| [US-024](us/US-024.md) | Layout responsive mobile | Alta | Completado |
| [US-025](us/US-025.md) | Navegacion mobile (bottom tabs / hamburger) | Alta | Completado |
| [US-026](us/US-026.md) | Error handling en NativeFileService | Alta | Completado |
| [US-027](us/US-027.md) | Firmar APK (keystore + signingConfig) | Media | Completado |
| [US-028](us/US-028.md) | Script build one-command + live reload WiFi | Media | Completado |
| [US-029](us/US-029.md) | Icono y splash screen custom | Baja | Completado |
| [US-030](us/US-030.md) | Intent filter para abrir .dat desde file manager | Baja | Completado |
| [US-031](us/US-031.md) | Fuentes locales (sin Google Fonts) | Baja | Completado |

## Orden de ejecucion recomendado

1. US-022 + US-023 — desbloquean el flujo principal
2. US-024 + US-025 — hacen la app usable en telefono
3. US-026 — calidad minima para release
4. US-027 + US-028 — producir APK real
5. US-029 + US-030 + US-031 — pulido final

## Decisiones de diseno

Ver [decisions.md](decisions.md)

## Herencia de Sprint 3

- `ENH-004`: [enhancements/ENH-004-capacitor-android-migration.md](../sprint-3/enhancements/ENH-004-capacitor-android-migration.md)
- `DEC-001`: [decisions.md sprint-3](../sprint-3/decisions.md)

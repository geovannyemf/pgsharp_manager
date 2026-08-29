# ENH-004 — Migracion Android con Capacitor

**Fecha:** 2026-07-27
**Estado:** En progreso (falta compilar APK)
**Branch:** `feature/pvp-generator-sprint-1`

## Objetivo

Convertir la app Angular en una APK de Android para eliminar la PC como intermediario en el flujo de edicion de .dat para PGSharp.

## Flujo objetivo

```
Celular -> App (APK) lee .dat desde /sdcard/
        -> edita, genera feeds PVP
        -> guarda .dat en /sdcard/Documents/
        -> PGSharp importa directo
```

## Lo que se hizo

### Instalacion Capacitor
- `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/filesystem`
- `capacitor.config.ts`: appId=`com.pgsharp.manager`, webDir=`dist/pgsharp-manager/browser`
- Plataforma Android inicializada: carpeta `android/` generada

### NativeFileService
Nuevo servicio en `src/app/services/native-file.service.ts`:
- Detecta automaticamente si corre en Android nativo o en browser
- En Android: guarda en `Directory.Documents` (`/sdcard/Documents/`)
- En browser: comportamiento original (download link del navegador)

### Puntos de export adaptados
| Archivo | Metodo | Cambio |
|---------|--------|--------|
| `src/app/app.component.ts` | `exportDat()` | Usa `nativeFile.saveBinary()` |
| `src/app/pages/pvp-generator/json-output.component.ts` | `downloadJson()` | Usa `nativeFile.saveText()` |
| `src/app/pages/validate.component.ts` | `exportAndValidate()` | Usa `nativeFile.saveBinary()` |

## Pendiente

- Instalar Android Studio en PC
- `npx cap open android` -> Build APK desde Android Studio
- Instalar APK en celular y validar flujo completo

## Scripts de desarrollo (desde Sprint 4)

```bash
# Generar APK debug completo (no requiere Android Studio)
npm run android

# Desarrollo en vivo — ver cambios en el telefono al instante por WiFi
npm run android:dev
```

Ver flujo completo y requisitos en `docs/mobile/01-dev-workflow.md`.

## Decision relacionada

Ver [DEC-001 en decisions.md](../decisions.md)

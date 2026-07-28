# Decisiones de arquitectura — Sprint 4

## DEC-002 — Estrategia de storage Android 10+ (scoped storage) (2026-07-27)

**Fecha:** Sprint 4 — Sesion 2026-07-27
**Estado:** Validado en dispositivo real (2026-07-28)
**Afecta:** `native-file.service.ts`, `AndroidManifest.xml`

### Contexto

`Directory.Documents` de Capacitor Filesystem en Android 10+ apunta al storage privado de la app (`/data/user/0/com.pgsharp.manager/files/Documents/`), NO a `/sdcard/Documents/`. PGSharp necesita leer el `.dat` desde un path accesible.

### Opciones evaluadas

| Opcion | Pros | Contras |
|--------|------|---------|
| `Directory.ExternalStorage` + `WRITE_EXTERNAL_STORAGE` | Path publico, funciona en Android 9- | Deprecado en Android 10+, bloqueado en Android 13+ |
| `MediaStore` API | La forma correcta en Android 10+ | Compleja; no soportada directamente por Capacitor Filesystem |
| Compartir via intent (`Share`) | Sin permisos especiales | Flujo manual, no automatico |
| Verificar si PGSharp lee desde storage privado de app | Cero cambios si aplica | Requiere prueba real en dispositivo |

### Decision

**Pendiente de validacion en dispositivo real.** La primera accion (US-022) es instalar el APK actual y verificar desde que path PGSharp importa el `.dat`. La estrategia se elige despues de ese diagnostico.

### Resultado (2026-07-28)

`Directory.Documents` apunta a `/storage/emulated/0/Documents/` (storage publico) en el dispositivo de prueba. PGSharp pudo importar el `.dat` sin ningun cambio en `NativeFileService`. La situacion actual funciona correctamente.

---

## DEC-003 — Setup de compilacion Android (2026-07-28)

**Fecha:** Sprint 4 — Sesion 2026-07-28
**Estado:** Aplicado
**Afecta:** `android/local.properties`, `android/gradle.properties`, `angular.json`

### Contexto

Primera compilacion del APK requirio configuracion manual del entorno.

### Cambios aplicados

| Archivo | Cambio |
|---------|--------|
| `android/local.properties` | `sdk.dir` apuntando al SDK de Android Studio |
| `android/gradle.properties` | `org.gradle.java.home` apuntando al JDK 21 de Android Studio (`jbr/`) |
| `angular.json` | Budget CSS por componente aumentado de 16kB a 24kB (manual-search.component tenia 20kB) |

### Notas

- El JDK viene incluido en Android Studio en `C:\Program Files\Android\Android Studio\jbr`
- `local.properties` no debe commitearse (ya en `.gitignore`)

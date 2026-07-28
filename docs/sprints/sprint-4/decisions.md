# Decisiones de arquitectura — Sprint 4

## DEC-002 — Estrategia de storage Android 10+ (scoped storage) (2026-07-27)

**Fecha:** Sprint 4 — Sesion 2026-07-27
**Estado:** Pendiente de validacion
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

### Consecuencias

- Si PGSharp lee storage privado: no hay problema, situacion actual funciona
- Si requiere path publico: evaluar `Directory.ExternalStorage` (Android 9-) o intent Share (Android 10+)

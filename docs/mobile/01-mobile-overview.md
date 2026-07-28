# Mobile Android — Guia para nuevos en el proyecto

> Si nunca tocaste desarrollo mobile, este doc es para ti.
> La app es principalmente web (Angular), pero puede instalarse en Android como si fuera una app nativa.

---

## Como funciona esto (la idea simple)

Imagina que la app web vive dentro de una "cajita" que el telefono entiende como app.
Esa cajita se llama **Capacitor**. No cambia el codigo Angular — solo lo envuelve.

```
Tu codigo Angular  -->  Capacitor (bridge)  -->  Android
   (igual de siempre)       (la cajita)         (el telefono)
```

El codigo Angular no sabe si esta corriendo en un browser o en un telefono.
Solo le pregunta a Capacitor: "eres nativo?" y actua segun la respuesta.

---

## Estructura de carpetas

```
pgsharp_manager/
  src/                          <- codigo Angular (web + mobile comparten esto)
    app/
      services/
        native-file.service.ts  <- UNICO punto de contacto con Android
  android/                      <- carpeta generada por Capacitor, NO editar a mano
  capacitor.config.ts           <- configuracion del bridge (donde guarda archivos, etc.)
```

**Regla de oro:** todo lo que sea especifico de Android va en `native-file.service.ts`.
El resto de la app no debe saber que Android existe.

---

## native-file.service.ts — el guardian

Este servicio tiene una sola responsabilidad: decidir como guardar un archivo.

```
exportar archivo
    |
    +--> estoy en Android? --> pide permiso --> escribe en Documents/
    |
    +--> estoy en browser? --> descarga como archivo normal
```

Si el usuario esta en el telefono y **niega el permiso**, la app lanza un error con mensaje claro.
Nunca falla silenciosamente.

---

## Permisos Android (por que existen)

En Android 13+, una app no puede escribir en la carpeta Documents del usuario sin pedirle permiso.
Es como tocar la puerta antes de entrar.

La app hace esto en dos pasos:
1. Revisa si ya tiene permiso (para no volver a pedir si ya lo dio)
2. Si no tiene, muestra el dialogo del sistema al usuario

Esto pasa **solo en Android**. En el browser no existe ese concepto.

---

## Donde guarda los archivos en Android

```
/storage/emulated/0/Documents/
```

Esa es la carpeta "Documents" del usuario en el telefono.
PGSharp importa los `.dat` desde ahi, por eso la app guarda ahi directamente.

---

## Impacto de cambios mobile en la web

**Casi ninguno.** Los cambios en `native-file.service.ts` tienen guards:

```typescript
if (!this.isNative()) {
  // esto solo corre en browser
}
```

Si agregas codigo nativo correctamente (dentro del guard), la web no se ve afectada.

---

## Pruebas regresivas

| Cambio | Web necesita prueba? | Android necesita prueba? |
|--------|---------------------|--------------------------|
| Logica dentro del guard nativo | No | Si |
| Logica fuera del guard (compartida) | Si | Si |
| Cambio en `capacitor.config.ts` | No | Si |
| Cambio en componentes Angular | Si | Si (construir APK) |

---

## Como construir el APK (para probar en el telefono)

Esto requiere **Android Studio** instalado. Los pasos basicos:

```bash
ng build                     # compila Angular
npx cap sync                 # sincroniza con Android
npx cap open android         # abre Android Studio
```

Desde Android Studio: Build > Generate Signed APK.

> Ver DEC-002 y DEC-003 en docs/sprints/sprint-4/ para decisiones de configuracion.

---

## Para saber mas

| Tema | Donde leer |
|------|-----------|
| Historia de la migracion a Android | `docs/sprints/sprint-3/enhancements/ENH-004-capacitor-android-migration.md` |
| Decisiones de arquitectura Android | `docs/sprints/sprint-4/README.md` |
| US activas de mobile | `docs/sprints/sprint-4/us/` |

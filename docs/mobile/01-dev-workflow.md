# Flujo de desarrollo Mobile Android

## Scripts disponibles

| Comando | Uso |
|---------|-----|
| `npm run android` | Genera el APK debug completo (build + sync + gradle) |
| `npm run android:dev` | Inicia servidor de desarrollo para live reload en el telefono |

---

## Generar APK (primera vez o cambios nativos)

```
npm run android
```

El APK queda en:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

Instalar en el telefono por USB o compartir por WhatsApp/Drive.

---

## Live reload en WiFi (desarrollo diario)

Ver cambios de Angular en el telefono al instante, sin reinstalar el APK.

### Requisitos (solo la primera vez)

1. Telefono conectado por USB
2. Activar modo desarrollador: Ajustes > Acerca del telefono > tocar "Numero de compilacion" 7 veces
3. Activar depuracion USB: Ajustes > Opciones de desarrollador > Depuracion USB
4. Cambiar modo USB a "Transferencia de archivos (MTP)" desde notificaciones
5. Aceptar dialogo "Permitir depuracion USB" en la pantalla del telefono
6. Verificar que el telefono aparece: `adb devices` debe mostrar `device` (no `unauthorized`)

> `adb` esta en `C:\Users\geova\AppData\Local\Android\Sdk\platform-tools\adb.exe`

### Arrancar live reload

```
npm run android:dev
```

Luego lanzar el APK ya instalado en el telefono. La app se conecta al servidor por WiFi (misma red).

Cada vez que guardas un archivo `.ts` o `.html`, el telefono se actualiza solo.

### Despues de la primera vez

El USB ya no es necesario. Solo:
1. PC y telefono en el mismo WiFi
2. `npm run android:dev` corriendo
3. Abrir la app en el telefono

---

## Cuando reinstalar el APK

El live reload solo actualiza la parte web (Angular). Reinstalar el APK cuando:

- Se agrega o cambia un plugin de Capacitor
- Se modifican permisos en `AndroidManifest.xml`
- Se cambia `capacitor.config.ts`
- Cualquier cambio en la carpeta `android/`

---

## Notas de entorno

- ANDROID_HOME: `C:\Users\geova\AppData\Local\Android\Sdk`
- El firewall de Windows debe permitir el puerto 4200 en redes privadas
- Si el telefono no conecta, verificar que ambos esten en el mismo WiFi (no red de invitados)

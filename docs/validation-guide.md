# Guía de Validación — Cómo verificar tu archivo .dat

Hay dos formas de validar tu archivo .dat antes de importarlo en PGSharp: desde la app web o desde la línea de comandos.

---

## Opción 1: Validación desde la App Web (Recomendado)

### Pasos

1. **Abre la app** en http://localhost:4200

2. **Carga tu archivo .dat**
   - Botón "⬆ Cargar .dat" en la barra superior
   - Selecciona tu archivo

3. **Ve a la sección "Validación"**
   - En el sidebar izquierdo, haz clic en "Validación" (ícono de check)

4. **Haz clic en "🔍 Validar archivo actual"**
   - La app analizará tu archivo
   - Verá las 4 secciones (Raids, Favs, Quests, Feeds)

### Qué verás

```
Estado del Archivo Cargado

[Validación EXITOSA / FALLIDA]

╔════════════════════════════════════════════╗
║ Raids              3 / 3         ✓        ║
║ Favs               14 / 14       ✓        ║
║ Quests             10 / 10       ✓        ║
║ Feeds              8 / 8         ✓        ║
╚════════════════════════════════════════════╝

[Errores] (si hay)
[Avisos] (si hay)

[✓ Exportar (.dat validado)]
```

### Criterios de validación

| Sección | Elementos esperados | Estado | Si falla |
|---------|-------------------|--------|----------|
| Raids | 3 | ✓ | ✗ Revisar que la sección `hlfeedsraid` existe |
| Favs | 14 | ✓ | ✗ Revisar que la sección `hlfavor` existe |
| Quests | 10 | ✓ | ✗ Revisar que la sección `hlfeedsquest` existe |
| Feeds | 8 | ✓ | ✗ Revisar que la sección `hlfeeds` existe |

### Si la validación es EXITOSA ✓

- Tu archivo está listo
- Haz clic en **"✓ Exportar (.dat validado)"**
- El archivo se descargará como `PGSharp_export.dat`
- Importa en PGSharp sin riesgo

### Si la validación falla ✗

Verás errores específicos como:

```
Errores:
- Sección 'feeds' (hlfeeds) no encontrada
- feeds: se esperaban 8 elementos, se encontraron 5
```

**Qué hacer:**
1. Vuelve a cargar el archivo original desde cero
2. NO edites nada
3. Exporta nuevamente
4. Valida de nuevo

Si persiste, el archivo original puede estar corrupto.

---

## Opción 2: Validación desde línea de comandos

### Requisitos

- Python 3.8+
- Los archivos .dat (original y exportado)

### Pasos

1. **Abre una terminal** en la carpeta del proyecto

2. **Descarga el script de validación**
   ```bash
   cd scripts/
   ```

3. **Ejecuta la validación**
   ```bash
   python3 validate-dat.py <archivo-original> <archivo-exportado>
   ```

### Ejemplo real

```bash
python3 validate-dat.py public/PVP311004.dat public/PGSharp_export.dat
```

### Output esperado si todo está bien

```
======================================================================
VALIDADOR DE ARCHIVOS .DAT
======================================================================

Original:  62,532 bytes
Exported:  62,532 bytes
Tamaño:    OK (idéntico)

----------------------------------------------------------------------
VALIDACION DE SECCIONES
----------------------------------------------------------------------

[RAIDS] Key: hlfeedsraid
  Original:  byte 9800  | 3 elementos
  Exported:  byte 9800  | 3 elementos ✓

[FAVS] Key: hlfavor
  Original:  byte 15558 | 14 elementos
  Exported:  byte 15558 | 14 elementos ✓

[QUESTS] Key: hlfeedsquest
  Original:  byte 16757 | 10 elementos
  Exported:  byte 16757 | 10 elementos ✓

[FEEDS] Key: hlfeeds
  Original:  byte 17730 | 8 elementos
  Exported:  byte 17730 | 8 elementos ✓

----------------------------------------------------------------------
VALIDACION BINARIA
----------------------------------------------------------------------

Archivos idénticos (byte a byte): ✓

----------------------------------------------------------------------
RESUMEN
----------------------------------------------------------------------

Secciones válidas:   4/4 ✓
Secciones faltantes: 0/4
Secciones inválidas: 0/4

✅ VALIDACION EXITOSA
El archivo exportado es válido y puede importarse en PGSharp
```

### Si hay errores

```
Secciones válidas:   2/4 ✓
Secciones faltantes: 1/4
Secciones inválidas: 1/4

❌ VALIDACION FALLIDA
El archivo exportado tiene problemas y NO debe importarse
```

Verás qué sección falta o tiene un conteo incorrecto.

---

## Checklist de validación completa

Sigue estos pasos en orden para una validación exhaustiva:

### 1. Antes de exportar

```
[ ] Abre la app
[ ] Carga tu archivo .dat original
[ ] Ve a Validación
[ ] Haz clic en "Validar archivo actual"
[ ] Verifica: 3 raids, 14 favs, 10 quests, 8 feeds ✓
[ ] Verifica: Sin errores, sin avisos ✓
```

### 2. Sin editar nada

```
[ ] Exporta el archivo ("✓ Exportar")
[ ] Se descarga como PGSharp_export.dat ✓
[ ] Ejecuta: python3 validate-dat.py public/PVP311004.dat public/PGSharp_export.dat
[ ] Verifica: "Archivos idénticos" ✓
[ ] Verifica: Exit code 0 ✓
```

### 3. Edita y exporta

```
[ ] Vuelve a cargar el .dat original
[ ] Edita UN feed (cambia el nombre)
[ ] Exporta nuevamente
[ ] Corre la validación
[ ] Verifica: Secciones = 3+14+10+8 ✓
[ ] Verifica: No contiene archivo anterior corrupto ✓
```

### 4. Importa en PGSharp

```
[ ] Abre PGSharp
[ ] Settings > Import
[ ] Selecciona el .dat exportado
[ ] Espera...
[ ] ✓ "Importado correctamente" (sin "Unknown error")
[ ] Verifica: Tus cambios están en PGSharp ✓
```

---

## Qué significa cada status

### ✓ OK
- Sección encontrada
- Conteo de elementos es correcto
- JSON es válido

### — Missing
- La sección NO se encontró en el archivo
- El archivo puede estar corrupto o ser una versión antigua
- Recarga el archivo original

### ✗ Error
- La sección existe pero tiene número incorrecto de elementos
- El JSON es inválido
- El archivo se corrompió durante la exportación
- **NO importes en PGSharp**

---

## Problemas comunes y soluciones

| Problema | Síntoma | Solución |
|----------|---------|----------|
| Archivo corrupto | "Sección X no encontrada" | Descarga el .dat de PGSharp nuevamente |
| Datos editados | "Tamaño diferente (+2714 bytes)" | Es normal si editaste. Valida conteos de elementos. |
| Exportación falla | "Error al exportar" | Cierra sesión, abre navegador, carga .dat de nuevo |
| rawDat no persiste | Cada sesión pide recargar .dat | Actualiza la app (Ctrl+F5) |
| Validación falla post-fix | "Sección lost" | Bug residual. Reporta en GitHub. |

---

## Diferencia entre verificaciones

| Verificación | Qué hace | Cuándo | Resultado |
|-------------|----------|--------|-----------|
| **App Validación** | Parsea el .dat en Angular | Antes de exportar | ✓/✗ en la UI |
| **Script Python** | Compara original vs exportado byte a byte | Después de exportar | Reporte detallado en terminal |
| **Importar en PGSharp** | Valida el formato binario completo | Final | ✓ si no muestra error, ✗ si dice "Unknown error" |

La **App Validación** es más rápida.  
El **Script Python** es más detallado.  
**Importar en PGSharp** es la prueba definitiva.

---

## Cómo reportar un bug de validación

Si la app valida como "✓ OK" pero PGSharp muestra "Unknown error":

1. Descarga el .dat exportado
2. Guarda el .dat original también
3. Ejecuta:
   ```bash
   python3 validate-dat.py original.dat exported.dat > validation_report.txt
   ```
4. Abre un issue en GitHub con los archivos y el reporte

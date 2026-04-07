# Referencia Rápida de Validación

## Flujo rápido (2 minutos)

```
1. Carga tu .dat en la app
2. Ve a "Validación"
3. Haz clic en "Validar archivo actual"
4. Si ves 4 "✓", haz clic en "Exportar"
5. Listo
```

---

## Valores esperados (PVP311004.dat)

```
Raids:  3 elementos  (Lv 5 Potenciados, Megas Potenciados, Todos Potenciados)
Favs:   14 elementos (Brazil, Montreal, Buenos Aires... Dubai, Karachi)
Quests: 10 elementos (Venuzaur, Charizard, Blastoise... Electrode 10km)
Feeds:  8 elementos  (Gimnasios 100IV, Megas, Riolu, Mimikyu x4)
```

---

## Interpretación de estados

| Estado | Icono | Significado | Acción |
|--------|-------|------------|--------|
| OK | ✓ | Sección válida, conteo correcto | Exporta |
| Missing | — | Sección no encontrada | Recarga el .dat |
| Error | ✗ | Conteo incorrecto o JSON inválido | NO exportes |

---

## Validación por línea de comandos (rápido)

```bash
cd scripts
python3 validate-dat.py ../public/PVP311004.dat ../public/PGSharp_export.dat
```

Resultado:
- `✅ VALIDACION EXITOSA` → OK para PGSharp
- `❌ VALIDACION FALLIDA` → NO importes en PGSharp

---

## Checklist mínimo

```
[ ] Cargué el .dat
[ ] Validé (vi 4 "✓")
[ ] Exporté
[ ] No importé en PGSharp todavía (si no confías)
[ ] Corrí el script Python
[ ] Script dice "EXITOSA"
[ ] Ahora sí importé en PGSharp
[ ] PGSharp dice "OK" (sin "Unknown error")
```

---

## Errores comunes

| Error | Causa | Solución |
|-------|-------|----------|
| "Sección X no encontrada" | Archivo corrupto o viejo | Reexporta desde PGSharp |
| "X elementos, esperados Y" | Los datos se corrompieron | Recarga el .dat original |
| Validation OK pero PGSharp dice error | Bug en el parser | Reporta en GitHub |
| "rawDat no persistido" | Sesión vieja | Cierra navegador, abre de nuevo |

---

## Diferencia de tamaño esperada

```
Original:  62,532 bytes
Exportado: 62,532 bytes (si no editaste)
           65,000+ bytes (si editaste y agregaste caracteres)
```

Si es idéntico = validación perfecta ✓

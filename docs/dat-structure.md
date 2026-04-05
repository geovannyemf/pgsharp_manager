# Estructura del archivo .dat de PGSharp

Archivo de referencia: `public/PVP311004.dat` (62,532 bytes)

---

## Formato general

El `.dat` es un **archivo binario propietario** de PGSharp. Internamente embebe secciones de configuración en formato JSON, identificadas por claves de texto plano que actúan como marcadores.

```
[ bytes binarios del sistema PGSharp ]
  ...
  <KEY_STRING> <3 bytes prefijo> <JSON array>
  ...
  <KEY_STRING> <3 bytes prefijo> <JSON array>
  ...
[ más bytes binarios ]
```

---

## Secciones detectadas (en PVP311004.dat)

| Sección | Key en bytes | Posición (bytes) | Prefijo binario | Elementos |
|---------|-------------|-----------------|-----------------|-----------|
| Raids | `hlfeedsraid` | 9,800 | `74 01 aa` | 3 |
| Favoritos | `hlfavor` | 15,558 | `74 04 5f` | 14 |
| Investigaciones | `hlfeedsquest` | 16,757 | `74 03 4c` | 10 |
| Feeds Pokémon | `hlfeeds` | 17,730 | `74 0b 12` | 8 |

---

## Prefijo binario de 3 bytes

Inmediatamente después de cada key y antes del `[` del JSON hay exactamente **3 bytes**:

```
Byte 0: 0x74 ('t') — constante en todas las secciones observadas
Bytes 1-2: longitud del JSON en big-endian
```

Ejemplos:
```
hlfeedsquest  74 03 4c  →  longitud JSON = 0x034C = 844  bytes
hlfeedsraid   74 01 aa  →  longitud JSON = 0x01AA = 426  bytes
hlfavor       74 04 5f  →  longitud JSON = 0x045F = 1119 bytes
hlfeeds       74 0b 12  →  longitud JSON = 0x0B12 = 2834 bytes
```

> **Nota para el parser**: aunque la longitud está codificada en los 2 bytes, el parser actual NO la usa — en cambio usa `findJsonEnd()` que cuenta brackets anidados. Ambos métodos deben dar el mismo resultado.

---

## Colisión de prefijos — riesgo crítico

La key `hlfeeds` es **prefijo literal** de las otras dos:

```
hlfeeds        → posición 17730  (real)
hlfeeds + raid → posición 9800   (hlfeedsraid)
hlfeeds + quest→ posición 16757  (hlfeedsquest)
```

Un `text.indexOf('hlfeeds')` devolverá **9800** (dentro de `hlfeedsraid`), no 17730.

**Regla obligatoria del parser:** siempre buscar en este orden:
1. `hlfeedsquest` (13 chars)
2. `hlfeedsraid` (11 chars)
3. `hlfavor` (7 chars)
4. `hlfeeds` (7 chars)

Registrar los rangos ya procesados y hacer skip si hay colisión.

---

## Problema de offsets texto vs bytes

El parser actual decodifica el binario a `string` con `TextDecoder('utf-8', { fatal: false })`. Los bytes no-UTF8 se convierten a `\uFFFD` (1 char), pero en el binario ocupan 1 o más bytes. Esto hace que **posiciones en el string ≠ posiciones en el buffer de bytes**.

**Impacto**: cuando el parser localiza la key en el texto y luego intenta reemplazar bytes en el buffer original, los offsets pueden estar desalineados si hay bytes inválidos antes de la sección.

Verificado en PVP311004.dat:
- `text.find('hlfeedsraid')` devuelve `9796` (chars)
- `bytes.find(b'hlfeedsraid')` devuelve `9800` (bytes)
- Diferencia: 4 bytes inválidos UTF-8 antes de la sección

---

## Diagrama de posiciones en PVP311004.dat

```
Offset (bytes)
    0 ─────────────────────────────────────────
          [ Cabecera binaria PGSharp (~9.8KB) ]
 9800 ─── hlfeedsraid [74 01 aa] [JSON raids]
         → 3 raids: "Lv 5 Potenciados", "Megas Potenciados", "Todos Potenciados"
         → JSON termina ~byte 10,233
15558 ─── hlfavor [74 04 5f] [JSON favs]
         → 14 favoritos: Brazil, Montreal, Buenos Aires... Dubai, Karachi
         → JSON termina ~byte 16,680
16757 ─── hlfeedsquest [74 03 4c] [JSON quests]
         → 10 investigaciones: Venuzaur 10km, Charizard 10km... Electrode 10km
         → JSON termina ~byte 17,604
17730 ─── hlfeeds [74 0b 12] [JSON feeds]
         → 8 feeds: Gimnasios 100IV, Megas 100IV, Riolu, Mimikyu...
         → JSON termina ~byte 20,567
20567 ─── [ Resto del archivo binario PGSharp ]
62532 ─── EOF
```

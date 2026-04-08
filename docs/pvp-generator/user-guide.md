# PVP Generator — Guía de usuario

## ¿Qué es PVP Generator?

Es una herramienta dentro de PGSharp Manager que te permite **importar automáticamente los mejores pokémon para competir** en Pokémon GO.

En lugar de:
1. Buscar manualmente qué pokémon son buenos en cada liga
2. Anotar sus IVs exactos
3. Agregarlos uno a uno a PGSharp

Ahora puedes:
1. Click en "PVP Generator"
2. Selecciona una liga (Great, Ultra o Master)
3. Vés los Top 10 mejores pokémon con sus IVs
4. Guardar directamente en PGSharp

---

## Paso a paso: Importar un ranking

### 1. Abre PVP Generator

En la barra lateral izquierda, busca y click en **"PVP Generator"** (icono de ranking).

### 2. Selecciona una liga

Se abrirá una pantalla con 3 opciones:

- **Great League** (GL) — CP ≤ 1500
  - Para pokémon pequeños/medianos
  - Mejor para principiantes y mid-tier

- **Ultra League** (UL) — CP ≤ 2500
  - Para pokémon medianos/grandes
  - Mayor variedad de pokémon

- **Master League** (ML) — Sin límite de CP
  - Para pokémon grandes (legendarios, shinies)
  - Competencia de alto nivel

### 3. Revisa la preview

Después de seleccionar una liga, verás una tabla como esta:

```
Rank | Pokémon    | ATK | DEF | HP | LV  | CP   | Score
-----|------------|-----|-----|----|----|------|-------
1    | Galvantula | 0   | 15  | 15 | 51 | 1499 | 50.0
2    | Crobat     | 0   | 14  | 15 | 51 | 1499 | 49.5
3    | Scrafty    | 0   | 13  | 15 | 50 | 1500 | 48.2
...
```

**Qué significan los números:**
- **ATK/DEF/HP** — Individual Values (IVs) de cada stat
- **LV** — Nivel recomendado para alcanzar ese CP
- **CP** — Combat Power (poder en batalla)
- **Score** — Rating de qué tan bueno es en esa liga

### 4. Guarda en PGSharp

Si los datos se ven correctos, click en **"Guardar como Feeds"**.

Verás un mensaje: ✓ 10 feeds guardados

### 5. Exporta tu .dat

Ve a la sección **"Feeds"** — verás los nuevos feeds con nombres como:
```
[PVP GL #1] Galvantula
[PVP GL #2] Crobat
[PVP GL #3] Scrafty
```

Ahora, haz click en **"Exportar .dat"** en la parte superior.

Descarga el archivo y cópialo a tu móvil.

### 6. Importa en PGSharp

En PGSharp (móvil):
1. Settings → Import
2. Selecciona el .dat descargado
3. ✓ Listo — ya tienes los rankings

---

## Opciones avanzadas

### Cambiar cantidad de rankings

Por defecto importa Top 10, pero puedes cambiar:

- **Top 5** — Solo los mejores 5
- **Top 25** — Los mejores 25
- **Custom** — Escribe el número que quieras (1-100)

Selecciona antes de hacer click en la liga.

### Actualizar desde PVPoke

Los rankings se guardan localmente (cache) y no se refetcha hasta que pasen **1 hora**.

Para forzar una actualización:
- Click en **"Actualizar"** (botón con icono de refresh)

Útil si:
- La meta cambió recientemente
- Quieres estar seguro de tener datos frescos

### Limpiar cache

Si algo se ve raro o quieres empezar de cero:
- Click en **"Limpiar cache"**

Esto borra los datos guardados, pero puedes importar nuevamente.

### Buscar un pokémon

Si tienes 25+ rankings, usa la barra de búsqueda:
```
Escribe "galv" → solo muestra Galvantula
Escribe "cro" → solo muestra Crobat
```

---

## Preguntas frecuentes

### ¿Por qué Galvantula tiene IVs 0/15/15 en GL pero 15/15/0 en UL?

Porque diferentes ligas tienen diferentes limits de CP. Para alcanzar exactamente 1500 CP en GL, Galvantula necesita IVs bajos en ATK pero altos en DEF/HP. En UL (2500 CP) puede tener ATK más alto.

Es matemática pura — cada pokémon tiene un "spread óptimo" por liga.

### ¿Puedo editar manualmente los IVs?

Sí, después de guardar como feeds, ve a **"Feeds"** y edita el feed como cualquier otro.

Solo recuerda:
- Los IVs deben estar en rango [0-15]
- El level debe estar entre 0.5 y 51
- Si cambias los IVs, el CP también cambia

### ¿Los datos siempre están actualizados?

El cache tiene validez de **1 hora**. Después se marca como "Stale" (anticuado) y puedes refrescar.

PVPoke actualiza la meta cada 2-3 semanas, así que los datos siempre son recientes.

### ¿Qué hago si veo "Error al conectar a PVPoke"?

**Probablemente causas:**
1. **Sin internet** — Verifica tu conexión
2. **Proxy bloqueante** — Si estás en una red corporativa, intenta con VPN
3. **PVPoke down** — Muy raro, pero puedes usar datos cacheados

La app te mostrará una opción "Usar datos offline" si tienes cache disponible.

### ¿Los feeds creados se sincronizar con PGSharp automáticamente?

No — tienes que:
1. Exportar el .dat desde PGSharp Manager
2. Importarlo manualmente en PGSharp (Settings → Import)

Es un proceso manual pero rápido (5 segundos).

### ¿Qué pasa si importo GL hoy y UL mañana?

Perfectamente válido. Se agregan como feeds separados y coexisten.

Un pokémon puede estar en GL, UL y ML a la vez (con IVs diferentes en cada liga).

---

## Troubleshooting

### "No hay datos para esa liga"

Significa que la API de PVPoke no devolvió resultados. Intenta:
- Otro league (GL, UL o ML)
- Refrescar cache
- Esperar 5 minutos y reintentar

### "Timeout" (respuesta >5 segundos)

PVPoke está lento o tu conexión es lenta. Intenta:
- Click "Reintentar"
- Espera unos minutos
- Usar otra red (WiFi vs datos móviles)

### Los datos no aparecen en PGSharp

Pasos de validación:
1. ¿Descargaste el .dat correctamente?
2. ¿Lo copiaste al teléfono?
3. ¿Hiciste Import en PGSharp Settings?
4. ¿El archivo no se corrompió en la descarga?

Si todo está OK pero aún no funciona, reporta el error.

---

## Consejos

### ✅ Haz esto

- **Revisa la preview** antes de guardar — verifica que se ven los datos correctos
- **Actualiza regularmente** — cada 2-3 semanas la meta cambia
- **Agrega por liga** — GL para empezar, luego UL, luego ML
- **Combina con tus favoritos** — usa Favs para tus ubicaciones habituales de competición

### ❌ No hagas esto

- No confíes 100% en el algoritmo — juega con los pokémon para ver si te funcionan
- No olvides el backup de tu .dat — guarda una copia antes de hacer cambios grandes
- No cambies los IVs sin entender por qué — hay razones matemáticas para cada spread

---

## Próximas características (roadmap)

Estamos trabajando en:
- **Top Defenders** — Pokémon para defender gimnasios
- **Mega Evolutions** — Evoluciones mega con bonus
- **Raid Counters** — Mejores atacantes para raids
- **Research Rewards** — Misiones raras (Mega Energy, Rare Candy, Stardust)

Cada una seguirá el mismo flujo: importa, revisa, exporta a .dat.


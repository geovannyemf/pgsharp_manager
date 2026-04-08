# PVP Generator — Requerimientos (User Stories)

## US-1: Importar Top 10 Great League

```
COMO usuario competitivo de Pokémon GO
QUIERO importar automáticamente el top 10 de Great League desde PVPoke
PARA no tener que agregar manualmente cada ranking al .dat

CRITERIOS DE ACEPTACIÓN:
[ ] Existe botón "Importar rankings de PVP" en la app
[ ] Al hacer click, se abre modal con selector de liga
[ ] Las opciones visibles son: Great League (GL), Ultra League (UL), Master League (ML)
[ ] Selecciono "Great League" → se fetcha desde PVPoke
[ ] Se muestra tabla con: Rank | Pokémon | ATK | DEF | HP | LV | CP | Score
[ ] Puedo ver los 10 top mons con su mejor IV spread para GL
[ ] El primer resultado es Galvantula con IVs ATK 0, DEF 15, HP 15
[ ] Botón "Guardar como Feeds" → convierte a Feed objects
[ ] Los nuevos feeds aparecen en la sección Feeds
[ ] Cada feed tiene nombre: "[PVP GL #1] Galvantula"
[ ] Las notificaciones están activadas por defecto para los feeds
[ ] Al exportar .dat, incluyen los nuevos feeds

CRITERIOS DE RECHAZO:
[ ] ❌ Si aparecen datos incorrectos de PVPoke
[ ] ❌ Si el .dat exportado no es aceptado por PGSharp
[ ] ❌ Si la interfaz está lenta (>2s en respuesta)

NOTAS TÉCNICAS:
- API: https://pvpoke.com/api/v1/rankings/all/overall/1500/
- Timeout: 5 segundos máximo
- Validar IVs: deben estar en rango [0-15]
- Validar level: debe estar en rango [0.5-51]
```

---

## US-2: Importar Ultra League y Master League

```
COMO usuario competitivo
QUIERO importar rankings de Ultra League y Master League
PARA cubrir todas las ligas principales (GL, UL, ML)

CRITERIOS DE ACEPTACIÓN:
[ ] El selector de liga permite elegir: GL, UL, ML
[ ] Para GL (Great League): CP limit es 1500
[ ] Para UL (Ultra League): CP limit es 2500
[ ] Para ML (Master League): CP limit es 0 (sin límite)
[ ] Los datos de cada liga son correctos y específicos
[ ] Un mismo pokémon puede estar en 3 rankings diferentes (GL, UL, ML)
[ ] Ejemplo: Gyarados puede estar:
    - GL: ATK X, DEF Y, HP Z, LV 15
    - UL: ATK X, DEF Y, HP Z, LV 40
    - ML: ATK X, DEF Y, HP Z, LV 51

CRITERIOS DE RECHAZO:
[ ] ❌ Si los datos de UL/ML son iguales a GL (son diferentes)
[ ] ❌ Si no se puede diferenciar qué liga se está viendo
```

---

## US-3: Almacenar rankings localmente

```
COMO usuario
QUIERO que los rankings se almacenen en el navegador
PARA no tener que refetchar desde PVPoke si cierro/abro la app

CRITERIOS DE ACEPTACIÓN:
[ ] Los rankings se guardan en localStorage['pgsharp_pvp']
[ ] Al abrir la app, se cargan automáticamente
[ ] Se muestra timestamp: "Actualizado hace 2 horas"
[ ] Botón "Actualizar desde PVPoke" permite refrescar manualmente
[ ] Si los datos tienen >1 hora, se marcan como "Stale"
[ ] Si hay error de conexión a PVPoke, se usan datos cacheados
[ ] Si hay datos cacheados, se avisa: "Usando datos offline de hace 30 min"
[ ] Se puede limpiar el caché con botón "Limpiar cache"

CRITERIOS DE RECHAZO:
[ ] ❌ Si se pierde el caché al cerrar la app
[ ] ❌ Si no se respeta el TTL de 1 hora
```

---

## US-4: Exportar rankings como feeds al .dat

```
COMO usuario
QUIERO exportar los rankings a mi .dat de PGSharp
PARA usarlos directamente en la app del móvil

CRITERIOS DE ACEPTACIÓN:
[ ] Al guardar rankings, se convierten automáticamente a Feed objects
[ ] Cada ranking → un Feed con el pokémon específico y sus IVs exactos
[ ] El nombre del feed es: "[PVP GL #1] Galvantula" (liga + rank + nombre)
[ ] Las notificaciones (notif) están activadas por defecto
[ ] El level está configurado como el de PVPoke (ej: 51 para Galvantula GL)
[ ] Los IVs están configurados exactamente:
    - minAtk = maxAtk = atk del ranking
    - minDef = maxDef = def del ranking
    - minSta = maxSta = hp del ranking
[ ] Los feeds se guardan en StateService
[ ] Al exportar .dat, incluyen los nuevos feeds en la sección hlfeeds
[ ] PGSharp acepta el .dat sin errores
[ ] El usuario ve las notificaciones en PGSharp cuando aparecen esos pokémon

CRITERIOS DE RECHAZO:
[ ] ❌ Si los IVs no coinciden exactamente
[ ] ❌ Si PGSharp rechaza el .dat
[ ] ❌ Si las notificaciones no funcionan en PGSharp
```

---

## US-5: Vista previa antes de guardar

```
COMO usuario
QUIERO ver una preview completa de los rankings antes de guardarlos
PARA confirmar que se traen correctamente desde PVPoke

CRITERIOS DE ACEPTACIÓN:
[ ] Después de fetchar, se muestra tabla con:
    - Rank | Pokémon | ATK | DEF | HP | LV | CP | Score
[ ] La tabla tiene scroll horizontal para verla completamente
[ ] Los datos coinciden exactamente con PVPoke
[ ] Puedo ver el rango completo (scroll vertical para >10)
[ ] Se muestra el nombre de la liga seleccionada en la preview
[ ] Se muestra cuántos rankings se van a guardar (ej: "Top 10")
[ ] Botones en la preview:
    - "Guardar como Feeds" (guardar en .dat)
    - "Descargar JSON" (backup)
    - "Cancelar" (limpiar)
[ ] Si cancelo, se limpian los datos de la preview
[ ] Se puede editar manualmente antes de guardar (futuro)

CRITERIOS DE RECHAZO:
[ ] ❌ Si hay datos cortados o no visibles
[ ] ❌ Si los datos de la preview no coinciden con PVPoke
```

---

## US-6: Seleccionar cantidad de rankings (Top N)

```
COMO usuario
QUIERO elegir cuántos rankings importar (Top 5, Top 10, Top 25, etc)
PARA no tener que importar todos si solo quiero los mejores

CRITERIOS DE ACEPTACIÓN:
[ ] Selector con opciones predefinidas: Top 5, Top 10, Top 25, Top 50
[ ] Opción custom: input de número (permite 1-100)
[ ] El valor seleccionado se refleja en el fetch
[ ] Se muestra en la preview: "Importando Top 25..."
[ ] Se respeta el número solicitado (validar)
[ ] Se recuerda la última selección (en caché)

CRITERIOS DE RECHAZO:
[ ] ❌ Si importa menos de lo solicitado
[ ] ❌ Si no se puede seleccionar cantidad custom
```

---

## US-7: Manejo de errores

```
COMO usuario
QUIERO que la app maneje errores de red elegantemente
PARA no perder mi trabajo ni ver interfaz rota

CRITERIOS DE ACEPTACIÓN:
[ ] Si PVPoke está down (HTTP 503):
    → Mostrar: "No se puede conectar a PVPoke"
    → Ofrecer usar datos cacheados si existen
    
[ ] Si hay CORS bloqueado:
    → Mostrar: "Error de red (proxy corporativo?)"
    → Sugerir: "Intente con VPN o desde otra red"
    
[ ] Si el fetch se demora >5s:
    → Mostrar: "Timeout..."
    → Permitir reintentar (máx 1 intento más)
    
[ ] Si respuesta vacía (HTTP 200, body []):
    → Validar y advertir: "No hay datos para esa liga"
    → Mostrar alternativas (otra liga, otra copa)
    
[ ] Error no bloquea la interfaz:
    → Puedo navegar a otra sección
    → Puedo intentar otra liga
    → Puedo cancelar y volver a intentar

CRITERIOS DE RECHAZO:
[ ] ❌ Si la app se queda "pegada" esperando respuesta
[ ] ❌ Si la consola del navegador muestra errores no capturados
[ ] ❌ Si el usuario ve "Unknown error" sin explicación
```

---

## US-8: Filtrado y búsqueda de rankings

```
COMO usuario
QUIERO filtrar/buscar en los rankings
PARA encontrar rápidamente un pokémon específico

CRITERIOS DE ACEPTACIÓN:
[ ] Input de búsqueda por nombre de pokémon
[ ] Búsqueda en tiempo real (sin botón de buscar)
[ ] Case-insensitive (buscar "galv" o "GALV")
[ ] Busca en: nombre completo y speciesId
[ ] Ejemplo: buscar "galv" → filtra "Galvantula"
[ ] Ejemplo: buscar "cro" → filtra "Crobat"
[ ] La tabla se actualiza al escribir
[ ] Se muestra: "Mostrando 1 de 10" después de filtrar
[ ] Botón X para limpiar búsqueda

CRITERIOS DE RECHAZO:
[ ] ❌ Si la búsqueda es case-sensitive
[ ] ❌ Si es lenta (lag perceptible)
```

---

## Backlog priorizado

| Prioridad | US | Puntos | Sprint | Descripción |
|-----------|-----|--------|--------|-------------|
| **P0** | US-1 | 13 | 1 | Importar Great League (MVP) |
| **P0** | US-2 | 5 | 1 | UL + ML (completar ligas) |
| **P0** | US-4 | 8 | 1 | Exportar a .dat (validación en PGSharp) |
| **P1** | US-3 | 5 | 2 | Persistencia local (mejorar UX) |
| **P1** | US-5 | 3 | 2 | Vista previa (reducir errores) |
| **P2** | US-6 | 3 | 2 | Top N selector (flexibilidad) |
| **P2** | US-7 | 5 | 2 | Manejo errores (robustez) |
| **P2** | US-8 | 2 | 3 | Filtrado (comodidad) |

**Total Puntos Sprint 1:** 26 (2 días desarrollo)  
**Total Puntos Sprint 2:** 16 (2 días)  
**Total Puntos Sprint 3:** 2 (0.5 días)

---

## Definition of Done

Para que una US sea considerada "hecha":

- [ ] Código escrito y compilado sin errores
- [ ] Integrado en `src/app/` siguiendo el patrón existente
- [ ] Funciona en localhost:4200
- [ ] Validado con datos reales de PVPoke
- [ ] Tests manuales completados
- [ ] Documentación actualizada
- [ ] Zero breaking changes en módulos existentes
- [ ] Commit con mensaje descriptivo


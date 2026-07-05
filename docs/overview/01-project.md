# PGSharp Manager — Overview

## Propósito

PGSharp Manager es la **fuente de verdad** de la configuración de PGSharp. El usuario edita favoritos, feeds, raids y misiones desde una interfaz visual; cuando está listo, genera el archivo `.dat` y lo sube a PGSharp. Nunca más configura todo desde cero si se resetea la licencia.

## Problema que resuelve

PGSharp almacena toda la configuración del usuario (ubicaciones favoritas, filtros de pokémon, raids, misiones) en un archivo binario `.dat`. Editar ese archivo manualmente dentro de la app es tedioso y no sobrevive resets de licencia. Este manager actúa como editor visual externo.

## Flujo de trabajo

```
1. UNA VEZ — Cargar el .dat actual
        ↓
   El manager extrae: favs / feeds / raids / quests

2. EDITAR desde la interfaz
   • Favoritos: puntos del mapa con timezone
   • Feeds Pokemon: filtros de aparición (IV, nivel, IDs, distancia…)
   • Raids: filtros de incursiones
   • Misiones: recompensas de PokeStop

3. GUARDAR → localStorage del navegador
   (sobrevive si cierras la pestaña o el navegador)

4. EXPORTAR .dat → subir a PGSharp cuando quieras
```

## Beneficio clave

La configuración **vive en el navegador**, no en PGSharp. El usuario puede recuperarla en cualquier momento aunque se resetee la licencia, cambié de dispositivo o empiece desde cero.

## Stack

- **Angular 17+** con Signals (standalone components, no NgModules)
- **TypeScript** estricto
- **localStorage** como capa de persistencia
- Sin backend, sin base de datos, sin instalación

# Busqueda Manual de Pokemon -- Design Doc

**Date:** 2026-11-26
**Status:** Draft
**Related:** [US-073], [US-075], [SPEC-2026-11-26-app-filter-chips.md],
             [SPEC-2026-11-26-app-pokemon-textarea.md]

---

## Context

pgsharp es una app de spoofing para Pokemon GO que configura feeds: instrucciones
que escanean el mapa buscando pokemon con IVs, nivel y distancia especificos.
Calcular esos parametros a mano requiere consultar pvpivs.com, identificar el
rank 1 de cada liga y convertirlo en rangos de nivel manualmente.
La busqueda manual automatiza ese proceso completo.

---

## Goal

El usuario escribe nombres de pokemon, configura filtros, y obtiene feeds PVP
listos para importar a pgsharp sin consultar fuentes externas ni calcular nada.

---

## Conceptos del dominio

### Liga
Define el CP maximo en combates PVP. Cada liga tiene sus propios IVs optimos.
- GL (Gran Liga): maximo 1500 CP
- UL (Ultra Liga): maximo 2500 CP
- ML (Master Liga): sin limite

Default: GL solamente.

### Distancia
Radio de busqueda desde la ubicacion del usuario en pgsharp.
Opciones: Unlim (sin limite), 5km, 10km, 50km, 100km.
El valor interno 0 se muestra como "Unlim" -- no significa "0 kilometros".
Default: Unlim. Siempre debe haber al menos una activa; se fuerza Unlim si
se desactivan todas.

### Nivel
Rango del nivel del pokemon al aparecer en el mapa, relativo al nivel optimo
calculado por liga:
- Base: nivel 1 hasta nivel_optimo (rango completo)
- Medio: nivel_optimo/2 hasta nivel_optimo
- Max: exactamente nivel_optimo

Ejemplo Blastoise UL (nivel optimo 44.5):
- Base  = nivel 1 a 44.5
- Medio = nivel 22 a 44.5
- Max   = nivel 44.5 unicamente

Default: Base. Siempre debe haber al menos uno activo; se fuerza Base si
se desactivan todos.

---

## Flujo en 2 fases

### Fase 1 -- Configurar y Previsualizar

1. Usuario escribe nombres de pokemon en el textarea
   (autocomplete desde 2 chars; flechas para navegar; Enter/Tab para seleccionar;
   separadores: coma, punto y coma, salto de linea)
2. Usuario configura filtros con chips:
   - Liga: GL / UL / ML (multi, default: GL)
   - Distancia: Unlim / 5km / 10km / 50km / 100km (multi, default: Unlim)
   - Nivel: Base / Medio / Max (multi, default: Base)
3. Usuario configura opciones adicionales:
   - **Incluir cadena evolutiva** (check, default: OFF)
     Agrega pre y post evoluciones al mismo feed.
     Los baby se excluyen automaticamente salvo que toda la cadena sean babies.
     Ejemplo: Blastoise ON → incluye Wartortle + Squirtle
   - **Agrupar IVs** (toggle, default: ON, persiste en localStorage)
     Si varios pokemon de la lista comparten IVs rank 1 identicos,
     los consolida en un feed con multiples candidatos en vez de feeds separados.
4. Usuario pulsa **Previsualizar**:
   - Verifica que cada nombre corresponda a un pokemon valido
   - Calcula IVs rank 1 para cada combinacion pokemon + liga
   - Muestra preview con items diferenciados visualmente:
     - Item valido: check verde + nombre + liga + IVs calculados
     - Item invalido: icono advertencia + nombre no reconocido
   - Habilita el boton "Confirmar importacion"

### Fase 2 -- Confirmar importacion

5. Usuario pulsa **Confirmar importacion**:
   - Genera un feed por cada combinacion (pokemon + liga + nivel + distancia)
   - Aplica agrupacion de IVs si esta activa
   - Carga la tabla de resultados ordenada por rank descendente
   - El formulario NO se limpia automaticamente
6. Para iniciar una busqueda distinta: accion explicita **"Nueva busqueda"**
   limpia el formulario con confirmacion del usuario.

### Invalidacion de preview

Si el usuario modifica cualquier filtro (liga, distancia, nivel, opciones)
despues de Previsualizar, el preview se marca como desactualizado y el boton
"Confirmar importacion" se deshabilita hasta nuevo Previsualizar.

> Estado actual en codigo: esta invalidacion NO existe aun. Es comportamiento
> esperado pendiente de implementar.

---

## Autocomplete del textarea

| Accion | Comportamiento |
|--------|---------------|
| Escribir >= 2 chars en ultimo token | Muestra dropdown con coincidencias |
| ArrowUp / ArrowDown | Navega items del dropdown |
| Enter / Tab con item destacado | Inserta nombre + separador automatico |
| Click en item | Mismo efecto que Enter |
| Escape | Cierra dropdown |
| Blur | Cierra dropdown con delay 150ms |
| Separadores soportados | coma, punto y coma, salto de linea |

Componente: `app-pokemon-textarea` (`src/app/shared/pokemon-textarea/`).

---

## Cadena evolutiva -- logica interna

- Recorre la cadena completa via `family.parent` (hacia arriba) + `family.evolutions` BFS (hacia abajo)
- Filtra automaticamente los baby (`tags: ['baby']`)
- Excepcion: si TODA la cadena son babies, los incluye igual (ej. Pichu solo)
- El usuario no controla el filtro de babies -- es automatico e interno
- Implementado en: `PvpLevelService.getEvolutionChainDexes()` L217-257

---

## Default states

| Control | Default | Proteccion de vaciado |
|---------|---------|----------------------|
| Ligas | GL | -- (al menos 1 requerida para Previsualizar) |
| Distancia | Unlim (valor interno: 0) | Fuerza Unlim si se desactivan todas |
| Nivel | Base | Fuerza Base si se desactivan todos |
| Incluir cadena | OFF | -- |
| Agrupar IVs | ON (localStorage) | -- |
| sortBy | rank desc | -- |

---

## Trigger Conditions -- boton Previsualizar

Se habilita cuando:
- Al menos un nombre en el textarea
- Al menos una liga seleccionada
- Al menos una distancia seleccionada
- Al menos un nivel seleccionado

---

## Error Cases

| Escenario | Comportamiento |
|-----------|---------------|
| Nombre no reconocido | Marcado con advertencia en preview; no bloquea los validos |
| Pokemon sin rank calculable para la liga | Omitido con aviso en preview |
| Sin ligas / dist / nivel | Boton Previsualizar deshabilitado |
| Textarea vacio | Boton Previsualizar deshabilitado |
| Filtros modificados post-preview | Preview marcado desactualizado; Confirmar deshabilitado |

---

## Componentes compartidos

| Componente | Rol |
|------------|-----|
| `app-pokemon-textarea` | Textarea + autocomplete + keyboard nav |
| `app-filter-chips variant="liga"` | Chips GL/UL/ML |
| `app-filter-chips variant="dist"` | Chips distancia |
| `app-filter-chips variant="nivel"` | Chips nivel |

---

## Alternatives Discarded

| Alternativa | Por que no |
|-------------|-----------|
| Un solo boton sin preview | Sin validacion previa, feeds con nombres invalidos pasan silenciosamente |
| Reset automatico al confirmar | El usuario quiere ajustar y reimportar sin reconfigurar todo |
| Tres ligas activas por default | Genera resultados triplicados sin jerarquia para un usuario nuevo |
| `sortBy: none` por default | La herramienta calcula ranks pero no los mostraba ordenados |
| Campo de texto simple sin autocomplete | Usuario no siempre conoce el nombre exacto del pokemon |
| Cadena evolutiva siempre incluida | A veces solo interesa una forma especifica |
| Babies siempre incluidos | Generan feeds inutiles para PVP competitivo |
| IVs siempre agrupados | A veces el usuario prefiere feeds separados para control granular |

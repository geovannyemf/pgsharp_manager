# BUG-001: "Obtener Rankings" no funciona - PVPoke API 404

**Status**: INVESTIGATING  
**Severity**: Critical (Fase 2 blocker)  
**Date**: 2026-04-09

---

## Problema

Cuando el usuario hace click en "⚡ Obtener rankings", no sucede nada visible. El progress bar no aparece y la tabla no se actualiza.

---

## Investigación

### URL Probada
```
https://pvpoke.com/data/rankings/great/overall/
```

### Resultado
```
404 Not Found
```

### Causa Raíz
- La URL del endpoint de PVPoke es **incorrecta**
- PVPoke parece no tener un endpoint JSON público documentado
- El sitio renderiza datos con JavaScript, no expone JSON API

---

## Solución Planificada

### Opción A: Datos Mock (MVP Rápido)
- Usar datos hardcodeados por ahora
- Simular fetch con delay
- Permite que UI funcione completamente
- Implementar API real después

### Opción B: Buscar API Correcta
- Investigar endpoint JSON real de PVPoke
- O usar alternate source (PvPoke.com, GoStadium, etc.)

**ELEGIDA**: Opción A - Mock data para MVP funcional

---

## Plan de Arreglo

1. ✅ Documentar en bugfixes/
2. 🔄 Crear mock data service
3. 🔄 Actualizar PvpApiService
4. 🔄 Probar en navegador
5. 🔄 Validar flujo completo

---

## Notas
- El error no aparecía en consola porque HttpClient es silencioso
- Necesitamos agregar error handling y logging
- Mock data permite validar UI/UX antes de API real

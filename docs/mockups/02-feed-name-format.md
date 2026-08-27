# MOCKUP-02 -- Feed Name Format Selector

**Feature:** US-038
**Archivo HTML:** `docs/mockups/pvpgenerator/us038-feed-name-format.html`
**Artifact:** https://claude.ai/code/artifact/d90a931b-bba6-488f-b410-b5b4aa95e6db
**Estado:** Aprobado

---

## Descripcion

Selector de formato de nombre para feeds en PVP Generator. El usuario elige uno de 4 formatos predefinidos antes de agregar feeds. Cada feed recibe un ID secuencial unico `#NN` (dos digitos, cero a la izquierda) fijo al final del nombre.

---

## Formatos disponibles

| Formato  | Ejemplo generado         |
|----------|--------------------------|
| Corto    | `Corv GL #01`            |
| Con rank | `Corv GL 20 #01`         |
| Con km   | `Corv GL 10km #01`       |
| Completo | `Corv GL 20 - UNLIM - MAX #01` |

- **Default:** Completo (comportamiento actual sin ID)
- El `#NN` es global, no se repite entre feeds
- Si supera 99: `#100` sin cero a la izquierda

---

## Componentes reutilizados

- `.chip` / `.chip.accent` / `.chip.accent2` -- ya existentes
- `.btn` / `.btn-accent` -- ya existentes
- `.league-badge`, `.feed-list`, `.league-section` -- ya existentes
- `.group-chip` -- ya existente

## Elementos nuevos

- `.format-panel` -- contenedor del selector
- `.format-header` -- header con label + preview en vivo
- `.format-opt` -- fila de opcion radio
- `.radio-dot` -- indicador radio custom
- `.opt-id` -- ID en `--accent2` (azul), separado visualmente del nombre

---

## Decisiones de diseno

- ID en `--accent2` (azul) para distinguirlo del nombre del feed
- Preview en vivo en el header al cambiar opcion
- Radio buttons, no dropdown -- las 4 opciones son pocas y deben compararse visualmente

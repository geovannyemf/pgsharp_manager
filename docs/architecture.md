# Arquitectura

## Estructura de archivos

```
src/app/
├── app.component.ts          # Shell: topbar, sidebar, carga/exporta .dat
├── app.routes.ts             # Rutas SPA
├── app.config.ts             # Configuración Angular (providers)
│
├── models/
│   └── state.model.ts        # Interfaces: Fav, Feed, Raid, Quest, AppState
│
├── services/
│   ├── state.service.ts      # Estado global + parseo/exportación .dat + localStorage
│   └── notif.service.ts      # Toast notifications
│
├── pages/
│   ├── favs.component.ts     # CRUD favoritos
│   ├── feeds.component.ts    # CRUD feeds de pokémon
│   ├── raids.component.ts    # CRUD raids
│   ├── quests.component.ts   # CRUD misiones
│   ├── import.component.ts   # Importar JSON externo
│   └── raw.component.ts      # Ver JSON raw del estado
│
├── shared/
│   ├── pokemon-picker.component.ts  # Selector de pokémon con autocompletado
│   ├── modal.component.ts           # Modal reutilizable
│   └── notif.component.ts           # Toast UI
│
└── data/
    └── pokemon.data.ts       # Nombres de los 1000+ pokémon + función searchPokemon()
```

---

## Flujo de datos

```
Usuario carga .dat
      ↓
AppComponent.loadDat()
      ↓
StateService.parseDat(Uint8Array)
  ├── Decodifica bytes a texto UTF-8
  ├── Localiza claves: hlfeedsquest, hlfeedsraid, hlfavor, hlfeeds
  ├── Extrae JSON de cada sección
  └── _state.update({ rawDat, favs, feeds, raids, quests })
            ↓
       saveLocal() → localStorage['pgsharp_mgr']
            ↓
    Signals reactivos notifican a los componentes
```

```
Usuario edita un feed
      ↓
FeedsComponent → StateService.updateFeed()
      ↓
_state.update() → saveLocal()
      ↓
Signals actualizan la tabla automáticamente
```

```
Usuario exporta .dat
      ↓
AppComponent.exportDat()
      ↓
StateService.exportDat()
  ├── Lee rawDat (Uint8Array original)
  ├── Por cada sección: localiza JSON en el buffer, reemplaza con el estado actual
  └── Retorna nuevo Uint8Array
      ↓
Blob → descarga del navegador
```

---

## Estado global (StateService)

Usa **Angular Signals** — no hay RxJS, no hay NgRx.

```typescript
private _state = signal<AppState>({...})

// Computed signals (lectura)
readonly favs = computed(() => this._state().favs)
readonly feeds = computed(() => this._state().feeds)
// ...

// Mutaciones siempre terminan en saveLocal()
updateFeed(idx, feed) { this._state.update(...); this.saveLocal(); }
```

### Persistencia

- **localStorage key**: `pgsharp_mgr`
- **Persiste**: favs, feeds, raids, quests
- **No persiste**: rawDat (el archivo binario original — debe recargarse cada sesión)

---

## Componentes clave

### PokemonPickerComponent
Selector reutilizable con búsqueda por nombre. Expone `selected = signal<number[]>([])`. El padre (FeedsComponent) lee `pokemonPicker.selected()` al guardar.

### ModalComponent
Wrapper genérico. Recibe `[open]` y emite `(closed)`.

### StateService.parseDat / exportDat
Toda la lógica binaria vive aquí. Los componentes no manipulan bytes directamente.

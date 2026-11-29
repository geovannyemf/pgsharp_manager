import { Component, ElementRef, ViewChild, input, output, signal, computed } from '@angular/core';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';

@Component({
  selector: 'app-pokemon-textarea',
  standalone: true,
  template: `
<div class="textarea-wrap">
  <textarea
    class="import-textarea"
    [class.focused]="isFocused()"
    [placeholder]="placeholder()"
    [value]="value()"
    #textareaRef
    (input)="onInput($event)"
    (focus)="onFocus()"
    (blur)="onBlur()"
    (keydown)="onKeydown($event)"
  ></textarea>
  @if (dropdownOpen() && dropdownSuggestions().length > 0) {
    <div class="ac-dropdown">
      @for (s of dropdownSuggestions(); track s.dex; let i = $index) {
        <div class="ac-row" [class.active]="dropdownIndex() === i" (mousedown)="selectSuggestion(s.dex)">
          <span class="ac-name">{{ s.name }}</span>
          <span class="ac-dex">#{{ s.dex.toString().padStart(3, '0') }}</span>
        </div>
      }
    </div>
  }
</div>
<p class="import-hint">Separar por coma, salto de linea o punto y coma</p>
  `,
  styles: [`
    .textarea-wrap { position: relative; }
    .import-label { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--accent); font-family: var(--mono); opacity: 0.7; margin-bottom: 4px; }
    .import-textarea { width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 10px 12px; color: var(--text); font-size: 13px; font-family: var(--mono); line-height: 1.6; resize: vertical; min-height: 72px; outline: none; transition: border-color 0.15s; }
    .import-textarea.focused { border-color: var(--accent); }
    .ac-dropdown { position: absolute; top: 100%; left: 0; right: 0; z-index: 200; background: var(--surface2); border: 1px solid var(--border); border-radius: 0 0 8px 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,.2); }
    .ac-row { display: flex; align-items: center; gap: 10px; padding: 7px 12px; cursor: pointer; font-size: 12px; transition: background 0.1s; border-bottom: 1px solid var(--border); }
    .ac-row:last-child { border-bottom: none; }
    .ac-row:hover, .ac-row.active { background: var(--surface2); color: var(--accent); }
    .ac-name { flex: 1; color: var(--text); font-size: 12px; }
    .ac-dex { font-size: 10px; color: var(--muted); font-family: var(--mono); }
    .import-hint { font-size: 11px; color: var(--muted); margin-top: 5px; }
  `]
})
export class PokemonTextareaComponent {
  placeholder = input<string>('');
  value = input<string>('');

  valueChange = output<string>();
  suggestionSelected = output<number>();

  dropdownSuggestions = signal<{ dex: number; name: string }[]>([]);
  dropdownOpen = signal(false);
  dropdownIndex = signal(-1);
  isFocused = signal(false);

  @ViewChild('textareaRef') textareaRef?: ElementRef<HTMLTextAreaElement>;

  private readonly activeToken = computed(() => {
    const parts = this.value().split(/[,;\n]/);
    return parts[parts.length - 1].trim();
  });

  onInput(event: Event) {
    const val = (event.target as HTMLTextAreaElement).value;
    this.valueChange.emit(val);
    this.dropdownOpen.set(true);
    this.dropdownIndex.set(-1);
    const parts = val.split(/[,;\n]/);
    const token = parts[parts.length - 1].trim();
    if (token.length >= 2) {
      const dexes = searchPokemon(token).slice(0, 8);
      this.dropdownSuggestions.set(dexes.map(d => ({ dex: d, name: POKEMON_NAMES[d - 1] ?? `#${d}` })));
    } else {
      this.dropdownSuggestions.set([]);
      this.dropdownOpen.set(false);
    }
  }

  onFocus() {
    this.isFocused.set(true);
    const token = this.activeToken();
    if (token.length >= 2) {
      const dexes = searchPokemon(token).slice(0, 8);
      this.dropdownSuggestions.set(dexes.map(d => ({ dex: d, name: POKEMON_NAMES[d - 1] ?? `#${d}` })));
      this.dropdownOpen.set(true);
    }
  }

  onBlur() {
    this.isFocused.set(false);
    setTimeout(() => {
      this.dropdownOpen.set(false);
      this.dropdownIndex.set(-1);
    }, 150);
  }

  onKeydown(event: KeyboardEvent) {
    const suggestions = this.dropdownSuggestions();
    if (!this.dropdownOpen() || suggestions.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.dropdownIndex.set(Math.min(this.dropdownIndex() + 1, suggestions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.dropdownIndex.set(Math.max(this.dropdownIndex() - 1, -1));
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      const idx = this.dropdownIndex();
      if (idx >= 0 && suggestions[idx] !== undefined) {
        event.preventDefault();
        this.selectSuggestion(suggestions[idx].dex);
      }
    } else if (event.key === 'Escape') {
      this.dropdownOpen.set(false);
    }
  }

  selectSuggestion(dex: number) {
    this.dropdownOpen.set(false);
    this.dropdownIndex.set(-1);
    this.dropdownSuggestions.set([]);
    this.suggestionSelected.emit(dex);
    setTimeout(() => {
      const el = this.textareaRef?.nativeElement;
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }, 0);
  }
}

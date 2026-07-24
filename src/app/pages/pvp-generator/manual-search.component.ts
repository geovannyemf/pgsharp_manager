import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';
import { PvpManualSearchService, ManualFeed } from '../../services/pvp-generator/pvp-manual-search.service';
import { StateService } from '../../services/state.service';
import { NotifService } from '../../services/notif.service';
import { formatFeedName } from '../../services/pvp-generator/pvp-exporter.service';

interface ParsedItem {
  raw: string;
  status: 'ok' | 'suggest' | 'notfound';
  dex: number | null;
  suggestions: number[];
  selectedDex: number | null;
}

interface BatchItemState {
  name: string;
  dex: number;
  gl: 'pending' | 'loading' | 'done' | 'error';
  ul: 'pending' | 'loading' | 'done' | 'error';
  ml: 'pending' | 'loading' | 'done' | 'error';
}

type GroupCriterion = 'liga' | 'dist' | 'pkmn';

interface GroupBlock {
  key: string;
  label: string;
  rows: { feed: ManualFeed; dist: number; label: string }[];
}

@Component({
  selector: 'app-manual-search',
  standalone: true,
  imports: [FormsModule],
  styles: [`
    .manual-search { display: flex; flex-direction: column; gap: 16px; }
    .search-section { position: relative; }
    .manual-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0; right: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      max-height: 220px;
      overflow-y: auto;
      z-index: 100;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    }
    .manual-dropdown-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      cursor: pointer;
      border-bottom: 1px solid var(--border);
      font-size: 13px;
    }
    .manual-dropdown-item:last-child { border-bottom: none; }
    .manual-dropdown-item:hover { background: var(--surface2); color: var(--accent); }
    .manual-dropdown-empty { padding: 12px 14px; font-size: 13px; color: var(--muted); }
    .dex-num { font-family: var(--mono); font-size: 11px; color: var(--muted); min-width: 36px; }
    .manual-loading { font-size: 13px; color: var(--muted); padding: 8px 0; }
    .manual-empty {
      text-align: center;
      padding: 32px 16px;
      color: var(--muted);
      font-size: 13px;
      border: 1px dashed var(--border);
      border-radius: 8px;
    }
    .manual-pending-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .manual-pending-label {
      font-size: 11px;
      font-family: var(--mono);
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--muted);
    }
    .manual-pending-count {
      background: var(--accent-soft, rgba(108,99,255,0.12));
      color: var(--accent);
      border: 1px solid var(--accent);
      border-radius: 20px;
      padding: 2px 10px;
      font-size: 11px;
      font-weight: 600;
    }
    .manual-group-label {
      font-size: 11px;
      color: var(--muted);
      font-family: var(--mono);
      padding: 6px 2px 4px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 6px;
      margin-top: 8px;
    }
    .manual-group-label:first-of-type { margin-top: 0; }
    .manual-feed-row {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 6px;
    }
    .manual-badge {
      font-family: var(--mono);
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 3px 8px;
      border-radius: 5px;
      flex-shrink: 0;
    }
    .badge-gl { background: rgba(62,207,142,0.12); color: #3ecf8e; border: 1px solid #3ecf8e; }
    .badge-ul { background: var(--accent-soft, rgba(108,99,255,0.12)); color: var(--accent); border: 1px solid var(--accent); }
    .manual-feed-name { flex: 1; font-size: 13px; }
    .manual-evo-chain { font-family: var(--mono); font-size: 11px; color: var(--muted); flex-shrink: 0; }
    .manual-remove-btn {
      background: none;
      border: none;
      color: var(--muted);
      cursor: pointer;
      font-size: 13px;
      padding: 2px 4px;
      border-radius: 4px;
      flex-shrink: 0;
      transition: color 0.1s;
    }
    .manual-remove-btn:hover { color: #ef4444; }
    .manual-actions {
      display: flex;
      gap: 10px;
      align-items: center;
      padding-top: 4px;
      border-top: 1px solid var(--border);
    }
    .manual-feeds-count { margin-left: auto; font-size: 12px; color: var(--muted); }
    .league-chips { display: flex; gap: 8px; margin-bottom: 4px; }
    .league-chip {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 5px 12px;
      border-radius: 20px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: opacity 0.15s, background 0.15s;
      user-select: none;
    }
    .league-chip.inactive { opacity: 0.35; background: var(--surface2); color: var(--muted); border-color: var(--border); }
    .chip-gl { background: rgba(62,207,142,0.12); color: #3ecf8e; border-color: #3ecf8e; }
    .chip-ul { background: var(--accent-soft, rgba(108,99,255,0.12)); color: var(--accent); border-color: var(--accent); }
    .chip-ml { background: rgba(150,150,150,0.12); color: #aaa; border-color: #aaa; }
    .chip-dist-active { background: rgba(251,191,36,0.12); color: #fbbf24; border-color: #fbbf24; }
    .dist-preview { display: flex; gap: 4px; flex-shrink: 0; }
    .dist-badge {
      font-family: var(--mono);
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 6px;
      border-radius: 4px;
      background: rgba(251,191,36,0.12);
      color: #fbbf24;
      border: 1px solid #fbbf24;
    }
    /* --- Import panel --- */
    .import-row { display: flex; gap: 8px; align-items: center; }
    .import-row .search-wrap { flex: 1; position: relative; }
    .btn-import-toggle {
      display: flex; align-items: center; gap: 6px;
      background: var(--accent-soft, rgba(108,99,255,0.08));
      color: var(--accent); border: 1px solid var(--accent);
      border-radius: 8px; padding: 9px 14px;
      font-size: 11px; font-weight: 700; letter-spacing: 0.8px;
      text-transform: uppercase; cursor: pointer; white-space: nowrap;
      font-family: var(--mono); transition: background 0.15s;
    }
    .btn-import-toggle:hover { background: rgba(108,99,255,0.16); }
    .import-panel {
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: 8px; padding: 14px; display: flex;
      flex-direction: column; gap: 10px; position: relative; overflow: hidden;
    }
    .import-panel::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
      background: linear-gradient(90deg, var(--accent), #8b5cf6, #3ecf8e);
      opacity: 0.6;
    }
    .import-label {
      font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
      color: var(--accent); font-family: var(--mono); opacity: 0.7;
    }
    .import-textarea {
      width: 100%; background: var(--surface);
      border: 1px solid var(--border); border-radius: 6px;
      padding: 10px 12px; color: var(--text);
      font-size: 13px; font-family: var(--mono); line-height: 1.6;
      resize: vertical; min-height: 72px; outline: none;
      transition: border-color 0.15s;
    }
    .import-textarea:focus { border-color: var(--accent); }
    .import-hint { font-size: 11px; color: var(--muted); }
    .btn-analyze {
      align-self: flex-start; background: var(--accent); color: #000;
      border: none; border-radius: 6px; padding: 8px 18px;
      font-size: 11px; font-weight: 800; letter-spacing: 1px;
      text-transform: uppercase; cursor: pointer; font-family: var(--mono);
    }
    .btn-analyze:hover { opacity: 0.88; }
    /* Preview */
    .preview-label {
      font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
      color: var(--muted); font-family: var(--mono);
    }
    .preview-list { display: flex; flex-direction: column; gap: 5px; }
    .preview-item {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 12px; border-radius: 6px;
      border: 1px solid var(--border); font-size: 13px;
    }
    .preview-item.ok    { border-color: rgba(62,207,142,0.35); background: rgba(62,207,142,0.06); }
    .preview-item.warn  { border-color: rgba(251,191,36,0.35); background: rgba(251,191,36,0.06); }
    .preview-item.err   { border-color: rgba(239,68,68,0.3);   background: rgba(239,68,68,0.06); }
    .preview-icon { font-size: 13px; width: 16px; text-align: center; flex-shrink: 0; }
    .preview-name { flex: 1; font-weight: 600; }
    .preview-dex  { font-family: var(--mono); font-size: 11px; color: var(--muted); }
    .preview-err-label { font-size: 11px; color: #ef4444; }
    .suggest-wrap { display: flex; align-items: center; gap: 8px; }
    .suggest-label { font-size: 11px; color: #fbbf24; font-style: italic; }
    .suggest-select {
      background: var(--surface); border: 1px solid #fbbf24;
      border-radius: 4px; color: #fbbf24; font-size: 11px;
      font-weight: 700; padding: 2px 8px; cursor: pointer; outline: none;
      font-family: var(--mono);
    }
    .preview-actions {
      display: flex; gap: 8px; align-items: center;
      padding-top: 10px; border-top: 1px solid var(--border);
    }
    .preview-summary { margin-left: auto; font-size: 11px; color: var(--muted); font-family: var(--mono); }
    /* Progress */
    .progress-panel { display: flex; flex-direction: column; gap: 10px; }
    .progress-header { display: flex; align-items: center; justify-content: space-between; }
    .progress-title { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--accent); font-family: var(--mono); }
    .progress-counter { font-size: 12px; font-family: var(--mono); color: var(--accent); font-weight: 700; }
    .progress-bar-track {
      width: 100%; height: 5px; background: var(--surface2);
      border-radius: 99px; overflow: hidden;
    }
    .progress-bar-fill {
      height: 100%; border-radius: 99px;
      background: linear-gradient(90deg, var(--accent), #8b5cf6);
      transition: width 0.3s ease;
    }
    .progress-bar-indeterminate {
      width: 40% !important;
      animation: slide-indeterminate 1.2s ease-in-out infinite;
    }
    @keyframes slide-indeterminate {
      0%   { transform: translateX(-100%); }
      100% { transform: translateX(300%); }
    }
    .progress-list { display: flex; flex-direction: column; gap: 4px; }
    .progress-item {
      display: flex; align-items: center; gap: 10px;
      padding: 7px 10px; border-radius: 6px;
      border: 1px solid var(--border); font-size: 12px;
    }
    .progress-item.p-done    { border-color: rgba(62,207,142,0.25); background: rgba(62,207,142,0.05); }
    .progress-item.p-active  { border-color: rgba(108,99,255,0.35); background: rgba(108,99,255,0.06); }
    .progress-item.p-pending { opacity: 0.4; }
    .prog-name { flex: 1; font-weight: 600; }
    .prog-leagues { display: flex; gap: 5px; }
    .league-dot {
      font-size: 10px; font-weight: 700; font-family: var(--mono);
      padding: 2px 6px; border-radius: 4px; letter-spacing: 0.5px;
    }
    .dot-gl-done { background: rgba(62,207,142,0.12);   color: #3ecf8e; border: 1px solid #3ecf8e; }
    .dot-ul-done { background: rgba(108,99,255,0.12);   color: var(--accent); border: 1px solid var(--accent); }
    .dot-ml-done { background: rgba(150,150,150,0.12);  color: #aaa; border: 1px solid #aaa; }
    .dot-err     { background: rgba(239,68,68,0.12);    color: #ef4444; border: 1px solid #ef4444; }
    .dot-spin    { background: rgba(251,191,36,0.12);   color: #fbbf24; border: 1px solid #fbbf24; animation: blink 0.8s ease-in-out infinite; }
    .dot-wait    { background: var(--surface); color: var(--border); border: 1px solid var(--border); opacity: 0.5; }
    @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
    /* --- Grouping selector --- */
    .group-selector { display: flex; align-items: center; gap: 10px; padding: 2px 0; }
    .group-label { font-size: 11px; color: var(--muted); font-family: var(--mono); white-space: nowrap; }
    .group-chips { display: flex; gap: 6px; }
    .group-chip {
      font-family: var(--mono); font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 1px;
      padding: 4px 12px; border-radius: 20px; cursor: pointer;
      border: 1px solid var(--border); background: var(--surface2);
      color: var(--muted); transition: background 0.15s, color 0.15s;
      user-select: none;
    }
    .group-chip.active { background: var(--accent-soft, rgba(108,99,255,0.12)); color: var(--accent); border-color: var(--accent); }
    .group-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 6px 2px 4px; border-bottom: 1px solid var(--border);
      margin-bottom: 6px; margin-top: 10px; cursor: pointer; user-select: none;
    }
    .group-header:first-of-type { margin-top: 0; }
    .group-header-label {
      font-size: 11px; color: var(--muted); font-family: var(--mono);
      text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700;
    }
    .group-header-meta { display: flex; align-items: center; gap: 8px; }
    .group-count { font-size: 11px; color: var(--muted); font-family: var(--mono); }
    .group-chevron { font-size: 10px; color: var(--muted); transition: transform 0.15s; display: inline-block; }
    .group-chevron.collapsed { transform: rotate(-90deg); }
  `],
  template: `
    <div class="manual-search">

      <!-- League chips -->
      <div class="league-chips">
        @for (lg of leagueOptions; track lg) {
          <span
            class="league-chip"
            [class.chip-gl]="lg === 'GL' && activeLeagues().has('GL')"
            [class.chip-ul]="lg === 'UL' && activeLeagues().has('UL')"
            [class.chip-ml]="lg === 'ML' && activeLeagues().has('ML')"
            [class.inactive]="!activeLeagues().has(lg)"
            (click)="toggleLeague(lg)"
          >{{ lg }}</span>
        }
      </div>

      <!-- Distance chips -->
      <div class="league-chips">
        @for (km of distanceOptions; track km) {
          <span
            class="league-chip"
            [class.chip-dist-active]="hasDistance(km)"
            [class.inactive]="!hasDistance(km)"
            (click)="toggleDistance(km)"
          >{{ km === 0 ? 'Unlim' : km + 'km' }}</span>
        }
      </div>

      <!-- Search field + import toggle -->
      <div class="search-section">
        <div class="import-row">
          <div class="search-wrap">
            <span class="search-icon">&#128270;</span>
            <input
              type="text"
              [ngModel]="query()"
              (ngModelChange)="onQueryChange($event)"
              placeholder="Buscar Pokemon... ej: Tyranitar, Altaria"
              (focus)="dropdownOpen.set(true)"
              (blur)="onBlur()"
              [disabled]="isLoading() || isBatchLoading()"
            >
          </div>
          <button
            class="btn-import-toggle"
            (click)="importPanelOpen.set(!importPanelOpen())"
            [disabled]="isBatchLoading()"
          >
            &#43; Importar lista {{ importPanelOpen() ? '&#9652;' : '&#9662;' }}
          </button>
        </div>

        <!-- Dropdown busqueda individual -->
        @if (dropdownOpen() && searchResults().length > 0) {
          <div class="manual-dropdown">
            @for (dex of searchResults(); track dex) {
              <div class="manual-dropdown-item" (mousedown)="selectPokemon(dex)">
                <span class="dex-num">#{{ dex }}</span>
                <span>{{ getName(dex) }}</span>
              </div>
            }
          </div>
        }
        @if (dropdownOpen() && query().length > 0 && searchResults().length === 0) {
          <div class="manual-dropdown">
            <div class="manual-dropdown-empty">No se encontraron Pokemon con "{{ query() }}"</div>
          </div>
        }
      </div>

      <!-- Import panel colapsable -->
      @if (importPanelOpen()) {
        <div class="import-panel">
          <div class="import-label">Lista de Pokemon</div>
          <textarea
            class="import-textarea"
            [ngModel]="importText()"
            (ngModelChange)="importText.set($event)"
            placeholder="Venusaur, Charizard, Blastoise&#10;Meganium, Typhlosion, Feraligatr"
          ></textarea>
          <div class="import-hint">Separar por coma, salto de linea o punto y coma</div>
          <button class="btn-analyze" (click)="parseImportText()" [disabled]="!importText().trim() || isAnalyzing()">
            {{ isAnalyzing() ? 'Analizando...' : 'Analizar lista' }}
          </button>
        </div>
      }

      <!-- Loading analisis -->
      @if (isAnalyzing()) {
        <div class="import-panel">
          <div class="progress-panel">
            <div class="progress-header">
              <span class="progress-title">Analizando lista</span>
              <span class="progress-counter">&#8635;</span>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill progress-bar-indeterminate"></div>
            </div>
          </div>
        </div>
      }

      <!-- Preview de resultados del analisis -->
      @if (parsedItems().length > 0 && !isBatchLoading()) {
        <div class="import-panel">
          <div class="preview-label">Resultado del analisis</div>
          <div class="preview-list">
            @for (item of parsedItems(); track item.raw; let i = $index) {
              @if (item.status === 'ok') {
                <div class="preview-item ok">
                  <span class="preview-icon" style="color:#3ecf8e">&#10003;</span>
                  <span class="preview-name">{{ item.raw }}</span>
                  <span class="preview-dex">#{{ item.dex }}</span>
                </div>
              } @else if (item.status === 'suggest') {
                <div class="preview-item warn">
                  <span class="preview-icon" style="color:#fbbf24">?</span>
                  <span class="preview-name" style="color:#fbbf24">{{ item.raw }}</span>
                  <div class="suggest-wrap">
                    <span class="suggest-label">quisiste decir?</span>
                    <select
                      class="suggest-select"
                      [ngModel]="item.selectedDex"
                      (ngModelChange)="updateSuggestion(i, $event)"
                    >
                      @for (dex of item.suggestions; track dex) {
                        <option [value]="dex">{{ getName(dex) }} #{{ dex }}</option>
                      }
                    </select>
                  </div>
                </div>
              } @else {
                <div class="preview-item err">
                  <span class="preview-icon" style="color:#ef4444">&#10005;</span>
                  <span class="preview-name" style="color:#ef4444">{{ item.raw }}</span>
                  <span class="preview-err-label">no encontrado</span>
                </div>
              }
            }
          </div>
          <div class="preview-actions">
            <button class="btn btn-accent" (click)="runBatchImport()" [disabled]="confirmedCount() === 0">
              Importar {{ confirmedCount() }} Pokemon
            </button>
            <button class="btn" (click)="parsedItems.set([]); importText.set('')">Cancelar</button>
            <span class="preview-summary">
              {{ confirmedCount() }} OK
              &nbsp;&middot;&nbsp;
              {{ parsedItems().length - confirmedCount() }} error(es)
            </span>
          </div>
        </div>
      }

      <!-- Batch progress -->
      @if (isBatchLoading() && batchProgress().length > 0) {
        <div class="import-panel">
          <div class="progress-panel">
            <div class="progress-header">
              <span class="progress-title">Obteniendo rankings</span>
              <span class="progress-counter">{{ batchDoneCount() }} / {{ batchProgress().length }}</span>
            </div>
            <div class="progress-bar-track">
              <div
                class="progress-bar-fill"
                [style.width.%]="batchProgress().length ? (batchDoneCount() / batchProgress().length * 100) : 0"
              ></div>
            </div>
            <div class="progress-list">
              @for (item of batchProgress(); track item.name) {
                <div
                  class="progress-item"
                  [class.p-done]="item.gl === 'done' && item.ul === 'done' && item.ml === 'done'"
                  [class.p-active]="item.gl === 'loading' || item.ul === 'loading' || item.ml === 'loading'"
                  [class.p-pending]="item.gl === 'pending' && item.ul === 'pending' && item.ml === 'pending'"
                >
                  <span class="prog-name">{{ item.name }}</span>
                  <div class="prog-leagues">
                    @if (activeLeagues().has('GL')) {
                      <span class="league-dot"
                        [class.dot-gl-done]="item.gl === 'done'"
                        [class.dot-spin]="item.gl === 'loading'"
                        [class.dot-wait]="item.gl === 'pending'"
                        [class.dot-err]="item.gl === 'error'"
                      >GL {{ item.gl === 'done' ? '&#10003;' : item.gl === 'loading' ? '&#8635;' : item.gl === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                    @if (activeLeagues().has('UL')) {
                      <span class="league-dot"
                        [class.dot-ul-done]="item.ul === 'done'"
                        [class.dot-spin]="item.ul === 'loading'"
                        [class.dot-wait]="item.ul === 'pending'"
                        [class.dot-err]="item.ul === 'error'"
                      >UL {{ item.ul === 'done' ? '&#10003;' : item.ul === 'loading' ? '&#8635;' : item.ul === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                    @if (activeLeagues().has('ML')) {
                      <span class="league-dot"
                        [class.dot-ml-done]="item.ml === 'done'"
                        [class.dot-spin]="item.ml === 'loading'"
                        [class.dot-wait]="item.ml === 'pending'"
                        [class.dot-err]="item.ml === 'error'"
                      >ML {{ item.ml === 'done' ? '&#10003;' : item.ml === 'loading' ? '&#8635;' : item.ml === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}</span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- Loading -->
      @if (isLoading()) {
        <div class="manual-loading">Obteniendo rankings GL y UL...</div>
      }

      <!-- Grouping selector -->
      @if (pendingFeeds().length > 0) {
        <div class="group-selector">
          <span class="group-label">Agrupar por:</span>
          <div class="group-chips">
            <span class="group-chip" [class.active]="groupBy().has('liga')" (click)="toggleGroupBy('liga')">
              {{ groupBy().has('liga') ? '&#10003; ' : '' }}Liga
            </span>
            <span class="group-chip" [class.active]="groupBy().has('dist')" (click)="toggleGroupBy('dist')">
              {{ groupBy().has('dist') ? '&#10003; ' : '' }}Dist.
            </span>
            <span class="group-chip" [class.active]="groupBy().has('pkmn')" (click)="toggleGroupBy('pkmn')">
              {{ groupBy().has('pkmn') ? '&#10003; ' : '' }}Pokemon
            </span>
          </div>
        </div>
      }

      <!-- Pending feeds list -->
      @if (pendingFeeds().length > 0) {
        <div class="manual-pending">
          <div class="manual-pending-header">
            <span class="manual-pending-label">Feeds a agregar</span>
            <span class="manual-pending-count">{{ totalExpanded }} feeds</span>
          </div>

          @for (block of groupedBlocks(); track block.key) {
            @if (block.label) {
              <div class="group-header" (click)="toggleCollapse(block.key)">
                <span class="group-header-label">{{ block.label }}</span>
                <div class="group-header-meta">
                  <span class="group-count">{{ block.rows.length }} item{{ block.rows.length !== 1 ? 's' : '' }}</span>
                  <span class="group-chevron" [class.collapsed]="isCollapsed(block.key)">&#9660;</span>
                </div>
              </div>
            }
            @if (!isCollapsed(block.key)) {
              @for (row of block.rows; track row.label) {
                <div class="manual-feed-row">
                  <span class="manual-badge" [class.badge-gl]="row.feed.league === 'GL'" [class.badge-ul]="row.feed.league === 'UL'">
                    {{ row.feed.league }}
                  </span>
                  <span class="manual-feed-name">{{ row.label }}</span>
                  <span class="manual-evo-chain">{{ row.feed.evolutionChain.join(' · ') }}</span>
                  <button class="manual-remove-btn" (click)="removeFeed(row.feed)">&#10005;</button>
                </div>
              }
            }
          }
        </div>
      } @else if (!isLoading()) {
        <div class="manual-empty">
          <div style="font-size:28px;opacity:0.4;margin-bottom:8px">&#128049;</div>
          <div>Busca un Pokemon para generar sus feeds GL y UL</div>
        </div>
      }

      <!-- Actions -->
      @if (pendingFeeds().length > 0) {
        <div class="manual-actions">
          <button class="btn btn-accent" (click)="addToFeeds()">Agregar a Feeds</button>
          <button class="btn" (click)="clearList()">Limpiar lista</button>
          <span class="manual-feeds-count">{{ totalExpanded }} feeds listos</span>
        </div>
      }

    </div>
  `,
})
export class ManualSearchComponent {
  private readonly manualSearch = inject(PvpManualSearchService);
  private readonly state = inject(StateService);
  private readonly notif = inject(NotifService);

  query = signal('');
  dropdownOpen = signal(false);
  isLoading = signal(false);
  pendingFeeds = signal<ManualFeed[]>([]);
  activeLeagues = signal<Set<'GL' | 'UL' | 'ML'>>(new Set(['GL', 'UL', 'ML']));
  readonly leagueOptions: ('GL' | 'UL' | 'ML')[] = ['GL', 'UL', 'ML'];
  selectedDistances = signal<number[]>([0]);
  readonly distanceOptions = [0, 5, 10, 50];

  importPanelOpen = signal(false);
  importText = signal('');
  parsedItems = signal<ParsedItem[]>([]);
  batchProgress = signal<BatchItemState[]>([]);
  isBatchLoading = signal(false);
  isAnalyzing = signal(false);

  hasDistance(km: number): boolean {
    return this.selectedDistances().includes(km);
  }

  toggleDistance(km: number) {
    const cur = this.selectedDistances();
    this.selectedDistances.set(
      cur.includes(km) ? cur.filter(d => d !== km) : [...cur, km]
    );
  }

  async parseImportText(): Promise<void> {
    const text = this.importText();
    const tokens = text
      .split(/[,;\n]/)
      .map(t => t.trim())
      .filter(t => t.length > 0);

    // dedup case-insensitive, preservar primer ocurrencia
    const seen = new Set<string>();
    const unique = tokens.filter(t => {
      const key = t.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    this.isAnalyzing.set(true);
    this.parsedItems.set([]);

    const [items] = await Promise.all([
      Promise.resolve(unique.map(raw => {
        const nameLower = raw.toLowerCase();
        const exactIdx = POKEMON_NAMES.findIndex(n => n.toLowerCase() === nameLower);
        if (exactIdx !== -1) {
          return { raw, status: 'ok' as const, dex: exactIdx + 1, suggestions: [], selectedDex: exactIdx + 1 };
        }
        const suggestions = searchPokemon(raw).slice(0, 5);
        if (suggestions.length > 0) {
          return { raw, status: 'suggest' as const, dex: null, suggestions, selectedDex: suggestions[0] };
        }
        return { raw, status: 'notfound' as const, dex: null, suggestions: [], selectedDex: null };
      })),
      new Promise(r => setTimeout(r, 600)),
    ]);

    this.isAnalyzing.set(false);
    this.parsedItems.set(items);
  }

  updateSuggestion(index: number, dex: number): void {
    this.parsedItems.update(items => {
      const copy = [...items];
      copy[index] = { ...copy[index], selectedDex: Number(dex) };
      return copy;
    });
  }

  readonly confirmedCount = computed(() =>
    this.parsedItems().filter(i => i.status !== 'notfound').length
  );

  readonly batchDoneCount = computed(() =>
    this.batchProgress().filter(i =>
      i.gl !== 'pending' && i.gl !== 'loading' &&
      i.ul !== 'pending' && i.ul !== 'loading' &&
      i.ml !== 'pending' && i.ml !== 'loading'
    ).length
  );

  async runBatchImport(): Promise<void> {
    const confirmed = this.parsedItems().filter(i => i.selectedDex !== null);
    if (confirmed.length === 0) return;

    // inicializar progreso
    const progress: BatchItemState[] = confirmed.map(i => ({
      name: this.getName(i.selectedDex!),
      dex: i.selectedDex!,
      gl: this.activeLeagues().has('GL') ? 'pending' : 'done',
      ul: this.activeLeagues().has('UL') ? 'pending' : 'done',
      ml: this.activeLeagues().has('ML') ? 'pending' : 'done',
    }));
    this.batchProgress.set(progress);
    this.isBatchLoading.set(true);
    this.importPanelOpen.set(false);

    const results = await Promise.allSettled(
      confirmed.map(async (item, idx) => {
        const name = this.getName(item.selectedDex!);
        const leagues = this.activeLeagues();

        // marcar cada liga como loading antes de fetch
        this.batchProgress.update(p => {
          const copy = [...p];
          copy[idx] = {
            ...copy[idx],
            gl: leagues.has('GL') ? 'loading' : copy[idx].gl,
            ul: leagues.has('UL') ? 'loading' : copy[idx].ul,
            ml: leagues.has('ML') ? 'loading' : copy[idx].ml,
          };
          return copy;
        });

        const [feeds] = await Promise.all([
          this.manualSearch.searchPokemonForFeeds(name, item.selectedDex!, leagues),
          new Promise(r => setTimeout(r, 350)),
        ]);

        // marcar done al resolver
        this.batchProgress.update(p => {
          const copy = [...p];
          copy[idx] = {
            ...copy[idx],
            gl: leagues.has('GL') ? 'done' : copy[idx].gl,
            ul: leagues.has('UL') ? 'done' : copy[idx].ul,
            ml: leagues.has('ML') ? 'done' : copy[idx].ml,
          };
          return copy;
        });

        return feeds;
      })
    );

    // acumular feeds exitosos
    const newFeeds: ManualFeed[] = [];
    results.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        newFeeds.push(...r.value);
      } else {
        // marcar error en el item fallido
        this.batchProgress.update(p => {
          const copy = [...p];
          const cur = copy[idx];
          copy[idx] = {
            ...cur,
            gl: cur.gl === 'loading' ? 'error' : cur.gl,
            ul: cur.ul === 'loading' ? 'error' : cur.ul,
            ml: cur.ml === 'loading' ? 'error' : cur.ml,
          };
          return copy;
        });
      }
    });

    this.pendingFeeds.update(prev => [...prev, ...newFeeds]);
    this.isBatchLoading.set(false);

    const errCount = results.filter(r => r.status === 'rejected').length;
    if (errCount > 0) {
      this.notif.show(`${newFeeds.length} feeds agregados (${errCount} errores)`, false);
    } else {
      this.notif.show(`${newFeeds.length} feeds agregados`);
    }

    // limpiar estado del batch despues de 3s
    setTimeout(() => {
      this.parsedItems.set([]);
      this.importText.set('');
      this.batchProgress.set([]);
    }, 3000);
  }

  readonly searchResults = computed(() => {
    const q = this.query();
    if (q.trim().length < 2) return [];
    return searchPokemon(q).slice(0, 20);
  });

  groupBy = signal<Set<GroupCriterion>>(new Set());
  collapsedGroups = signal<Set<string>>(new Set());

  readonly groupedBlocks = computed((): GroupBlock[] => {
    const feeds = this.pendingFeeds();
    const distances = this.selectedDistances().length ? this.selectedDistances() : [0];
    const criteria = this.groupBy();

    const rows: GroupBlock['rows'] = [];
    for (const f of feeds) {
      for (const dist of distances) {
        rows.push({
          feed: f,
          dist,
          label: formatFeedName(f.pokemonName, f.league, f.rank, dist),
        });
      }
    }

    if (criteria.size === 0) {
      return [{ key: '__all__', label: '', rows }];
    }

    const map = new Map<string, { label: string; rows: GroupBlock['rows'] }>();
    for (const row of rows) {
      const parts: string[] = [];
      if (criteria.has('liga')) parts.push(row.feed.league);
      if (criteria.has('dist')) parts.push(row.dist === 0 ? 'Unlimited' : `${row.dist}km`);
      if (criteria.has('pkmn')) parts.push(row.feed.pokemonName);
      const key = parts.join('|');
      const label = parts.join(' / ');
      const existing = map.get(key);
      if (existing) existing.rows.push(row);
      else map.set(key, { label, rows: [row] });
    }
    return Array.from(map.entries()).map(([key, v]) => ({ key, label: v.label, rows: v.rows }));
  });

  get totalExpanded(): number {
    return this.groupedBlocks().reduce((s, b) => s + b.rows.length, 0);
  }

  toggleGroupBy(c: GroupCriterion) {
    const s = new Set(this.groupBy());
    s.has(c) ? s.delete(c) : s.add(c);
    this.groupBy.set(s);
    this.collapsedGroups.set(new Set());
  }

  toggleCollapse(key: string) {
    const s = new Set(this.collapsedGroups());
    s.has(key) ? s.delete(key) : s.add(key);
    this.collapsedGroups.set(s);
  }

  isCollapsed(key: string): boolean {
    return this.collapsedGroups().has(key);
  }

  toggleLeague(league: 'GL' | 'UL' | 'ML') {
    const current = this.activeLeagues();
    if (current.has(league) && current.size === 1) return;
    const next = new Set(current);
    next.has(league) ? next.delete(league) : next.add(league);
    this.activeLeagues.set(next);
  }

  getName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `Pokemon #${dex}`;
  }

  onQueryChange(val: string) {
    this.query.set(val);
    this.dropdownOpen.set(true);
  }

  onBlur() {
    setTimeout(() => this.dropdownOpen.set(false), 150);
  }

  async selectPokemon(dex: number) {
    const name = this.getName(dex);
    this.query.set('');
    this.dropdownOpen.set(false);
    this.isLoading.set(true);
    try {
      const feeds = await this.manualSearch.searchPokemonForFeeds(name, dex, this.activeLeagues());
      this.pendingFeeds.update(prev => [...prev, ...feeds]);
    } catch {
      this.notif.show('Error al obtener rankings para ' + name, false);
    } finally {
      this.isLoading.set(false);
    }
  }

  removeFeed(feed: ManualFeed) {
    this.pendingFeeds.update(prev => prev.filter(f => f !== feed));
  }

  clearList() {
    this.pendingFeeds.set([]);
  }

  addToFeeds() {
    const feeds = this.pendingFeeds();
    if (feeds.length === 0) return;
    const distances = [...this.selectedDistances()].sort((a, b) => a - b);
    const toAdd = distances.length === 0 ? [0] : distances; // 0 = Unlimited
    let count = 0;
    feeds.forEach(f => {
      toAdd.forEach(dist => {
        this.state.addFeed({
          name: formatFeedName(f.pokemonName, f.league, f.rank, dist),
          pokemons: f.feedData.pokemons as number[],
          checkAll: false,
          level: f.feedData.level,
          lvmax: f.feedData.lvmax,
          minIV: 0,
          maxIV: 100,
          onlyShiny: false,
          attrMode: 1,
          minatk: f.feedData.minAtk,
          maxatk: f.feedData.maxAtk,
          mindef: f.feedData.minDef,
          maxdef: f.feedData.maxDef,
          minsta: f.feedData.minSta,
          maxsta: f.feedData.maxSta,
          gender: 0,
          form: 0,
          size: 0,
          notif: true,
          distance: dist,
          priority: 0,
          shiny: false,
          sortValue: 0,
          sortDirection: 0,
        });
        count++;
      });
    });
    this.notif.show(`${count} feeds agregados`);
    this.pendingFeeds.set([]);
  }
}

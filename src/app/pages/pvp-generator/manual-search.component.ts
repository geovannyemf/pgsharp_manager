import { Component, inject, signal, computed, untracked, effect, ViewChild, ElementRef, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { POKEMON_NAMES, searchPokemon } from '../../data/pokemon.data';
import { PvpManualSearchService, ManualFeed } from '../../services/pvp-generator/pvp-manual-search.service';
import { PvpInventoryService, Liga, InventoryEntry } from '../../services/pvp-generator/pvp-inventory.service';
import { PvpLevelService } from '../../services/pvp-generator/pvp-level.service';
import { StateService } from '../../services/state.service';
import { NotifService } from '../../services/notif.service';
import { ModalComponent } from '../../shared/modal.component';
import { buildFeedRows, NivelMode as NivelModeService, NIVEL_SUFFIX, applyFormat, applyFormatGrouped, feedId, FeedFormat, discriminantPrefixes } from '../../services/pvp-generator/pvp-exporter.service';

interface ParsedItem {
  raw: string;
  status: 'ok' | 'suggest' | 'notfound';
  dex: number | null;
  suggestions: number[];
  selectedDex: number | null;
  evolutionChain: number[];
  selectedDexes: number[];
}

interface BatchItemState {
  name: string;
  dex: number;
  gl: 'pending' | 'loading' | 'done' | 'error';
  ul: 'pending' | 'loading' | 'done' | 'error';
  ml: 'pending' | 'loading' | 'done' | 'error';
}

type GroupCriterion = 'liga' | 'dist' | 'pkmn' | 'nivel';
type SortField = 'name' | 'rank' | 'km' | 'dex' | 'ivs' | 'none';

interface FeedRow { feed: ManualFeed; dist: number; label: string; rowId?: string; displayId?: string; levelMode?: 'base' | 'mid' | 'max'; lvmax?: number; levelMin?: number; groupCount?: number; groupedFeeds?: ManualFeed[]; }

interface GroupBlock {
  key: string;
  label: string;
  rows: FeedRow[];
}

@Component({
  selector: 'app-manual-search',
  standalone: true,
  imports: [FormsModule, DragDropModule, ModalComponent],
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
    .manual-dropdown-item:hover,
    .manual-dropdown-item.active { background: var(--surface2); color: var(--accent); }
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
    /* ── TOOLBAR: stats cards + controles full-width (mockup 10) ── */
    /* fila 1: stats tarjetas */
    .inv-toolbar-stats {
      display: flex; align-items: stretch;
      margin: 0 -16px;
      background: var(--surface2);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      padding: 8px 12px;
      gap: 8px; flex-wrap: nowrap;
    }
    .tb-stat-card {
      flex: 1; display: flex; flex-direction: column; justify-content: center;
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: 8px; padding: 6px 10px; gap: 2px; min-width: 0;
    }
    .tb-stat-card.gl { border-color:rgba(255,61,107,.25); background:rgba(255,61,107,.05); }
    .tb-stat-card.ul { border-color:rgba(0,229,255,.25); background:rgba(0,229,255,.05); }
    .tb-stat-card.ml { border-color:rgba(198,165,0,.25); background:rgba(198,165,0,.05); }
    .tb-stat-num { font-family:var(--mono); font-size:18px; font-weight:800; letter-spacing:-.5px; color:var(--text); line-height:1; }
    .tb-stat-card.gl .tb-stat-num { color:rgba(255,100,130,.95); }
    .tb-stat-card.ul .tb-stat-num { color:rgba(80,220,240,.95); }
    .tb-stat-card.ml .tb-stat-num { color:rgba(200,170,60,.95); }
    .tb-stat-lbl { font-family:var(--mono); font-size:11px; font-weight:600; letter-spacing:1px; text-transform:uppercase; color:var(--muted); opacity:.7; line-height:1; display:flex; align-items:center; gap:4px; }
    .tb-stat-dot { width:5px; height:5px; border-radius:50%; flex-shrink:0; }
    .tb-stat-dot.gl { background:#ff3d6b; box-shadow:0 0 4px rgba(255,61,107,.7); }
    .tb-stat-dot.ul { background:#00e5ff; box-shadow:0 0 4px rgba(0,229,255,.7); }
    .tb-stat-dot.ml { background:#c6a500; box-shadow:0 0 4px rgba(198,165,0,.6); }
    .tb-stat-sep { width:1px; background:var(--border2); flex-shrink:0; border-radius:1px; margin:0 2px; align-self:stretch; }
    /* acciones derecha */
    .inv-toolbar-right { display:flex; align-items:center; gap:6px; flex-shrink:0; }
    .tb-action-btn { display:inline-flex; align-items:center; gap:5px; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; padding:5px 12px; border-radius:6px; border:1px solid var(--border2); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .12s; white-space:nowrap; }
    .tb-action-btn:hover { color:var(--text); background:var(--surface3); }
    .tb-action-btn svg { width:10px; height:10px; opacity:.55; flex-shrink:0; }
    .tb-action-btn:hover svg { opacity:1; }
    /* fila 2: controles grupos full-width */
    .inv-toolbar {
      display: flex; align-items: stretch;
      height: 50px; margin: 0 -16px;
      background: var(--surface2);
      border-bottom: 1px solid var(--border);
      padding: 0 8px;
      gap: 0; flex-wrap: nowrap;
    }
    /* divisor vertical entre grupos */
    .inv-toolbar-divider { width:1px; background:var(--border2); flex-shrink:0; align-self:stretch; margin:8px 4px; border-radius:1px; }
    /* grupo flex:1 con label + rail */
    .tb-grp { flex:1; display:flex; flex-direction:column; justify-content:center; padding:4px 8px; min-width:0; }
    .tb-grp-lbl { font-family:var(--mono); font-size:10px; font-weight:700; letter-spacing:1.3px; text-transform:uppercase; color:var(--muted); opacity:.6; margin-bottom:3px; line-height:1; }
    /* rail hundido */
    .tb-rail { display:flex; align-items:center; background:#12141a; border-radius:5px; padding:2px 3px; width:100%; gap:1px; }
    /* chip dentro del rail */
    .tz-chip { flex:1; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.4px; text-transform:uppercase; padding:2px 4px; border-radius:4px; border:1px solid transparent; background:none; color:var(--muted); white-space:nowrap; height:18px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; min-width:0; overflow:hidden; text-overflow:ellipsis; }
    .tz-chip.active { background:rgba(0,229,160,.12); color:var(--accent); box-shadow:0 1px 3px rgba(0,0,0,.5); }
    /* chip inventario toggle 3 estados */
    .inv-chip { flex:1; font-family:var(--mono); font-size:9px; font-weight:600; letter-spacing:.4px; text-transform:uppercase; padding:2px 4px; border-radius:4px; border:1px solid transparent; background:none; height:18px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; min-width:0; color:var(--muted); }
    .inv-chip.inv-owned   { background:rgba(0,230,118,.07); border-color:rgba(0,230,118,.5); color:rgba(0,230,118,.9); }
    .inv-chip.inv-missing { background:rgba(255,61,107,.07); border-color:rgba(255,61,107,.4); color:rgba(255,100,130,.9); }
    /* chip de liga en filtrar */
    .tb-lg-pill { flex:1; display:inline-flex; align-items:center; justify-content:center; gap:2px; font-family:var(--mono); font-size:9px; font-weight:700; letter-spacing:.4px; text-transform:uppercase; padding:2px 4px; border-radius:4px; border:1px solid transparent; background:none; color:var(--muted); white-space:nowrap; height:18px; cursor:pointer; min-width:0; }
    .tb-lg-dot { width:4px; height:4px; border-radius:50%; background:currentColor; flex-shrink:0; opacity:.35; }
    .tb-lg-pill.pill-gl.pill-on { background:rgba(255,61,107,.12); border-color:rgba(255,61,107,.55); color:rgba(255,100,130,.95); }
    .tb-lg-pill.pill-gl.pill-on .tb-lg-dot { opacity:1; }
    .tb-lg-pill.pill-ul.pill-on { background:rgba(0,229,255,.12); border-color:rgba(0,229,255,.45); color:rgba(80,220,240,.95); }
    .tb-lg-pill.pill-ul.pill-on .tb-lg-dot { opacity:1; }
    .tb-lg-pill.pill-ml.pill-on { background:rgba(198,165,0,.12); border-color:rgba(198,165,0,.50); color:rgba(200,170,60,.95); }
    .tb-lg-pill.pill-ml.pill-on .tb-lg-dot { opacity:1; }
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
      cursor: pointer;
      user-select: none;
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
    .badge-gl { background: rgba(255,61,107,.07); color: rgba(255,100,130,.85); border: 1px solid rgba(255,61,107,.55); }
    .badge-ul { background: rgba(0,229,255,.07); color: rgba(80,220,240,.85); border: 1px solid rgba(0,229,255,.45); }
    .badge-ml { background: rgba(198,165,0,.07); color: rgba(200,170,60,.85); border: 1px solid rgba(198,165,0,.50); }
    .inv-pill { display:inline-flex; align-items:center; gap:5px; margin-left:auto; background:rgba(0,230,118,.07); border:1px solid rgba(0,230,118,.35); border-radius:5px; padding:2px 8px 2px 6px; font-family:var(--mono); font-size:10px; color:rgba(0,230,118,.9); white-space:nowrap; cursor:pointer; text-decoration:none; transition:background .15s,border-color .15s; }
    .inv-pill:hover { background:rgba(0,230,118,.14); border-color:rgba(0,230,118,.6); color:#00e676; }
    .inv-pill-ligas { color:rgba(0,230,118,.7); }
    .inv-pill-date { color:var(--muted); font-size:9px; }
    .inv-col { width:90px; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
    .col-inv-hdr { width:90px; flex-shrink:0; text-align:center; }
    .inv-col-btn { display:inline-flex; flex-direction:column; align-items:center; gap:1px; background:rgba(0,230,118,.07); border:1px solid rgba(0,230,118,.35); border-radius:6px; padding:4px 8px; cursor:pointer; text-decoration:none; color:rgba(0,230,118,.9); transition:background .15s,border-color .15s; min-width:72px; }
    .inv-col-btn:hover { background:rgba(0,230,118,.14); border-color:rgba(0,230,118,.6); }
    .inv-col-label { display:flex; align-items:center; gap:4px; font-family:var(--mono); font-size:10px; font-weight:700; letter-spacing:.5px; }
    .inv-col-date { font-family:var(--mono); font-size:9px; color:var(--muted); }
    .inv-col-empty { width:90px; flex-shrink:0; }
    .inv-col-add-btn { font-family:var(--mono); font-size:10px; font-weight:700; letter-spacing:.5px; padding:4px 8px; border-radius:6px; border:1px solid var(--border); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .15s; min-width:72px; white-space:nowrap; }
    .inv-col-add-btn:hover { border-color:rgba(0,230,118,.5); color:rgba(0,230,118,.9); background:rgba(0,230,118,.07); }
    .filter-mode-pills { display:flex; gap:5px; align-items:center; margin-left:10px; }
    .filter-mode-pill { font-family:var(--mono); font-size:9px; font-weight:700; letter-spacing:.8px; text-transform:uppercase; padding:3px 10px; border-radius:100px; border:1px solid var(--border); background:var(--surface2); color:var(--muted); cursor:pointer; transition:all .15s; white-space:nowrap; }
    .highlight-row { border-color:rgba(0,230,118,.22) !important; background:rgba(0,230,118,.025) !important; }
    .manual-feed-name { flex: 1; font-size: 13px; }
    .manual-evo-chain { font-family: var(--mono); font-size: 11px; color: var(--muted); width: 220px; flex-shrink: 0; text-align: left; white-space: normal; word-break: break-word; display: flex; flex-wrap: wrap; align-items: center; gap: 0; }
    .evo-current { background: rgba(0,230,118,.07); border: 1px solid rgba(0,230,118,.35); border-radius: 6px; padding: 1px 6px; color: rgba(0,230,118,.9); font-weight: 700; }
    .evo-sep { color: var(--muted); opacity: 0.5; margin: 0 2px; }
    .manual-ivs { font-family: var(--mono); font-size: 11px; color: var(--muted); flex-shrink: 0; width: 72px; text-align: right; }
    .iv-group-badge { color: var(--accent); font-weight: 600; cursor: pointer; user-select: none; }
    .iv-group-badge:hover { opacity: 0.8; }
    .iv-group-list { display: flex; flex-direction: column; gap: 2px; margin-top: 2px; }
    .iv-group-item { display: flex; align-items: center; gap: 3px; font-size: 11px; }
    .iv-group-item .evo-sep { margin: 0 1px; }
    .group-parent-row { margin-bottom: 2px; }
    .group-card-wrap { border-radius: 8px; overflow: hidden; margin-bottom: 6px; border: 1.5px solid var(--border); }
    .group-card-wrap.badge-gl { border-color: rgba(255,61,107,.4); }
    .group-card-wrap.badge-ul { border-color: rgba(0,229,255,.35); }
    .group-card-wrap.badge-ml { border-color: rgba(198,165,0,.4); }
    .group-card-wrap.badge-gl.flash { border-color: rgba(255,61,107,.9); }
    .group-card-wrap.badge-ul.flash { border-color: rgba(0,229,255,.85); }
    .group-card-wrap.badge-ml.flash { border-color: rgba(198,165,0,.9); }
    .group-card-wrap.flash { transition: border-color 0.5s ease; }
    .child-feed-row { border-radius: 0; border: none; border-top: 1px solid var(--border); margin-bottom: 0; background: var(--surface2); }
    .child-feed-row:first-child { border-top: none; }
    .child-feed-row:hover { background: rgba(255,255,255,0.03) !important; }
    .inv-col-partial { font-family: var(--mono); font-size: 10px; color: var(--muted); border: 1px solid var(--border); border-radius: 6px; padding: 3px 6px; text-align: center; }
    .evo-header { cursor: pointer; user-select: none; }
    .evo-header:hover { color: var(--fg); }
    .evo-toggle { font-family: var(--mono); font-size: 10px; margin-left: 4px; opacity: 0.6; }
    .evo-names { white-space: nowrap; }
    .evo-multigroup { display: flex; flex-direction: column; gap: 2px; }
    .evo-line { white-space: nowrap; font-size: 11px; color: var(--accent2); font-weight: 600; }
    .feed-table-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 14px;
      font-size: 11px;
      font-weight: 600;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 6px;
    }
    .col-chk { width: 22px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .chk { width: 15px; height: 15px; border-radius: 3px; border: 1.5px solid var(--border); background: none; cursor: pointer; appearance: none; flex-shrink: 0; transition: background 0.12s, border-color 0.12s; }
    .chk.chk-on { background: var(--danger, #ef4444); border-color: var(--danger, #ef4444); }
    .chk:hover:not(.chk-on) { border-color: var(--danger, #ef4444); }
    .col-drag { width: 18px; flex-shrink: 0; }
    .row-sel { background: rgba(239,68,68,.06) !important; }
    .col-liga { width: 36px; flex-shrink: 0; }
    .col-feed { flex: 1; }
    .col-evo { font-size: 11px; text-align: left; width: 220px; flex-shrink: 0; }
    .col-level { width: 70px; flex-shrink: 0; text-align: center; font-family: var(--mono); font-size: 11px; }
    .col-ivs { width: 90px; flex-shrink: 0; text-align: center; }
    .col-actions { width: 60px; flex-shrink: 0; display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
    .manual-ivs { font-family: var(--mono); font-size: 11px; color: var(--muted); flex-shrink: 0; width: 90px; text-align: center; }
    .manual-detail-btn {
      background: rgba(0,229,160,0.1);
      border: 1px solid rgba(0,229,160,0.35);
      border-radius: 50%;
      color: var(--accent);
      cursor: pointer;
      padding: 4px;
      width: 26px; height: 26px;
      flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.15s, border-color 0.15s;
    }
    .manual-detail-btn:hover { background: rgba(0,229,160,0.22); border-color: var(--accent); }
    .manual-detail-btn svg { width: 13px; height: 13px; }
    .detail-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.55);
      display: flex; align-items: center; justify-content: center; z-index: 9999;
    }
    .detail-modal {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 20px 24px; min-width: 320px; max-width: 420px; width: 100%;
      box-shadow: 0 16px 48px rgba(0,0,0,0.4);
    }
    .detail-header {
      display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
    }
    .detail-title { flex: 1; font-weight: 700; font-size: 14px; color: var(--text); font-family: var(--mono); }
    .detail-close {
      background: none; border: none; color: var(--muted); cursor: pointer;
      font-size: 14px; padding: 2px 6px;
    }
    .detail-close:hover { color: #ef4444; }
    .detail-body { display: flex; flex-direction: column; gap: 8px; }
    .detail-row { display: flex; justify-content: space-between; font-size: 13px; }
    .detail-lbl { color: var(--muted); font-family: var(--mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
    .detail-val { color: var(--text); font-family: var(--mono); font-size: 13px; }
    .inv-detail-modal { min-width: 260px; max-width: 320px; }
    .inv-detail-modal .detail-row { align-items: flex-start; gap: 8px; }
    .inv-detail-modal .detail-val { text-align: right; word-break: break-word; max-width: 200px; line-height: 1.4; }
    .inv-liga-chips { display: flex; gap: 6px; margin-bottom: 14px; }
    .inv-liga-chip {
      padding: 3px 10px; border-radius: 12px; font-size: 11px; font-family: var(--mono);
      border: 1px solid var(--border); background: var(--surface2, var(--surface));
      color: var(--muted); cursor: pointer; display: flex; align-items: center; gap: 4px;
    }
    .inv-liga-chip.active.liga-gl { border-color: #ff3d6b; color: #ff3d6b; background: rgba(255,61,107,0.08); }
    .inv-liga-chip.active.liga-ul { border-color: #00e5ff; color: #00e5ff; background: rgba(0,229,255,0.08); }
    .inv-liga-chip.active.liga-ml { border-color: #c6a500; color: #c6a500; background: rgba(198,165,0,0.08); }
    .inv-liga-chip.active.liga-lc { border-color: #f5c518; color: #f5c518; background: rgba(245,197,24,0.08); }
    .inv-chip-rank { font-size: 10px; opacity: 0.8; }
    .evo-chain { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; }
    .evo-chip { font-family: var(--mono); font-size: 11px; padding: 2px 7px; border-radius: 10px; border: 1px solid var(--border); color: var(--muted); white-space: nowrap; }
    .evo-chip.current { border-color: rgba(0,230,118,.35); color: rgba(0,230,118,.9); background: rgba(0,230,118,.07); font-weight: 700; }
    .evo-sep { color: var(--muted); font-size: 11px; line-height: 1.8; }
    .inv-detail-footer { margin-top: 14px; display: flex; justify-content: flex-end; }
    .btn-sm { font-size: 11px; padding: 4px 10px; }
    .manual-remove-btn, .btn-x {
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
    .manual-remove-btn:hover, .btn-x:hover { color: #ef4444; }
    .manual-actions {
      display: flex;
      gap: 10px;
      align-items: center;
      padding-top: 4px;
      border-top: 1px solid var(--border);
    }
    .bm-add-btn { background: var(--accent2); border-color: var(--accent2); color: #000; }
    .format-panel { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; margin-bottom: 4px; }
    .format-panel-label { font-size: 11px; color: var(--muted); white-space: nowrap; }
    .format-opts { display: flex; gap: 6px; flex-wrap: wrap; }
    .format-opt { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text); cursor: pointer; padding: 3px 8px; border-radius: 4px; border: 1px solid var(--border); transition: border-color 0.15s, color 0.15s; }
    .format-opt input[type="radio"] { display: none; }
    .radio-dot { width: 9px; height: 9px; border-radius: 50%; border: 2px solid var(--muted); flex-shrink: 0; transition: border-color 0.15s, background 0.15s; }
    .format-opt--active { border-color: var(--accent); color: var(--accent); }
    .format-opt--active .radio-dot { border-color: var(--accent); background: var(--accent); }
    .opt-id { color: var(--accent2, #0099ff); font-weight: 700; }
    @media (max-width: 768px) {
      .manual-actions {
        position: sticky;
        bottom: var(--bottom-nav-h, 56px);
        background: var(--surface);
        border-top: 1px solid var(--border);
        padding: 10px 0 10px;
        margin: 0 -16px;
        padding-left: 16px;
        padding-right: 16px;
        z-index: 50;
      }
      .manual-actions .btn { min-height: 44px; flex: 1; justify-content: center; }
      .manual-actions .btn-accent { background: var(--accent2); border-color: var(--accent2); color: #000; }
      .manual-feeds-count { display: none; }
      .bm-footer-count { flex: 1; font-family: var(--mono); font-size: 12px; color: var(--muted); }
      /* config-panel apilado vertical */
      .config-panel { flex-direction: column; align-items: flex-start; gap: 10px; }
      .config-divider { width: 100%; height: 1px; }
      .config-row { flex-wrap: wrap; gap: 6px; }
      .pill { min-height: 36px; }
    }
    .manual-feeds-count { margin-left: auto; font-size: 12px; color: var(--muted); }
    .bm-footer-count { display: none; }
    /* Config panel inline */
    .config-panel {
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .config-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .config-divider {
      width: 1px;
      height: 20px;
      background: var(--border);
      flex-shrink: 0;
    }
    .config-row-label {
      font-size: 10px;
      font-family: var(--mono);
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--muted);
      white-space: nowrap;
    }
    /* Pills A+B: icono SVG + color por categoria */
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px 6px 9px;
      border-radius: 100px;
      border: 1px solid var(--border);
      background: var(--surface2);
      cursor: pointer;
      user-select: none;
      transition: border-color 140ms ease, background 140ms ease, box-shadow 140ms ease;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: var(--muted);
      white-space: nowrap;
    }
    .pill:hover:not(.pill-inactive) {
      border-color: var(--muted);
      background: var(--surface);
    }
    .pill svg { width: 12px; height: 12px; flex-shrink: 0; opacity: 0.45; transition: opacity 140ms; }
    .pill-check { width: 11px; height: 11px; flex-shrink: 0; opacity: 0; transition: opacity 140ms; }
    .pill-inactive { opacity: 0.32; }
    /* Liga: GL rosa, UL cyan, ML dorado */
    .pill-gl.pill-on  { border-color: rgba(255,61,107,.55); background: rgba(255,61,107,.07); color: rgba(255,100,130,.85); }
    .pill-gl.pill-on svg { opacity: 0.8; stroke: rgba(255,100,130,.85); }
    .pill-gl.pill-on .pill-check { opacity: 1; stroke: rgba(255,100,130,.85); }
    .pill-ul.pill-on  { border-color: rgba(0,229,255,.45); background: rgba(0,229,255,.07); color: rgba(80,220,240,.85); }
    .pill-ul.pill-on svg { opacity: 0.8; stroke: rgba(80,220,240,.85); }
    .pill-ul.pill-on .pill-check { opacity: 1; stroke: rgba(80,220,240,.85); }
    .pill-ml.pill-on  { border-color: rgba(198,165,0,.50); background: rgba(198,165,0,.07); color: rgba(200,170,60,.85); }
    .pill-ml.pill-on svg { opacity: 0.8; stroke: rgba(200,170,60,.85); }
    .pill-ml.pill-on .pill-check { opacity: 1; stroke: rgba(200,170,60,.85); }
    /* Distancia: azul */
    .pill-dist.pill-on { border-color: rgba(59,130,246,.50); background: rgba(59,130,246,.07); color: rgba(100,150,240,.85); }
    .pill-dist.pill-on svg { opacity: 0.8; stroke: rgba(100,150,240,.85); }
    .pill-dist.pill-on .pill-check { opacity: 1; stroke: rgba(100,150,240,.85); }
    /* Nivel: violeta */
    .pill-nivel.pill-on { border-color: rgba(167,139,250,.45); background: rgba(167,139,250,.08); color: rgba(167,139,250,.9); }
    .pill-nivel.pill-on svg { opacity: 0.8; stroke: rgba(167,139,250,.9); }
    .pill-nivel.pill-on .pill-check { opacity: 1; stroke: rgba(167,139,250,.9); }
    /* Card agrupar por IVs — inline compacto */
    .group-ivs-card {
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: var(--bg);
      border: 1px solid rgba(0,229,160,0.22);
      border-radius: 8px;
      padding: 8px 10px 8px 12px;
      cursor: pointer;
      user-select: none;
      transition: border-color .2s, box-shadow .2s;
      width: 100%;
    }
    .group-ivs-card.on {
      border-color: rgba(0,229,160,0.28);
      box-shadow: none;
    }
    .group-ivs-top { display: flex; align-items: center; gap: 8px; }
    .group-ivs-text { display: flex; align-items: center; gap: 6px; flex: 1; }
    .group-ivs-title { font-size: 11px; font-weight: 600; color: var(--text); display: flex; align-items: center; gap: 6px; font-family: var(--mono); letter-spacing: 0.3px; }
    .group-ivs-badge {
      font-family: var(--mono); font-size: 9px; letter-spacing: 1px;
      text-transform: uppercase; padding: 1px 5px; border-radius: 4px;
      background: var(--surface2); color: var(--muted);
      border: 1px solid var(--border);
    }
    .group-ivs-badge.off { background: var(--surface2); color: var(--muted); border-color: var(--border); }
    .group-ivs-desc { font-size: 11px; color: var(--muted); line-height: 1.5; padding-top: 2px; }
    .group-ivs-desc em { color: rgba(0,229,160,0.7); font-style: normal; font-family: var(--mono); font-size: 10px; }
    .toggle-track {
      width: 42px; height: 24px; background: var(--surface2);
      border: 1px solid var(--border); border-radius: 24px;
      position: relative; cursor: pointer; flex-shrink: 0;
      transition: background .2s, border-color .2s;
    }
    .toggle-track.on { background: var(--accent); border-color: var(--accent); }
    .toggle-thumb {
      position: absolute; top: 3px; left: 3px;
      width: 16px; height: 16px; border-radius: 50%;
      background: var(--muted); transition: transform .2s, background .2s;
    }
    .toggle-track.on .toggle-thumb { transform: translateX(18px); background: #000; }
    /* Autocomplete dropdown del textarea */
    .ac-dropdown {
      position: absolute; top: 100%; left: 0; right: 0; z-index: 200;
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: 0 0 8px 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,.2);
    }
    .ac-row {
      display: flex; align-items: center; gap: 10px;
      padding: 7px 12px; cursor: pointer; font-size: 12px;
      transition: background 0.1s;
    }
    .ac-row:hover, .ac-row.active { background: var(--accent-soft, rgba(108,99,255,0.12)); }
    .ac-name { flex: 1; color: var(--text); }
    .ac-dex { font-size: 10px; color: var(--muted); font-family: var(--mono); }
    /* Feeds pending header con agrupar inline */
    .feeds-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .feeds-header-left { display: flex; align-items: center; gap: 8px; }
    .feeds-header-right { display: flex; align-items: center; gap: 6px; margin-left: auto; }
    .league-chips { display: flex; gap: 6px; flex-wrap: wrap; }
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
      display: flex; flex-direction: column; gap: 7px;
      padding: 8px 12px; border-radius: 6px;
      border: 1px solid var(--border); font-size: 13px;
    }
    .preview-item.ok    { border-color: rgba(0,229,160,0.35);  background: rgba(0,229,160,0.05); }
    .preview-item.warn  { border-color: rgba(255,107,53,0.35); background: rgba(255,107,53,0.05); }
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
    /* US-037: chain toggle */
    .import-chain-toggle {
      display: flex; align-items: center; gap: 10px; padding: 8px 10px;
      background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
      cursor: pointer; user-select: none;
    }
    .import-chain-toggle:hover { border-color: var(--accent); }
    .chain-cb {
      width: 16px; height: 16px; border-radius: 3px; border: 1.5px solid var(--border);
      background: var(--surface2); display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; font-size: 10px; transition: all .15s; color: #000; font-weight: 700;
    }
    .chain-cb-on { background: var(--accent); border-color: var(--accent); }
    .chain-toggle-text { display: flex; flex-direction: column; gap: 1px; }
    .chain-toggle-main { font-size: 12px; font-weight: 600; color: var(--text); }
    .chain-toggle-sub { font-family: var(--mono); font-size: 10px; color: var(--muted); }
    /* US-037: preview-item-row */
    .preview-item-row { display: flex; align-items: center; gap: 10px; }
    /* US-037: evo chain chips */
    .evo-chain-row {
      display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
      padding-top: 5px; border-top: 1px solid rgba(0,229,160,0.12);
    }
    .evo-chain-label {
      font-family: var(--mono); font-size: 9px; letter-spacing: 1px;
      text-transform: uppercase; color: var(--muted); flex-shrink: 0; margin-right: 2px;
    }
    .evo-chip {
      display: inline-flex; align-items: center; gap: 4px;
      font-family: var(--mono); font-size: 11px; font-weight: 700;
      padding: 3px 8px; border-radius: 4px; cursor: pointer; user-select: none;
      transition: background .15s, border-color .15s, opacity .15s; border: 1px solid transparent;
    }
    .evo-chip-on  { background: rgba(0,229,160,0.10); border-color: var(--accent); color: var(--accent); }
    .evo-chip-off { background: var(--surface); border-color: var(--border); color: var(--muted); opacity: 0.5; }
    .evo-chip-check {
      width: 11px; height: 11px; border-radius: 2px; border: 1.5px solid currentColor;
      display: flex; align-items: center; justify-content: center; font-size: 8px; flex-shrink: 0;
    }
    .evo-chip-you {
      font-size: 8px; background: var(--accent2); color: #fff; border-radius: 3px;
      padding: 1px 4px; font-weight: 700; text-transform: uppercase; font-family: var(--mono);
    }
    .evo-chip-info {
      font-family: var(--mono); font-size: 11px; font-weight: 700;
      padding: 2px 8px; border-radius: 4px;
      background: var(--surface); border: 1px solid var(--border); color: var(--muted); opacity: 0.4;
    }
    .evo-chip-info-you {
      background: rgba(0,229,160,0.08); border-color: var(--accent); color: var(--accent); opacity: 1;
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
    .group-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 5px 8px; margin-bottom: 4px; margin-top: 10px;
      cursor: pointer; user-select: none; border-radius: 6px;
      background: rgba(255,255,255,0.04);
    }
    .group-header:first-of-type { margin-top: 0; }
    .group-header.bg-gl { background: rgba(255,61,107,.12); }
    .group-header.bg-ul { background: rgba(0,229,255,.10); }
    .group-header.bg-ml { background: rgba(198,165,0,.12); }
    .group-header.bg-dist { background: rgba(59,130,246,.12); }
    .group-header.bg-pkmn { background: rgba(251,146,60,.12); }
    .group-header.bg-nivel { background: rgba(167,139,250,.12); }
    .group-header-label {
      flex: 1; font-size: 13px; color: var(--text); font-family: var(--mono);
      text-transform: uppercase; letter-spacing: 0.8px; font-weight: 800;
    }
    .group-header-meta { display: flex; align-items: center; gap: 8px; }
    .group-count { font-size: 11px; color: var(--muted); font-family: var(--mono); }
    .group-chevron { font-size: 10px; color: var(--muted); transition: transform 0.15s; display: inline-block; }
    .group-chevron.collapsed { transform: rotate(-90deg); }
    /* Sort header */
    .sort-header { display: flex; align-items: center; gap: 4px; }
    .sort-btn {
      display: inline-flex; align-items: center; gap: 4px;
      font-family: var(--mono); font-size: 10px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 1px;
      color: var(--muted); background: none; border: 1px solid transparent;
      border-radius: 5px; padding: 3px 8px; cursor: pointer;
      transition: color 0.1s, border-color 0.1s, background 0.1s;
      white-space: nowrap;
    }
    .sort-btn:hover { color: var(--text); border-color: var(--border); }
    .sort-btn.active { color: var(--accent); border-color: var(--accent); background: var(--accent-soft, rgba(108,99,255,0.08)); }
    .sort-arrow { font-size: 9px; opacity: 0.7; }
    .sort-sep { color: var(--border); font-size: 11px; }
    /* --- Drag & Drop --- */
    .drag-handle {
      display: flex;
      flex-direction: column;
      gap: 3px;
      cursor: grab;
      padding: 2px 4px;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s;
    }
    .drag-handle:active { cursor: grabbing; }
    .drag-handle span {
      display: block;
      width: 14px;
      height: 2px;
      border-radius: 2px;
      background: var(--muted);
      transition: background 0.15s;
    }
    .drag-handle:hover span { background: var(--accent); }
    .manual-feed-row:hover .drag-handle { opacity: 1; }
    .cdk-drag-placeholder {
      opacity: 0.35;
      background: rgba(108,99,255,0.06) !important;
      border: 1px dashed var(--accent) !important;
      border-radius: 8px;
    }
    .cdk-drag-preview {
      background: var(--surface2);
      border: 1px solid var(--accent);
      border-radius: 8px;
      padding: 9px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(108,99,255,0.25), 0 2px 8px rgba(0,0,0,0.3);
      opacity: 0.95;
    }
    .cdk-drop-list-dragging .manual-feed-row:not(.cdk-drag-placeholder) {
      transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }
    .group-drag-handle {
      display: flex;
      flex-direction: column;
      gap: 3px;
      cursor: grab;
      padding: 2px 4px;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s;
    }
    .group-drag-handle:active { cursor: grabbing; }
    .group-drag-handle span {
      display: block;
      width: 14px;
      height: 2px;
      border-radius: 2px;
      background: var(--muted);
      transition: background 0.15s;
    }
    .group-header:hover .group-drag-handle { opacity: 1; }
    .group-drag-handle:hover span { background: var(--accent); }
    .group-preview {
      background: var(--surface2);
      border: 1px solid var(--accent);
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 11px;
      font-family: var(--mono);
      color: var(--accent);
      box-shadow: 0 8px 24px rgba(108,99,255,0.2);
    }
    .feed-list-flat { display: flex; flex-direction: column; gap: 5px; }
    .groups-container { display: flex; flex-direction: column; gap: 0; }
    .group-block-wrap { display: flex; flex-direction: column; }
    .group-inner-list { display: flex; flex-direction: column; gap: 5px; padding-left: 10px; border-left: 3px solid var(--border); margin-bottom: 10px; }
    .group-inner-list.pip-gl { border-left-color: rgba(255,61,107,.45); }
    .group-inner-list.pip-ul { border-left-color: rgba(0,229,255,.40); }
    .group-inner-list.pip-ml { border-left-color: rgba(198,165,0,.45); }
    .group-inner-list.pip-dist { border-left-color: rgba(59,130,246,.45); }
    .group-inner-list.pip-pkmn { border-left-color: rgba(251,146,60,.45); }
    .group-inner-list.pip-nivel { border-left-color: rgba(167,139,250,.45); }
  `],
  template: `
    <div class="manual-search">

      <!-- Config panel inline: Liga | Dist -->
      <div class="config-panel">
        <div class="config-row">
          <span class="config-row-label">Liga</span>
          <div class="league-chips">
            <!-- GL -->
            <span class="pill" [class.pill-gl]="true" [class.pill-on]="activeLeagues().has('GL')" [class.pill-inactive]="!activeLeagues().has('GL')" (click)="toggleLeague('GL')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              GL
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <!-- UL -->
            <span class="pill" [class.pill-ul]="true" [class.pill-on]="activeLeagues().has('UL')" [class.pill-inactive]="!activeLeagues().has('UL')" (click)="toggleLeague('UL')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              UL
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <!-- ML -->
            <span class="pill" [class.pill-ml]="true" [class.pill-on]="activeLeagues().has('ML')" [class.pill-inactive]="!activeLeagues().has('ML')" (click)="toggleLeague('ML')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/></svg>
              ML
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
          </div>
        </div>
        <div class="config-divider"></div>
        <div class="config-row">
          <span class="config-row-label">Dist.</span>
          <div class="league-chips">
            @for (km of distanceOptions; track km) {
              <span class="pill pill-dist" [class.pill-on]="hasDistance(km)" [class.pill-inactive]="!hasDistance(km)" (click)="toggleDistance(km)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {{ km === 0 ? 'Unlim' : km + 'km' }}
                <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
            }
          </div>
        </div>
        <div class="config-divider"></div>
        <div class="config-row">
          <span class="config-row-label" style="color:rgba(167,139,250,0.6)">Nivel</span>
          <div class="league-chips">
            <span class="pill pill-nivel" [class.pill-on]="levelModes().has('base')" [class.pill-inactive]="!levelModes().has('base')" (click)="toggleLevel('base')" title="Nivel 1 hasta el maximo calculado para la liga">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              Base
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span class="pill pill-nivel" [class.pill-on]="levelModes().has('mid')" [class.pill-inactive]="!levelModes().has('mid')" (click)="toggleLevel('mid')" title="Nivel 1 hasta la mitad del nivel maximo (para poder evolucionar y seguir subiendo)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Medio
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
            <span class="pill pill-nivel" [class.pill-on]="levelModes().has('max')" [class.pill-inactive]="!levelModes().has('max')" (click)="toggleLevel('max')" title="Solo el nivel exacto maximo (lv35 tope salvaje para ML)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
              Max
              <svg class="pill-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
          </div>
        </div>
        <div class="config-divider"></div>
        <div class="config-row">
          <div class="group-ivs-card" [class.on]="groupByIvs()" (click)="toggleGroupByIvs()">
            <div class="group-ivs-top">
              <div class="group-ivs-text">
                <div class="group-ivs-title">
                  Agrupar IVs
                  <span class="group-ivs-badge" [class.off]="!groupByIvs()">{{ groupByIvs() ? 'On' : 'Off' }}</span>
                </div>
              </div>
              <div class="toggle-track" [class.on]="groupByIvs()">
                <div class="toggle-thumb"></div>
              </div>
            </div>
            @if (groupByIvs()) {
              <div class="group-ivs-desc">
                Pokemon con los mismos IVs se combinan en un feed. Nivel: <em>minimo compartido</em>.
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Panel: Importar lista batch -->
      <div class="import-panel">
          <div class="import-label">Lista de Pokemon</div>
          <div class="textarea-wrap" style="position:relative;">
            <textarea
              #importTextarea
              class="import-textarea"
              [value]="importText()"
              (input)="onImportInput($any($event.target).value)"
              (blur)="onImportBlur()"
              (focus)="onImportFocus()"
              (keydown)="onImportKeydown($event)"
              placeholder="Venusaur, Charizard, Blastoise&#10;Meganium, Typhlosion, Feraligatr"
            ></textarea>
            @if (importDropdownOpen() && importSuggestions().length > 0) {
              <div class="ac-dropdown">
                @for (dex of importSuggestions(); track dex; let i = $index) {
                  <div
                    class="ac-row"
                    [class.active]="importDropdownIndex() === i"
                    (mousedown)="selectImportSuggestion(dex)"
                  >
                    <span class="ac-name">{{ getName(dex) }}</span>
                    <span class="ac-dex">#{{ dex }}</span>
                  </div>
                }
              </div>
            }
          </div>
          <div class="import-hint">Separar por coma, salto de linea o punto y coma</div>
          <button class="btn-analyze" (click)="parseImportText()" [disabled]="!importText().trim()">
            Analizar lista
          </button>
        </div>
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
        @if (parsedItems().length > 0 && !isBatchLoading()) {
          <div class="import-panel">
            <div class="preview-label">Resultado del analisis</div>
            <div class="import-chain-toggle" (click)="includeChain.set(!includeChain())">
              <div class="chain-cb" [class.chain-cb-on]="includeChain()">{{ includeChain() ? '✓' : '' }}</div>
              <div class="chain-toggle-text">
                <span class="chain-toggle-main">Incluir cadena evolutiva</span>
                <span class="chain-toggle-sub">Agrega evoluciones al feed automaticamente</span>
              </div>
            </div>
            <div class="preview-list">
              @for (item of parsedItems(); track item.raw; let i = $index) {
                @if (item.status === 'ok') {
                  <div class="preview-item ok">
                    <div class="preview-item-row">
                      <span class="preview-icon" style="color:#00e5a0">&#10003;</span>
                      <span class="preview-name">{{ item.raw }}</span>
                      <span class="preview-dex">#{{ item.dex }}</span>
                      @if (item.dex && inventorySvc.ligsOwned(dexPad(item.dex)).length > 0) {
                        <a class="inv-pill" (mousedown)="openInvPopup($event, dexPad(item.dex!))" title="Ver en inventario">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg>
                          <span class="inv-pill-ligas">{{ inventorySvc.ligsOwned(dexPad(item.dex)).join(' ') }}</span>
                          <span class="inv-pill-date">{{ inventorySvc.formatDate(inventorySvc.getEntry(dexPad(item.dex), inventorySvc.ligsOwned(dexPad(item.dex))[0])?.addedAt) }}</span>
                          <span>&#8599;</span>
                        </a>
                      }
                    </div>
                    @if (includeChain() && item.evolutionChain.length > 1) {
                      <div class="evo-chain-row">
                        <span class="evo-chain-label">Cadena</span>
                        @for (dex of item.evolutionChain; track dex) {
                          <span
                            class="evo-chip"
                            [class.evo-chip-on]="item.selectedDexes.includes(dex)"
                            [class.evo-chip-off]="!item.selectedDexes.includes(dex)"
                            (click)="toggleEvoChipDex(i, dex)"
                          >
                            <span class="evo-chip-check">{{ item.selectedDexes.includes(dex) ? '✓' : '' }}</span>
                            {{ getName(dex) }}
                            @if (dex === item.dex) { <span class="evo-chip-you">tu</span> }
                          </span>
                        }
                      </div>
                    }
                  </div>
                } @else if (item.status === 'suggest') {
                  <div class="preview-item warn">
                    <div class="preview-item-row">
                      <span class="preview-icon" style="color:var(--warn)">?</span>
                      <span class="preview-name" style="color:var(--warn)">{{ item.raw }}</span>
                    </div>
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
                    <div class="preview-item-row">
                      <span class="preview-icon" style="color:#ef4444">&#10005;</span>
                      <span class="preview-name" style="color:#ef4444">{{ item.raw }}</span>
                      <span class="preview-err-label">no encontrado</span>
                    </div>
                  </div>
                }
              }
            </div>
            <div class="preview-actions">
              <button class="btn btn-accent" (click)="runBatchImport()" [disabled]="confirmedCount() === 0">
                Importar {{ confirmedCount() }} Pokemon
              </button>
              <button class="btn" (click)="parsedItems.set([]); importText.set(''); includeChain.set(false)">Cancelar</button>
              <span class="preview-summary">
                {{ confirmedCount() }} OK &nbsp;&middot;&nbsp; {{ parsedItems().length - confirmedCount() }} error(es)
              </span>
            </div>
          </div>
        }
        @if (isBatchLoading() && batchProgress().length > 0) {
          <div class="import-panel">
            <div class="progress-panel">
              <div class="progress-header">
                <span class="progress-title">Obteniendo rankings</span>
                <span class="progress-counter">{{ batchDoneCount() }} / {{ batchProgress().length }}</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" [style.width.%]="batchProgress().length ? (batchDoneCount() / batchProgress().length * 100) : 0"></div>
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
                        <span class="league-dot" [class.dot-gl-done]="item.gl === 'done'" [class.dot-spin]="item.gl === 'loading'" [class.dot-wait]="item.gl === 'pending'" [class.dot-err]="item.gl === 'error'">
                          GL {{ item.gl === 'done' ? '&#10003;' : item.gl === 'loading' ? '&#8635;' : item.gl === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}
                        </span>
                      }
                      @if (activeLeagues().has('UL')) {
                        <span class="league-dot" [class.dot-ul-done]="item.ul === 'done'" [class.dot-spin]="item.ul === 'loading'" [class.dot-wait]="item.ul === 'pending'" [class.dot-err]="item.ul === 'error'">
                          UL {{ item.ul === 'done' ? '&#10003;' : item.ul === 'loading' ? '&#8635;' : item.ul === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}
                        </span>
                      }
                      @if (activeLeagues().has('ML')) {
                        <span class="league-dot" [class.dot-ml-done]="item.ml === 'done'" [class.dot-spin]="item.ml === 'loading'" [class.dot-wait]="item.ml === 'pending'" [class.dot-err]="item.ml === 'error'">
                          ML {{ item.ml === 'done' ? '&#10003;' : item.ml === 'loading' ? '&#8635;' : item.ml === 'error' ? '&#10005;' : '&#183;&#183;&#183;' }}
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }

      @if (pendingFeeds().length > 0) {
      <div style="display:flex;flex-direction:column;gap:0">

      <!-- FILA 1: stats tarjetas + acciones -->
      <div class="inv-toolbar-stats">
        <div class="tb-stat-card">
          <span class="tb-stat-num">{{ pendingFeeds().length }}</span>
          <span class="tb-stat-lbl">Feeds</span>
        </div>
        <div class="tb-stat-sep"></div>
        <div class="tb-stat-card gl">
          <span class="tb-stat-num">{{ leagueCount('GL') }}</span>
          <span class="tb-stat-lbl"><span class="tb-stat-dot gl"></span>GL</span>
        </div>
        <div class="tb-stat-card ul">
          <span class="tb-stat-num">{{ leagueCount('UL') }}</span>
          <span class="tb-stat-lbl"><span class="tb-stat-dot ul"></span>UL</span>
        </div>
        <div class="tb-stat-card ml">
          <span class="tb-stat-num">{{ leagueCount('ML') }}</span>
          <span class="tb-stat-lbl"><span class="tb-stat-dot ml"></span>ML</span>
        </div>
        <div class="tb-stat-sep"></div>
        <div class="tb-stat-card" style="border-color:rgba(0,229,160,.25);background:rgba(0,229,160,.05)">
          <span class="tb-stat-num" style="color:var(--accent)">{{ ownedCount() }}</span>
          <span class="tb-stat-lbl">INV</span>
        </div>
        <div class="tb-stat-card" style="border-color:rgba(255,255,255,.08)">
          <span class="tb-stat-num" style="color:var(--muted)">{{ missingCount() }}</span>
          <span class="tb-stat-lbl">N/INV</span>
        </div>
        <div class="tb-stat-card" style="border-color:rgba(251,191,36,.2);background:rgba(251,191,36,.04)">
          <span class="tb-stat-num" style="color:rgba(251,191,36,.9)">{{ perfectIvCount() }}</span>
          <span class="tb-stat-lbl">100 IVS</span>
        </div>
        <div class="tb-stat-sep"></div>
        <div class="inv-toolbar-right">
          <button class="tb-action-btn" (click)="openPaste()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
            Import
          </button>
          <button class="tb-action-btn" [disabled]="pendingFeeds().length === 0" (click)="doExport()">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 11V4M3 7l3-3 3 3M1 3V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
            Export
          </button>
        </div>
      </div>

      <!-- FILA 2: controles grupos full-width -->
      <div class="inv-toolbar">

        <!-- AGRUPAR -->
        <div class="tb-grp">
          <span class="tb-grp-lbl">Agrupar</span>
          <div class="tb-rail">
            <button class="tz-chip" [class.active]="groupBy().has('liga')"  (click)="toggleGroupBy('liga')">Liga</button>
            <button class="tz-chip" [class.active]="groupBy().has('dist')"  (click)="toggleGroupBy('dist')">Dist.</button>
            <button class="tz-chip" [class.active]="groupBy().has('pkmn')"  (click)="toggleGroupBy('pkmn')">Pokemon</button>
            <button class="tz-chip" [class.active]="groupBy().has('nivel')" (click)="toggleGroupBy('nivel')">Nivel</button>
          </div>
        </div>

        <div class="inv-toolbar-divider"></div>

        <!-- ORDENAR -->
        <div class="tb-grp">
          <span class="tb-grp-lbl">Ordenar</span>
          <div class="tb-rail">
            <button class="tz-chip" [class.active]="sortBy() === 'name'" (click)="setSort('name')">Nombre</button>
            <button class="tz-chip" [class.active]="sortBy() === 'rank'" (click)="setSort('rank')">Rank</button>
            <button class="tz-chip" [class.active]="sortBy() === 'km'"   (click)="setSort('km')">KM</button>
            <button class="tz-chip" [class.active]="sortBy() === 'dex'"  (click)="setSort('dex')">Dex</button>
            <button class="tz-chip" [class.active]="sortBy() === 'ivs'"  (click)="setSort('ivs')">IVs</button>
          </div>
        </div>

        <div class="inv-toolbar-divider"></div>

        <!-- FILTRAR -->
        <div class="tb-grp">
          <span class="tb-grp-lbl">Filtrar</span>
          <div class="tb-rail">
            <button class="inv-chip" [class.inv-owned]="filterMode()==='owned'" [class.inv-missing]="filterMode()==='missing'" (click)="cycleInvFilter()">{{ filterMode() === 'owned' ? '+ INV' : filterMode() === 'missing' ? '- INV' : 'INV' }}</button>
            <span class="tb-lg-pill pill-gl" [class.pill-on]="leagueFilter().has('GL')" (click)="toggleLeagueFilter('GL')"><span class="tb-lg-dot"></span>GL</span>
            <span class="tb-lg-pill pill-ul" [class.pill-on]="leagueFilter().has('UL')" (click)="toggleLeagueFilter('UL')"><span class="tb-lg-dot"></span>UL</span>
            <span class="tb-lg-pill pill-ml" [class.pill-on]="leagueFilter().has('ML')" (click)="toggleLeagueFilter('ML')"><span class="tb-lg-dot"></span>ML</span>
          </div>
        </div>

        <div class="inv-toolbar-divider"></div>

        <!-- NOMBRAR -->
        <div class="tb-grp">
          <span class="tb-grp-lbl">Nombrar</span>
          <div class="tb-rail">
            @for (opt of formatOpts; track opt.value) {
              <button class="tz-chip" [class.active]="feedFormat() === opt.value" (click)="feedFormat.set(opt.value)">{{ opt.label }}</button>
            }
          </div>
        </div>

      </div>

      </div>} <!-- /pendingFeeds stats+toolbar -->

      <!-- Header de tabla siempre visible -->
      @if (pendingFeeds().length > 0) {
        <div class="feed-table-header">
          <span class="col-chk"><button class="chk" [class.chk-on]="allFeedsSelected()" (click)="toggleAllFeeds()" title="Seleccionar todos"></button></span>
          <span class="col-drag"></span>
          <span class="col-liga">Liga</span>
          <span class="col-feed">Feed</span>
          <span class="col-evo evo-header" (click)="evoExpanded.set(!evoExpanded())">
            Evo chain <span class="evo-toggle">{{ evoExpanded() ? '[-]' : '[+]' }}</span>
          </span>
          <span class="col-level">Nivel</span>
          <span class="col-ivs">IVs</span>
          <span class="col-inv-hdr">INV</span>
          <span class="col-actions"></span>
        </div>
      }

      <!-- Feeds pendientes -->
      @if (pendingFeeds().length > 0) {
        <div class="manual-pending">

          <!-- Sin agrupamiento: lista flat draggable -->
          @if (groupBy().size === 0) {
            <div
              cdkDropList
              [cdkDropListData]="groupedBlocks()[0].rows"
              (cdkDropListDropped)="onDropItem($event, '__all__')"
              class="feed-list-flat"
            >
              @for (row of groupedBlocks()[0].rows; track row.rowId) {
                @if (row.groupCount) {
                  <div
                    class="manual-feed-row group-parent-row"
                    [class.row-sel]="isGroupSelected(row.groupedFeeds!)"
                    (click)="toggleSelectGroup(row.groupedFeeds!)"
                    cdkDrag
                    [cdkDragData]="row"
                  >
                    <span class="col-chk"><button class="chk" [class.chk-on]="isGroupSelected(row.groupedFeeds!)" (click)="$event.stopPropagation(); toggleSelectGroup(row.groupedFeeds!)" [title]="'Seleccionar grupo (' + row.groupCount + ')'"></button></span>
                    <div class="drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
                      <span></span><span></span><span></span>
                    </div>
                    <span class="manual-badge"
                      [class.badge-gl]="row.feed.league === 'GL'"
                      [class.badge-ul]="row.feed.league === 'UL'"
                      [class.badge-ml]="row.feed.league === 'ML'">
                      {{ row.feed.league }}
                    </span>
                    <span class="manual-feed-name">{{ row.label }}<span class="opt-id"> #{{ row.displayId }}</span></span>
                    <span class="manual-evo-chain">
                      <span class="iv-group-badge" (click)="$event.stopPropagation(); toggleGroupExpand(row.rowId!)">x{{ row.groupCount }} pokemon {{ expandedGroups().has(row.rowId!) ? '▲' : '▼' }}</span>
                    </span>
                    <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? row.feed.feedData.lvmax }}</span>
                    <span class="manual-ivs">{{ row.feed.feedData.minAtk }}/{{ row.feed.feedData.minDef }}/{{ row.feed.feedData.minSta }}</span>
                    <span class="inv-col">
                      @let oc = groupOwnedCount(row.groupedFeeds!);
                      @if (oc === 0) {
                        <span class="inv-col-partial">-- / {{ row.groupCount }}</span>
                      } @else if (oc === row.groupCount) {
                        <span class="inv-col-btn" style="cursor:default;">
                          <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                        </span>
                      } @else {
                        <span class="inv-col-partial">{{ oc }} / {{ row.groupCount }}</span>
                      }
                    </span>
                    <span class="col-actions">
                      <button class="btn-x" (click)="$event.stopPropagation(); removeFeedGroup(row.groupedFeeds!, row.rowId!)" title="Eliminar grupo">&#10006;</button>
                    </span>
                  </div>
                  @if (expandedGroups().has(row.rowId!)) {
                    <div class="group-card-wrap"
                      [class.badge-gl]="row.feed.league === 'GL'"
                      [class.badge-ul]="row.feed.league === 'UL'"
                      [class.badge-ml]="row.feed.league === 'ML'"
                      [class.flash]="flashingGroups().has(row.rowId!)"
                    >
                      @for (gf of row.groupedFeeds!; track gf.dex) {
                        <div class="manual-feed-row child-feed-row" [class.row-sel]="selectedFeeds().has(gf)" (click)="tapFeed(gf)" (touchstart)="startLongPressFeed(gf)" (touchend)="cancelLongPressFeed()" (touchmove)="cancelLongPressFeed()">
                          <span class="col-chk"><button class="chk" [class.chk-on]="selectedFeeds().has(gf)" (click)="$event.stopPropagation(); toggleSelectFeed(gf)" title="Seleccionar"></button></span>
                          <div class="drag-handle" style="opacity:0;pointer-events:none;"><span></span><span></span><span></span></div>
                          <span class="manual-badge"
                            [class.badge-gl]="gf.league === 'GL'"
                            [class.badge-ul]="gf.league === 'UL'"
                            [class.badge-ml]="gf.league === 'ML'">
                            {{ gf.league }}
                          </span>
                          <span class="manual-feed-name">{{ childLabel(gf, row) }}</span>
                          <span class="manual-evo-chain">
                            @for (d of gf.evolutionChain; track d; let last = $last) {
                              <span [class.evo-current]="d === gf.dex">{{ getName(d) }}</span>@if (!last) { <span class="evo-sep"> > </span> }
                            }
                          </span>
                          <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? gf.feedData.lvmax }}</span>
                          <span class="manual-ivs">{{ gf.feedData.minAtk }}/{{ gf.feedData.minDef }}/{{ gf.feedData.minSta }}</span>
                          <span class="inv-col">
                            @if (inventorySvc.isOwned(dexPad(gf.dex), gf.league)) {
                              <a class="inv-col-btn" (click)="openInvPopup($event, dexPad(gf.dex))" title="Ver en inventario">
                                <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                                <span class="inv-col-date">{{ inventorySvc.formatDate(inventorySvc.getEntry(dexPad(gf.dex), gf.league)?.addedAt) }}</span>
                              </a>
                            } @else {
                              <button class="inv-col-add-btn" (click)="$event.stopPropagation(); addFeedToInventory(gf)" title="Agregar al inventario">+ INV</button>
                            }
                          </span>
                          <span class="col-actions">
                            <button class="btn-x" (click)="$event.stopPropagation(); removeChildFeed(gf, row.rowId!, row.groupedFeeds!)" title="Eliminar">&#10006;</button>
                          </span>
                        </div>
                      }
                    </div>
                  }
                } @else {
                  <div
                    class="manual-feed-row"
                    [class.highlight-row]="inventorySvc.isOwned(dexPad(row.feed.dex), row.feed.league)"
                    [class.row-sel]="selectedFeeds().has(row.feed)"
                    (click)="tapFeed(row.feed)"
                    (touchstart)="startLongPressFeed(row.feed)"
                    (touchend)="cancelLongPressFeed()"
                    (touchmove)="cancelLongPressFeed()"
                    cdkDrag
                    [cdkDragData]="row"
                  >
                    <span class="col-chk"><button class="chk" [class.chk-on]="selectedFeeds().has(row.feed)" (click)="$event.stopPropagation(); toggleSelectFeed(row.feed)" title="Seleccionar"></button></span>
                    <div class="drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
                      <span></span><span></span><span></span>
                    </div>
                    <span class="manual-badge"
                      [class.badge-gl]="row.feed.league === 'GL'"
                      [class.badge-ul]="row.feed.league === 'UL'"
                      [class.badge-ml]="row.feed.league === 'ML'">
                      {{ row.feed.league }}
                    </span>
                    <span class="manual-feed-name">{{ row.label }}<span class="opt-id"> #{{ row.displayId }}</span></span>
                    <span class="manual-evo-chain">
                      @for (d of row.feed.evolutionChain; track d; let last = $last) {
                        <span [class.evo-current]="d === row.feed.dex">{{ getName(d) }}</span>@if (!last) { <span class="evo-sep"> > </span> }
                      }
                    </span>
                    <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? row.feed.feedData.lvmax }}</span>
                    <span class="manual-ivs">{{ row.feed.feedData.minAtk }}/{{ row.feed.feedData.minDef }}/{{ row.feed.feedData.minSta }}</span>
                    <span class="inv-col">
                      @if (inventorySvc.isOwned(dexPad(row.feed.dex), row.feed.league)) {
                        <a class="inv-col-btn" (click)="openInvPopup($event, dexPad(row.feed.dex))" title="Ver en inventario">
                          <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                          <span class="inv-col-date">{{ inventorySvc.formatDate(inventorySvc.getEntry(dexPad(row.feed.dex), row.feed.league)?.addedAt) }}</span>
                        </a>
                      } @else {
                        <button class="inv-col-add-btn" (click)="$event.stopPropagation(); addFeedToInventory(row.feed)" title="Agregar al inventario">+ INV</button>
                      }
                    </span>
                    <span class="col-actions">
                      <button class="manual-detail-btn" (click)="$event.stopPropagation(); openDetail(row)" title="Ver detalle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
                      <button class="btn-x" (click)="$event.stopPropagation(); removeFeed(row.feed)" title="Eliminar">&#10006;</button>
                    </span>
                  </div>
                }
              }
            </div>
          }

          <!-- Con agrupamiento: drop list por grupo + drop list de grupos -->

          @if (groupBy().size > 0) {
            <div
              cdkDropList
              [cdkDropListData]="groupedBlocks()"
              (cdkDropListDropped)="onDropGroup($event)"
              class="groups-container"
            >
              @for (block of groupedBlocks(); track block.key) {
                <div cdkDrag [cdkDragData]="block" class="group-block-wrap">

                  @if (block.label) {
                    <div class="group-header" [class]="'group-header ' + groupBgClass(block)" (click)="toggleCollapse(block.key)">
                      <div class="group-drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
                        <span></span><span></span><span></span>
                      </div>
                      <span class="group-header-label">{{ block.label }}</span>
                      <div class="group-header-meta">
                        <span class="group-count">{{ block.rows.length }} item{{ block.rows.length !== 1 ? 's' : '' }}</span>
                        <span class="group-chevron" [class.collapsed]="isCollapsed(block.key)">&#9660;</span>
                      </div>
                    </div>
                    <ng-template cdkDragPreview>
                      <div class="group-preview">{{ block.label }} ({{ block.rows.length }} items)</div>
                    </ng-template>
                  }

                  @if (!isCollapsed(block.key)) {
                    <div
                      cdkDropList
                      [cdkDropListData]="block.rows"
                      (cdkDropListDropped)="onDropItem($event, block.key)"
                      [class]="'group-inner-list ' + groupPipClass(block)"
                    >
                      @for (row of block.rows; track row.rowId) {
                        @if (row.groupCount) {
                          <div
                            class="manual-feed-row group-parent-row"
                            [class.row-sel]="isGroupSelected(row.groupedFeeds!)"
                            (click)="toggleSelectGroup(row.groupedFeeds!)"
                            cdkDrag
                            [cdkDragData]="row"
                          >
                            <span class="col-chk"><button class="chk" [class.chk-on]="isGroupSelected(row.groupedFeeds!)" (click)="$event.stopPropagation(); toggleSelectGroup(row.groupedFeeds!)" [title]="'Seleccionar grupo (' + row.groupCount + ')'"></button></span>
                            <div class="drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
                              <span></span><span></span><span></span>
                            </div>
                            <span class="manual-badge"
                              [class.badge-gl]="row.feed.league === 'GL'"
                              [class.badge-ul]="row.feed.league === 'UL'"
                              [class.badge-ml]="row.feed.league === 'ML'">
                              {{ row.feed.league }}
                            </span>
                            <span class="manual-feed-name">{{ row.label }}<span class="opt-id"> #{{ row.displayId }}</span></span>
                            <span class="manual-evo-chain">
                              <span class="iv-group-badge" (click)="$event.stopPropagation(); toggleGroupExpand(row.rowId!)">x{{ row.groupCount }} pokemon {{ expandedGroups().has(row.rowId!) ? '▲' : '▼' }}</span>
                            </span>
                            <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? row.feed.feedData.lvmax }}</span>
                            <span class="manual-ivs">{{ row.feed.feedData.minAtk }}/{{ row.feed.feedData.minDef }}/{{ row.feed.feedData.minSta }}</span>
                            <span class="inv-col">
                              @let oc = groupOwnedCount(row.groupedFeeds!);
                              @if (oc === 0) {
                                <span class="inv-col-partial">-- / {{ row.groupCount }}</span>
                              } @else if (oc === row.groupCount) {
                                <span class="inv-col-btn" style="cursor:default;">
                                  <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                                </span>
                              } @else {
                                <span class="inv-col-partial">{{ oc }} / {{ row.groupCount }}</span>
                              }
                            </span>
                            <span class="col-actions">
                              <button class="btn-x" (click)="$event.stopPropagation(); removeFeedGroup(row.groupedFeeds!, row.rowId!)" title="Eliminar grupo">&#10006;</button>
                            </span>
                          </div>
                          @if (expandedGroups().has(row.rowId!)) {
                            <div class="group-card-wrap"
                              [class.badge-gl]="row.feed.league === 'GL'"
                              [class.badge-ul]="row.feed.league === 'UL'"
                              [class.badge-ml]="row.feed.league === 'ML'"
                              [class.flash]="flashingGroups().has(row.rowId!)"
                            >
                              @for (gf of row.groupedFeeds!; track gf.dex) {
                                <div class="manual-feed-row child-feed-row" [class.row-sel]="selectedFeeds().has(gf)" (click)="tapFeed(gf)" (touchstart)="startLongPressFeed(gf)" (touchend)="cancelLongPressFeed()" (touchmove)="cancelLongPressFeed()">
                                  <span class="col-chk"><button class="chk" [class.chk-on]="selectedFeeds().has(gf)" (click)="$event.stopPropagation(); toggleSelectFeed(gf)" title="Seleccionar"></button></span>
                                  <div class="drag-handle" style="opacity:0;pointer-events:none;"><span></span><span></span><span></span></div>
                                  <span class="manual-badge"
                                    [class.badge-gl]="gf.league === 'GL'"
                                    [class.badge-ul]="gf.league === 'UL'"
                                    [class.badge-ml]="gf.league === 'ML'">
                                    {{ gf.league }}
                                  </span>
                                  <span class="manual-feed-name">{{ childLabel(gf, row) }}</span>
                                  <span class="manual-evo-chain">
                                    @for (d of gf.evolutionChain; track d; let last = $last) {
                                      <span [class.evo-current]="d === gf.dex">{{ getName(d) }}</span>@if (!last) { <span class="evo-sep"> > </span> }
                                    }
                                  </span>
                                  <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? gf.feedData.lvmax }}</span>
                                  <span class="manual-ivs">{{ gf.feedData.minAtk }}/{{ gf.feedData.minDef }}/{{ gf.feedData.minSta }}</span>
                                  <span class="inv-col">
                                    @if (inventorySvc.isOwned(dexPad(gf.dex), gf.league)) {
                                      <a class="inv-col-btn" (click)="openInvPopup($event, dexPad(gf.dex))" title="Ver en inventario">
                                        <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                                        <span class="inv-col-date">{{ inventorySvc.formatDate(inventorySvc.getEntry(dexPad(gf.dex), gf.league)?.addedAt) }}</span>
                                      </a>
                                    } @else {
                                      <button class="inv-col-add-btn" (click)="$event.stopPropagation(); addFeedToInventory(gf)" title="Agregar al inventario">+ INV</button>
                                    }
                                  </span>
                                  <span class="col-actions">
                                    <button class="btn-x" (click)="$event.stopPropagation(); removeChildFeed(gf, row.rowId!, row.groupedFeeds!)" title="Eliminar">&#10006;</button>
                                  </span>
                                </div>
                              }
                            </div>
                          }
                        } @else {
                          <div
                            class="manual-feed-row"
                            [class.highlight-row]="inventorySvc.isOwned(dexPad(row.feed.dex), row.feed.league)"
                            [class.row-sel]="selectedFeeds().has(row.feed)"
                            (click)="toggleSelectFeed(row.feed)"
                            cdkDrag
                            [cdkDragData]="row"
                          >
                            <span class="col-chk"><button class="chk" [class.chk-on]="selectedFeeds().has(row.feed)" (click)="$event.stopPropagation(); toggleSelectFeed(row.feed)" title="Seleccionar"></button></span>
                            <div class="drag-handle" cdkDragHandle (click)="$event.stopPropagation()">
                              <span></span><span></span><span></span>
                            </div>
                            <span class="manual-badge"
                              [class.badge-gl]="row.feed.league === 'GL'"
                              [class.badge-ul]="row.feed.league === 'UL'"
                              [class.badge-ml]="row.feed.league === 'ML'">
                              {{ row.feed.league }}
                            </span>
                            <span class="manual-feed-name">{{ row.label }}<span class="opt-id"> #{{ row.displayId }}</span></span>
                            <span class="manual-evo-chain">
                              @for (d of row.feed.evolutionChain; track d; let last = $last) {
                                <span [class.evo-current]="d === row.feed.dex">{{ getName(d) }}</span>@if (!last) { <span class="evo-sep"> > </span> }
                              }
                            </span>
                            <span class="col-level">{{ row.levelMin ?? 1 }}-{{ row.lvmax ?? row.feed.feedData.lvmax }}</span>
                            <span class="manual-ivs">{{ row.feed.feedData.minAtk }}/{{ row.feed.feedData.minDef }}/{{ row.feed.feedData.minSta }}</span>
                            <span class="inv-col">
                              @if (inventorySvc.isOwned(dexPad(row.feed.dex), row.feed.league)) {
                                <a class="inv-col-btn" (click)="openInvPopup($event, dexPad(row.feed.dex))" title="Ver en inventario">
                                  <span class="inv-col-label"><svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="10" height="8" rx="1.5"/><path d="M4 3V2a2 2 0 014 0v1"/><path d="M4 7h4M6 5.5v3"/></svg> INV</span>
                                  <span class="inv-col-date">{{ inventorySvc.formatDate(inventorySvc.getEntry(dexPad(row.feed.dex), row.feed.league)?.addedAt) }}</span>
                                </a>
                              } @else {
                                <button class="inv-col-add-btn" (click)="$event.stopPropagation(); addFeedToInventory(row.feed)" title="Agregar al inventario">+ INV</button>
                              }
                            </span>
                            <span class="col-actions">
                              <button class="manual-detail-btn" (click)="$event.stopPropagation(); openDetail(row)" title="Ver detalle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
                              <button class="btn-x" (click)="$event.stopPropagation(); removeFeed(row.feed)" title="Eliminar">&#10006;</button>
                            </span>
                          </div>
                        }
                      }
                    </div>
                  }

                </div>
              }
            </div>
          }
        </div>
      } @else if (!isLoading()) {
        <div class="manual-empty">
          <div style="font-size:28px;opacity:0.4;margin-bottom:8px">&#9776;</div>
          <div>Busca un Pokemon para generar sus feeds GL y UL</div>
        </div>
      }

      <!-- Actions -->
      <div class="manual-actions" style="margin-top:8px">
        @if (pendingFeeds().length > 0) {
          <span class="bm-footer-count">{{ totalExpanded }} feeds listos</span>
          @if (selectedFeeds().size > 0) {
            <button class="btn btn-danger" (click)="deleteSelectedFeeds()">Eliminar ({{ selectedFeeds().size }})</button>
          }
          <button class="btn" (click)="clearList()">Limpiar lista</button>
          <button class="btn btn-accent bm-add-btn" (click)="addToFeeds()">Agregar a Feeds</button>
        }
      </div>

    </div>

    <!-- Modal Import JSON -->
    <app-modal [open]="pasteOpen()" title="Importar JSON - Busqueda Manual" (closed)="pasteOpen.set(false)">
      <label>Pega tu JSON aqui (array de ManualFeed)</label>
      <textarea [(ngModel)]="pasteText" rows="10" placeholder="[...]" style="font-family:var(--mono);font-size:12px;margin-top:6px"></textarea>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="doPaste(false)">Reemplazar</button>
        <button class="btn" (click)="doPaste(true)">Agregar</button>
        <button class="btn" (click)="pasteOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <!-- Modal detalle inventario -->
    @if (invDetailDex()) {
      <div class="detail-overlay" (click)="closeInvPopup()">
        <div class="detail-modal inv-detail-modal" (click)="$event.stopPropagation()">
          <div class="detail-header">
            <span class="detail-title">#{{ invDetailDex() }} {{ inventorySvc.getEntry(invDetailDex()!, invDetailLiga())?.name ?? '' }}</span>
            <button class="detail-close" (click)="closeInvPopup()">&#10005;</button>
          </div>
          <!-- Chips de liga -->
          <div class="inv-liga-chips">
            @for (liga of inventorySvc.ligsOwned(invDetailDex()!); track liga) {
              <button class="inv-liga-chip"
                [class.active]="invDetailLiga() === liga"
                [class.liga-gl]="liga === 'GL'"
                [class.liga-ul]="liga === 'UL'"
                [class.liga-ml]="liga === 'ML'"
                (click)="invDetailLiga.set(liga)">
                {{ liga }}
                @if (inventorySvc.getEntry(invDetailDex()!, liga)?.rank) {
                  <span class="inv-chip-rank">#{{ inventorySvc.getEntry(invDetailDex()!, liga)!.rank }}</span>
                }
              </button>
            }
          </div>
          <!-- Datos de la liga seleccionada -->
          @if (invEntry(); as e) {
            <div class="detail-body">
              <div class="detail-row">
                <span class="detail-lbl">IVs</span>
                <span class="detail-val">{{ e.atkIV ?? '--' }} / {{ e.defIV ?? '--' }} / {{ e.hpIV ?? '--' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">CP</span>
                <span class="detail-val">{{ e.cp ?? '--' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">Nivel</span>
                <span class="detail-val">{{ e.level ?? '--' }}</span>
              </div>
              @if (e.evolutionChain && e.evolutionChain.length > 0) {
                <div class="detail-row" style="align-items:flex-start;">
                  <span class="detail-lbl">Cadena</span>
                  <span class="evo-chain">
                    @for (dex of e.evolutionChain; track dex; let last = $last) {
                      <span class="evo-chip" [class.current]="dex === +invDetailDex()!">{{ dexName(dex) }}</span>
                      @if (!last) { <span class="evo-sep">›</span> }
                    }
                  </span>
                </div>
              }
              <div class="detail-row">
                <span class="detail-lbl">Agregado</span>
                <span class="detail-val">{{ e.addedAt ? inventorySvc.formatDate(e.addedAt) : '--' }}</span>
              </div>
            </div>
          }
          <div class="inv-detail-footer">
            <button class="btn btn-sm btn-accent" (click)="goToInventoryTab()">Ver en inventario &rarr;</button>
          </div>
        </div>
      </div>
    }

    <!-- Modal detalle feed -->
    @if (detailFeed()) {
      <div class="detail-overlay" (click)="detailFeed.set(null)">
        <div class="detail-modal" (click)="$event.stopPropagation()">
          <div class="detail-header">
            <span class="detail-title">{{ detailFeed()!.feedData.name }}</span>
            <span class="manual-badge"
              [class.badge-gl]="detailFeed()!.league === 'GL'"
              [class.badge-ul]="detailFeed()!.league === 'UL'"
              [class.badge-ml]="detailFeed()!.league === 'ML'">
              {{ detailFeed()!.league }}
            </span>
            <button class="detail-close" (click)="detailFeed.set(null)">&#10005;</button>
          </div>
          <div class="detail-body">
            <div class="detail-row" style="align-items:flex-start;">
              <span class="detail-lbl">Pokemon</span>
              <span class="evo-chain">
                @for (dex of detailFeed()!.evolutionChain; track dex; let last = $last) {
                  <span class="evo-chip" [class.current]="dex === detailFeed()!.dex">{{ dexName(dex) }}</span>
                  @if (!last) { <span class="evo-sep">›</span> }
                }
              </span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">Rank #</span>
              <span class="detail-val">{{ detailFeed()!.rank }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">Nivel</span>
              <span class="detail-val">{{ detailLevel()!.level }} &rarr; {{ detailLevel()!.lvmax >= 36 ? '35+' : detailLevel()!.lvmax }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">ATK min</span>
              <span class="detail-val">{{ detailFeed()!.feedData.minAtk }} / {{ detailFeed()!.feedData.maxAtk }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">DEF min</span>
              <span class="detail-val">{{ detailFeed()!.feedData.minDef }} / {{ detailFeed()!.feedData.maxDef }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">STA min</span>
              <span class="detail-val">{{ detailFeed()!.feedData.minSta }} / {{ detailFeed()!.feedData.maxSta }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">Notif</span>
              <span class="detail-val">{{ detailFeed()!.feedData.notif ? 'Si' : 'No' }}</span>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ManualSearchComponent implements AfterViewInit {
  @Output() openInventoryTab = new EventEmitter<string>();

  private readonly manualSearch = inject(PvpManualSearchService);
  private readonly levels = inject(PvpLevelService);
  private readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  readonly inventorySvc = inject(PvpInventoryService);
  private readonly router = inject(Router);

  @ViewChild('importTextarea') importTextareaRef?: ElementRef<HTMLTextAreaElement>;

  feedFormat = signal<FeedFormat>('full');
  readonly formatOpts: { value: FeedFormat; label: string }[] = [
    { value: 'short', label: 'Corto' },
    { value: 'rank',  label: 'Con rank' },
    { value: 'km',    label: 'Con km' },
    { value: 'full',  label: 'Completo' },
  ];
  private feedCounter = 1;

  query = signal('');
  isLoading = signal(false);
  pendingFeeds = signal<ManualFeed[]>([]);
  activeLeagues = signal<Set<'GL' | 'UL' | 'ML'>>(new Set(['GL', 'UL', 'ML']));
  readonly leagueOptions: ('GL' | 'UL' | 'ML')[] = ['GL', 'UL', 'ML'];
  selectedDistances = signal<number[]>([0]);
  readonly distanceOptions = [0, 5, 10, 50, 100];
  filterMode = signal<'all' | 'owned' | 'missing'>('all');
  leagueFilter = signal<Set<string>>(new Set());
  selectedFeeds = signal<Set<ManualFeed>>(new Set());

  private _lpTimer: any = null;
  private _lpFired = false;

  startLongPressFeed(feed: ManualFeed) {
    this._lpFired = false;
    this._lpTimer = setTimeout(() => {
      this._lpFired = true;
      this.toggleSelectFeed(feed);
    }, 500);
  }

  cancelLongPressFeed() {
    if (this._lpTimer) { clearTimeout(this._lpTimer); this._lpTimer = null; }
  }

  tapFeed(feed: ManualFeed) {
    if (this._lpFired) { this._lpFired = false; return; }
    this.toggleSelectFeed(feed);
  }

  toggleSelectFeed(feed: ManualFeed) {
    const s = new Set(this.selectedFeeds());
    s.has(feed) ? s.delete(feed) : s.add(feed);
    this.selectedFeeds.set(s);
  }

  allFeedsSelected(): boolean {
    const feeds = this.pendingFeeds();
    return feeds.length > 0 && feeds.every(f => this.selectedFeeds().has(f));
  }

  toggleAllFeeds() {
    if (this.allFeedsSelected()) {
      this.selectedFeeds.set(new Set());
    } else {
      this.selectedFeeds.set(new Set(this.pendingFeeds()));
    }
  }

  isGroupSelected(feeds: ManualFeed[]): boolean {
    return feeds.length > 0 && feeds.every(f => this.selectedFeeds().has(f));
  }

  toggleSelectGroup(feeds: ManualFeed[]) {
    const s = new Set(this.selectedFeeds());
    const allSel = feeds.every(f => s.has(f));
    if (allSel) { feeds.forEach(f => s.delete(f)); }
    else { feeds.forEach(f => s.add(f)); }
    this.selectedFeeds.set(s);
  }

  deleteSelectedFeeds() {
    const sel = this.selectedFeeds();
    if (!sel.size) return;
    const snapshot = [...sel];
    this.pendingFeeds.update(prev => prev.filter(f => !sel.has(f)));
    this.selectedFeeds.set(new Set());
    this.notif.showDelete(
      { name: `${snapshot.length} feed(s)`, league: '' },
      () => { this.pendingFeeds.update(prev => [...prev, ...snapshot]); }
    );
  }

  readonly hasSelection = computed(() => this.selectedFeeds().size > 0);

  readonly filteredFeeds = computed(() => {
    const mode = this.filterMode();
    const lf = this.leagueFilter();
    let feeds = this.pendingFeeds();
    if (lf.size > 0) feeds = feeds.filter(f => lf.has(f.league));
    if (mode === 'all') return feeds;
    return feeds.filter(f => {
      const owned = this.inventorySvc.isOwned(this.dexPad(f.dex), f.league);
      return mode === 'owned' ? owned : !owned;
    });
  });

  readonly ownedCount = computed(() =>
    this.pendingFeeds().filter(f => this.inventorySvc.isOwned(this.dexPad(f.dex), f.league)).length
  );

  readonly missingCount = computed(() =>
    this.pendingFeeds().filter(f => !this.inventorySvc.isOwned(this.dexPad(f.dex), f.league)).length
  );

  readonly perfectIvCount = computed(() =>
    this.pendingFeeds().filter(f => f.feedData.minAtk === 15 && f.feedData.minDef === 15 && f.feedData.minSta === 15).length
  );

  leagueCount(league: 'GL' | 'UL' | 'ML'): number {
    return this.pendingFeeds().filter(f => f.league === league).length;
  }

  private preserveScroll(fn: () => void): void {
    const el = document.querySelector('.main') as HTMLElement | null;
    const top = el?.scrollTop ?? 0;
    fn();
    setTimeout(() => { if (el) el.scrollTop = top; }, 0);
  }

  cycleInvFilter(): void {
    this.preserveScroll(() => {
      const cur = this.filterMode();
      this.filterMode.set(cur === 'all' ? 'owned' : cur === 'owned' ? 'missing' : 'all');
    });
  }

  toggleLeagueFilter(league: string): void {
    this.preserveScroll(() => {
      const s = new Set(this.leagueFilter());
      s.has(league) ? s.delete(league) : s.add(league);
      this.leagueFilter.set(s);
    });
  }


  importText = signal('');
  importDropdownOpen = signal(false);
  importDropdownIndex = signal(-1);

  readonly importActiveToken = computed(() => {
    const parts = this.importText().split(/[,;\n]/);
    return parts[parts.length - 1].trim();
  });

  readonly importSuggestions = computed(() => {
    const token = this.importActiveToken();
    if (token.length < 2) return [];
    return searchPokemon(token).slice(0, 8);
  });

  parsedItems = signal<ParsedItem[]>([]);
  batchProgress = signal<BatchItemState[]>([]);
  isBatchLoading = signal(false);
  isAnalyzing = signal(false);
  includeChain = signal(false);
  detailFeed = signal<ManualFeed | null>(null);
  detailLevel = signal<{ level: number; lvmax: number } | null>(null);
  invDetailDex = signal<string | null>(null);
  invDetailLiga = signal<Liga>('GL');
  expandedGroups = signal<Set<string>>(new Set());

  toggleGroupExpand(rowId: string) {
    const s = new Set(this.expandedGroups());
    s.has(rowId) ? s.delete(rowId) : s.add(rowId);
    this.expandedGroups.set(s);
  }

  groupOwnedCount(feeds: ManualFeed[]): number {
    return feeds.filter(f => this.inventorySvc.isOwned(this.dexPad(f.dex), f.league)).length;
  }

  childLabel(gf: ManualFeed, row: FeedRow): string {
    const fmt = this.feedFormat();
    const n = NIVEL_SUFFIX[row.levelMode!];
    const suffix = fmt === 'full' || fmt === 'km' ? `/${n}` : ` - ${n}`;
    return applyFormat(gf.pokemonName, gf.league, gf.rank, row.dist, fmt) + suffix;
  }

  ngAfterViewInit() {
    setTimeout(() => this.importTextareaRef?.nativeElement.focus(), 0);
  }

  onImportInput(val: string) {
    this.importText.set(val);
    this.importDropdownOpen.set(true);
    this.importDropdownIndex.set(-1);
  }

  onImportBlur() {
    setTimeout(() => {
      this.importDropdownOpen.set(false);
      this.importDropdownIndex.set(-1);
    }, 150);
  }

  onImportFocus() {
    if (this.importActiveToken().length >= 2) this.importDropdownOpen.set(true);
  }

  onImportKeydown(event: KeyboardEvent) {
    const results = this.importSuggestions();
    if (!this.importDropdownOpen() || results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.importDropdownIndex.set(Math.min(this.importDropdownIndex() + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.importDropdownIndex.set(Math.max(this.importDropdownIndex() - 1, -1));
    } else if ((event.key === 'Enter' || event.key === 'Tab') && this.importDropdownIndex() >= 0) {
      event.preventDefault();
      this.selectImportSuggestion(results[this.importDropdownIndex()]);
    } else if (event.key === 'Escape') {
      this.importDropdownOpen.set(false);
    }
  }

  selectImportSuggestion(dex: number) {
    const name = this.getName(dex);
    const current = this.importText();
    const segments = current.split(/([,;\n])/);
    segments[segments.length - 1] = name;
    const next = segments.join('') + ', ';
    this.importText.set(next);
    this.importDropdownOpen.set(false);
    this.importDropdownIndex.set(-1);
    setTimeout(() => {
      const el = this.importTextareaRef?.nativeElement;
      if (el) { el.selectionStart = el.selectionEnd = next.length; el.focus(); }
    }, 0);
  }

  openDetail(row: FeedRow) {
    this.detailFeed.set(row.feed);
    this.detailLevel.set({ level: row.levelMin ?? 1, lvmax: row.lvmax ?? row.feed.feedData.lvmax });
  }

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

    const parsed = unique.map(raw => {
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
    });

    // Cargar cadenas evolutivas en paralelo solo para items ok
    const [chainResults] = await Promise.all([
      Promise.all(parsed.map(item =>
        item.status === 'ok'
          ? this.levels.getEvolutionChainDexes(item.raw.toLowerCase()).catch(() => [] as number[])
          : Promise.resolve([] as number[])
      )),
      new Promise(r => setTimeout(r, 600)),
    ]);

    const items: ParsedItem[] = parsed.map((item, i) => {
      const chain = chainResults[i];
      // base = index 0, resto = evoluciones; seleccionados por default: todos excepto el base
      const selectedDexes = chain.length > 1 ? chain.slice(1) : chain;
      return { ...item, evolutionChain: chain, selectedDexes };
    });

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

  toggleEvoChipDex(itemIndex: number, dex: number): void {
    this.parsedItems.update(items => {
      const copy = [...items];
      const item = copy[itemIndex];
      const cur = item.selectedDexes;
      copy[itemIndex] = {
        ...item,
        selectedDexes: cur.includes(dex) ? cur.filter(d => d !== dex) : [...cur, dex],
      };
      return copy;
    });
  }

  readonly confirmedCount = computed(() => {
    const confirmed = this.parsedItems().filter(i => i.status !== 'notfound');
    if (!this.includeChain()) return confirmed.length;
    return confirmed.reduce((s, i) => s + (i.selectedDexes?.length ?? 1), 0);
  });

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

    await this.manualSearch.warmupCache(this.activeLeagues());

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

        const selectedDexes = this.includeChain()
          ? item.selectedDexes
          : [item.selectedDex!];
        const [feeds] = await Promise.all([
          this.manualSearch.searchPokemonForFeeds(name, item.selectedDex!, leagues, selectedDexes),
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

  levelModes = signal<Set<'base' | 'mid' | 'max'>>(new Set(['base']));
  groupByIvs = signal(localStorage.getItem('pvp_groupByIvs') !== 'false');
  evoExpanded = signal(true);

  dexName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `#${dex}`;
  }

  evoChainNames(chain: number[]): string {
    return chain.map(d => POKEMON_NAMES[d - 1] ?? `#${d}`).join(' > ');
  }

  toggleGroupByIvs() {
    const next = !this.groupByIvs();
    this.groupByIvs.set(next);
    localStorage.setItem('pvp_groupByIvs', String(next));
  }

  toggleLevel(mode: 'base' | 'mid' | 'max') {
    const s = new Set(this.levelModes());
    s.has(mode) ? s.delete(mode) : s.add(mode);
    if (s.size === 0) s.add('base'); // al menos uno activo
    this.levelModes.set(s);
  }

  groupBy = signal<Set<GroupCriterion>>(new Set());
  collapsedGroups = signal<Set<string>>(new Set());
  groupOrder = signal<string[]>([]);
  ivGroupOrder = signal<string[]>([]);
  sortBy = signal<SortField>('none');
  sortDir = signal<'asc' | 'desc'>('asc');

  setSort(field: SortField) {
    if (this.sortBy() === field) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(field);
      this.sortDir.set('asc');
    }
  }

  private sortRows(rows: GroupBlock['rows'], field: SortField, dir: 1 | -1): GroupBlock['rows'] {
    if (field === 'none') return rows;
    return [...rows].sort((a, b) => {
      let cmp = 0;
      if (field === 'name') cmp = a.feed.pokemonName.localeCompare(b.feed.pokemonName);
      else if (field === 'rank') cmp = a.feed.rank - b.feed.rank;
      else if (field === 'km') cmp = a.dist - b.dist;
      else if (field === 'ivs') {
        cmp = a.feed.feedData.minAtk - b.feed.feedData.minAtk;
        if (cmp === 0) cmp = a.feed.feedData.minDef - b.feed.feedData.minDef;
        if (cmp === 0) cmp = a.feed.feedData.minSta - b.feed.feedData.minSta;
      }
      else cmp = a.feed.dex - b.feed.dex;
      return cmp * dir;
    });
  }

  readonly groupedBlocks = computed((): GroupBlock[] => {
    const feeds = this.filteredFeeds();
    const distances = this.selectedDistances().length ? this.selectedDistances() : [0];
    const criteria = this.groupBy();
    const field = this.sortBy();
    const dir: 1 | -1 = this.sortDir() === 'asc' ? 1 : -1;
    const doIvGroup = this.groupByIvs();
    const modes = this.levelModes();
    const levelList = (['base', 'mid', 'max'] as NivelModeService[]).filter(m => modes.has(m));

    const getLevel = (opt: number, mode: NivelModeService, league: string) => {
      const cap = league === 'ML' ? Math.min(opt, 35) : opt;
      if (mode === 'base') return { level: 1, lvmax: cap };
      if (mode === 'mid')  return { level: Math.min(Math.ceil(cap / 2), 35), lvmax: cap };
      return { level: Math.min(cap, 35), lvmax: cap };
    };

    const fmt = this.feedFormat();
    const prefixMap = discriminantPrefixes(feeds.map(f => f.pokemonName));

    const distSuffix = (dist: number, mode: NivelModeService): string => {
      const d = dist === 0 ? 'U' : dist + 'k';
      const n = NIVEL_SUFFIX[mode];
      if (fmt === 'full') return `/${n}`;
      if (fmt === 'km')   return `/${n}`;
      return ` - ${n}`;
    };

    const makeName = (name: string, league: string, rank: number, dist: number, mode: NivelModeService): string =>
      applyFormat(name, league, rank, dist, fmt, prefixMap.get(name)) + distSuffix(dist, mode);

    const makeGroupName = (count: number, league: string, topRank: number, dist: number, mode: NivelModeService): string =>
      applyFormatGrouped(count, league, topRank, dist, fmt) + distSuffix(dist, mode);

    const stableId = (parts: (string | number)[]): string => parts.join('|');

    let rows: FeedRow[] = [];
    for (const f of feeds) {
      for (const dist of distances) {
        for (const mode of levelList) {
          const { level: lvMin, lvmax: lvMax } = getLevel(f.feedData.lvmax, mode, f.league);
          const id = stableId([f.dex, f.league, dist, mode]);
          rows.push({
            feed: f, dist,
            label: makeName(f.pokemonName, f.league, f.rank, dist, mode),
            rowId: id,
            levelMode: mode, lvmax: lvMax, levelMin: lvMin,
          });
        }
      }
    }

    if (doIvGroup) {
      const ivMap = new Map<string, FeedRow[]>();
      const newKeys: string[] = [];
      for (const row of rows) {
        const k = `${row.feed.league}|${row.dist}|${row.levelMode}|${row.feed.feedData.minAtk}|${row.feed.feedData.minDef}|${row.feed.feedData.minSta}`;
        if (!ivMap.has(k)) newKeys.push(k);
        const g = ivMap.get(k) ?? [];
        g.push(row);
        ivMap.set(k, g);
      }
      const prevOrder = untracked(() => this.ivGroupOrder());
      const stableOrder = [
        ...prevOrder.filter(k => ivMap.has(k)),
        ...newKeys.filter(k => !prevOrder.includes(k)),
      ];
      rows = stableOrder.map(k => ivMap.get(k)!).map(g => {
        const rep = g[0];
        const topRank = Math.min(...g.map(r => r.feed.rank));
        const isGroup = g.length > 1;
        const id = stableId([rep.feed.league, rep.dist, rep.levelMode!, rep.feed.feedData.minAtk, rep.feed.feedData.minDef, rep.feed.feedData.minSta]);
        const baseName = isGroup
          ? makeGroupName(g.length, rep.feed.league, topRank, rep.dist, rep.levelMode!)
          : makeName(rep.feed.pokemonName, rep.feed.league, rep.feed.rank, rep.dist, rep.levelMode!);
        const minLvmax = Math.min(...g.map(r => r.lvmax ?? 50));
        const minLevelMin = Math.min(...g.map(r => r.levelMin ?? 1));
        return {
          feed: rep.feed,
          dist: rep.dist,
          levelMode: rep.levelMode,
          lvmax: isGroup ? minLvmax : rep.lvmax,
          levelMin: isGroup ? minLevelMin : rep.levelMin,
          label: baseName,
          rowId: id,
          groupCount: isGroup ? g.length : undefined,
          groupedFeeds: isGroup ? g.map(r => r.feed) : undefined,
        };
      });
    }

    rows.forEach((r, i) => { r.displayId = String(i + 1).padStart(2, '0'); });

    if (criteria.size === 0) {
      return [{ key: '__all__', label: '', rows: this.sortRows(rows, field, dir) }];
    }

    const map = new Map<string, { label: string; rows: GroupBlock['rows'] }>();
    for (const row of rows) {
      const parts: string[] = [];
      if (criteria.has('liga')) parts.push(row.feed.league);
      if (criteria.has('dist')) parts.push(row.dist === 0 ? 'Unlimited' : `${row.dist}km`);
      if (criteria.has('pkmn')) parts.push(row.feed.pokemonName);
      if (criteria.has('nivel')) parts.push(NIVEL_SUFFIX[row.levelMode!] ?? '');
      const key = parts.join('|');
      const label = parts.join(' / ');
      const existing = map.get(key);
      if (existing) existing.rows.push(row);
      else map.set(key, { label, rows: [row] });
    }

    const blocks = Array.from(map.entries()).map(([key, v]) => ({ key, label: v.label, rows: this.sortRows(v.rows, field, dir) }));
    const order = this.groupOrder();
    if (order.length === 0) return blocks;
    const indexed = new Map(blocks.map(b => [b.key, b]));
    const sorted: GroupBlock[] = [];
    for (const k of order) { const b = indexed.get(k); if (b) sorted.push(b); }
    for (const b of blocks) { if (!sorted.includes(b)) sorted.push(b); }
    return sorted;
  });

  get totalExpanded(): number {
    return this.groupedBlocks().reduce((s, b) => s + b.rows.length, 0);
  }

  toggleGroupBy(c: GroupCriterion) {
    const s = new Set(this.groupBy());
    s.has(c) ? s.delete(c) : s.add(c);
    this.groupBy.set(s);
    this.collapsedGroups.set(new Set());
    this.groupOrder.set([]);
  }

  toggleCollapse(key: string) {
    const s = new Set(this.collapsedGroups());
    s.has(key) ? s.delete(key) : s.add(key);
    this.collapsedGroups.set(s);
  }

  isCollapsed(key: string): boolean {
    return this.collapsedGroups().has(key);
  }

  groupPipClass(block: GroupBlock): string {
    const criteria = this.groupBy();
    if (criteria.has('liga')) {
      const league = block.rows[0]?.feed?.league;
      if (league === 'GL') return 'pip-gl';
      if (league === 'UL') return 'pip-ul';
      if (league === 'ML') return 'pip-ml';
    }
    if (criteria.has('dist')) return 'pip-dist';
    if (criteria.has('pkmn')) return 'pip-pkmn';
    if (criteria.has('nivel')) return 'pip-nivel';
    return '';
  }

  groupBgClass(block: GroupBlock): string {
    const criteria = this.groupBy();
    if (criteria.has('liga')) {
      const league = block.rows[0]?.feed?.league;
      if (league === 'GL') return 'bg-gl';
      if (league === 'UL') return 'bg-ul';
      if (league === 'ML') return 'bg-ml';
    }
    if (criteria.has('dist')) return 'bg-dist';
    if (criteria.has('pkmn')) return 'bg-pkmn';
    if (criteria.has('nivel')) return 'bg-nivel';
    return '';
  }

  onDropItem(event: CdkDragDrop<{ feed: ManualFeed; dist: number; label: string }[]>, groupKey: string): void {
    if (event.previousIndex === event.currentIndex) return;

    const feeds = [...this.pendingFeeds()];
    const blocks = this.groupedBlocks();

    if (this.groupBy().size === 0) {
      const rows = blocks[0]?.rows ?? [];
      const movedFeed = rows[event.previousIndex].feed;
      const targetFeed = rows[event.currentIndex].feed;
      const fromIdx = feeds.indexOf(movedFeed);
      const toIdx = feeds.indexOf(targetFeed);
      moveItemInArray(feeds, fromIdx, toIdx);
    } else {
      const block = blocks.find(b => b.key === groupKey);
      if (!block) return;
      const movedFeed = block.rows[event.previousIndex].feed;
      const targetFeed = block.rows[event.currentIndex].feed;
      const fromIdx = feeds.indexOf(movedFeed);
      const toIdx = feeds.indexOf(targetFeed);
      moveItemInArray(feeds, fromIdx, toIdx);
    }

    this.pendingFeeds.set(feeds);
  }

  onDropGroup(event: CdkDragDrop<GroupBlock[]>): void {
    if (event.previousIndex === event.currentIndex) return;
    const blocks = [...this.groupedBlocks()];
    moveItemInArray(blocks, event.previousIndex, event.currentIndex);
    this.groupOrder.set(blocks.map(b => b.key));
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

  dexPad(dex: number): string {
    return String(dex).padStart(3, '0');
  }

  openInvPopup(event: Event, dexPadded: string): void {
    event.preventDefault();
    event.stopPropagation();
    const firstLiga = this.inventorySvc.ligsOwned(dexPadded)[0] ?? 'GL';
    this.invDetailLiga.set(firstLiga);
    this.invDetailDex.set(dexPadded);
  }

  closeInvPopup(): void {
    this.invDetailDex.set(null);
  }

  goToInventoryTab(): void {
    const dex = this.invDetailDex();
    this.invDetailDex.set(null);
    this.openInventoryTab.emit(dex ?? '');
  }

  invEntry(): InventoryEntry | null {
    const dex = this.invDetailDex();
    if (!dex) return null;
    return this.inventorySvc.getEntry(dex, this.invDetailLiga());
  }

  onQueryChange(val: string) {
    this.query.set(val);
  }

  async selectPokemon(dex: number) {
    const name = this.getName(dex);
    this.query.set('');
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

  private freezeIvOrder() {
    const keys = this.groupedBlocks().flatMap(b => b.rows.map(r => r.rowId).filter((id): id is string => !!id));
    this.ivGroupOrder.set([...new Set(keys)]);
  }

  removeFeed(feed: ManualFeed) {
    this.freezeIvOrder();
    const snapshot = feed;
    this.pendingFeeds.update(prev => prev.filter(f => f !== feed));
    this.notif.showDelete(
      { name: feed.pokemonName, league: feed.league, ivs: `${feed.feedData.minAtk}/${feed.feedData.minDef}/${feed.feedData.minSta}` },
      () => this.pendingFeeds.update(prev => [...prev, snapshot])
    );
  }

  removeChildFeed(feed: ManualFeed, rowId: string, siblings: ManualFeed[]) {
    this.freezeIvOrder();
    this.pendingFeeds.update(prev => prev.filter(f => f !== feed));
    this.flashGroupCard(rowId);
    const snapshot = feed;
    this.notif.showDelete(
      { name: feed.pokemonName, league: feed.league, ivs: `${feed.feedData.minAtk}/${feed.feedData.minDef}/${feed.feedData.minSta}` },
      () => this.pendingFeeds.update(prev => [...prev, snapshot])
    );
  }

  removeFeedGroup(feeds: ManualFeed[], rowId?: string) {
    this.freezeIvOrder();
    const snapshot = [...feeds];
    const set = new Set(feeds);
    this.pendingFeeds.update(prev => prev.filter(f => !set.has(f)));
    if (rowId) {
      const s = new Set(this.expandedGroups());
      s.delete(rowId);
      this.expandedGroups.set(s);
    }
    const rep = feeds[0];
    this.notif.showDelete(
      { name: rep.pokemonName, league: rep.league, count: feeds.length },
      () => this.pendingFeeds.update(prev => [...prev, ...snapshot])
    );
  }

  flashingGroups = signal<Set<string>>(new Set());

  flashGroupCard(rowId: string) {
    const s = new Set(this.flashingGroups());
    s.add(rowId);
    this.flashingGroups.set(s);
    setTimeout(() => {
      const s2 = new Set(this.flashingGroups());
      s2.delete(rowId);
      this.flashingGroups.set(s2);
    }, 500);
  }

  clearList() {
    this.pendingFeeds.set([]);
    this.ivGroupOrder.set([]);
  }

  pasteOpen = signal(false);
  pasteText = '';

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: ManualFeed[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch { this.notif.show('JSON invalido', false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.pendingFeeds.set(append ? [...this.pendingFeeds(), ...parsed] : parsed);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' feeds ' + (append ? 'agregados' : 'importados'));
  }

  doExport() {
    const data = this.pendingFeeds();
    if (!data.length) { this.notif.show('No hay feeds para exportar', false); return; }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'busqueda-manual.json';
    a.click();
    this.notif.show(data.length + ' feeds exportados');
  }

  addFeedToInventory(feed: ManualFeed) {
    const dex = this.dexPad(feed.dex);
    if (this.inventorySvc.isOwned(dex, feed.league as Liga)) return;
    const entry: InventoryEntry = {
      name: feed.pokemonName,
      rank: feed.rank ?? null,
      atkIV: feed.feedData.minAtk ?? null,
      defIV: feed.feedData.minDef ?? null,
      hpIV: feed.feedData.minSta ?? null,
      level: feed.feedData.lvmax ?? null,
      cp: feed.cp ?? null,
      evolutionChain: feed.feedData.pokemons as number[] ?? null,
    };
    this.inventorySvc.bulkAdd([{ dex, liga: feed.league as Liga, entry }]);
    this.notif.show(`${feed.pokemonName} agregado al inventario`);
  }

  addToFeeds() {
    if (this.pendingFeeds().length === 0) return;

    let count = 0;
    for (const block of this.groupedBlocks()) {
      for (const row of block.rows) {
        const feeds = row.groupedFeeds ?? [row.feed];
        const pokemons = [...new Set(feeds.flatMap(f => f.feedData.pokemons as number[]))];
        this.state.addFeed({
          name: row.displayId ? `${row.label} #${row.displayId}` : row.label, pokemons, checkAll: false,
          level: row.levelMin ?? 1, lvmax: row.lvmax ?? row.feed.feedData.lvmax,
          minIV: 0, maxIV: 100, onlyShiny: false, attrMode: 1,
          minatk: row.feed.feedData.minAtk,
          maxatk: row.feed.feedData.maxAtk,
          mindef: row.feed.feedData.minDef,
          maxdef: row.feed.feedData.maxDef,
          minsta: row.feed.feedData.minSta,
          maxsta: row.feed.feedData.maxSta,
          gender: 0, form: 0, size: 0,
          notif: row.feed.feedData.notif ?? true,
          distance: row.dist,
          priority: 0, shiny: false, sortValue: 0, sortDirection: 0,
        });
        count++;
      }
    }

    this.notif.show(`${count} feeds agregados`);
    this.pendingFeeds.set([]);
  }
}

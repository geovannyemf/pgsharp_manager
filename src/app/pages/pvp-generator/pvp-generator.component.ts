// pvp-generator component
import { Component, OnInit, ViewChild, ViewChildren, QueryList, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../shared/modal.component';
import { HeaderComponent } from './header.component';
import { LeagueSelectorComponent } from './league-selector.component';
import { OptionsFormComponent } from './options-form.component';
import { ProgressIndicatorComponent } from './progress-indicator.component';
import { ResultsTableComponent } from './results-table.component';
import { JsonOutputComponent } from './json-output.component';
import { ManualSearchComponent } from './manual-search.component';
import { PvpInventoryComponent } from '../pvp-inventory/pvp-inventory.component';
import { StatsBarComponent } from '../../shared/stats-bar/stats-bar.component';
import { ToolbarComponent } from '../../shared/toolbar/toolbar.component';
import { TbGroupComponent } from '../../shared/toolbar/tb-group.component';
import { PvpInventoryService, Liga } from '../../services/pvp-generator/pvp-inventory.service';
import { NotifService } from '../../services/notif.service';
import { StateService } from '../../services/state.service';
import { PvpRankingService } from '../../services/pvp-generator/pvp-ranking.service';
import { PvpExporterService } from '../../services/pvp-generator/pvp-exporter.service';
import { PvpLevelService } from '../../services/pvp-generator/pvp-level.service';
import { PvpRanking, FeedData, CupDefinition } from '../../models/pvp-generator/pvp-ranking.model';
import { buildFeedRows, FeedSource, NivelMode, FeedFormat } from '../../services/pvp-generator/pvp-exporter.service';
import { SortField } from '../../models/pvp-generator/pvp-sort.types';
import { LeagueStatus } from './progress-indicator.component';

@Component({
  selector: 'app-pvp-generator',
  templateUrl: './pvp-generator.component.html',
  styleUrls: ['./pvp-generator.component.css', './shared.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    LeagueSelectorComponent,
    OptionsFormComponent,
    ProgressIndicatorComponent,
    ResultsTableComponent,
    JsonOutputComponent,
    ManualSearchComponent,
    ModalComponent,
    PvpInventoryComponent,
    StatsBarComponent,
    ToolbarComponent,
    TbGroupComponent,
  ],
})
export class PvpGeneratorComponent implements OnInit {
  @ViewChildren(ResultsTableComponent) resultsTables!: QueryList<ResultsTableComponent>;
  @ViewChild(ProgressIndicatorComponent) progress!: ProgressIndicatorComponent;
  @ViewChild(JsonOutputComponent) jsonOutput!: JsonOutputComponent;

  private readonly notif = inject(NotifService);
  private readonly state = inject(StateService);
  readonly inventorySvc = inject(PvpInventoryService);
  private readonly rankingService = inject(PvpRankingService);
  private readonly levelService = inject(PvpLevelService);
  readonly exporterService = inject(PvpExporterService);

  activeTab = signal<'generator' | 'manual' | 'inventory'>('generator');
  inventoryHighlightDex = signal('');
  selectedLeagues = signal<Set<string>>(new Set());
  currentLeague = signal<string>('great');
  resultsByLeague = signal<Map<string, PvpRanking[]>>(new Map());
  currentTableRankings = signal<PvpRanking[]>([]);
  currentJsonData = signal<FeedData[]>([]);
  isLoading = signal(false);
  leagueStatuses = signal<Map<string, LeagueStatus>>(new Map());
  processingCups = signal<CupDefinition[]>([]);
  cups = signal<CupDefinition[]>([]);
  nivelesModes = signal<Set<NivelMode>>(new Set(['base']));
  feedDistances = signal<Set<number>>(new Set([0]));
  groupByIvs = signal<boolean>(localStorage.getItem('pvp_gen_groupByIvs') !== 'false');
  selectedFormat = signal<FeedFormat>('full');
  private feedCounter = 1;
  readonly formatOptions: { value: FeedFormat; label: string }[] = [
    { value: 'short', label: 'Corto' },
    { value: 'rank',  label: 'Con rank' },
    { value: 'km',    label: 'Con km' },
    { value: 'full',  label: 'Completo' },
  ];

  readonly leagueEntries = computed(() => {
    const cupsMap = new Map(this.cups().map(c => [c.name, c]));
    return Array.from(this.resultsByLeague().entries()).map(([key, rows]) => ({
      key,
      rows,
      title: cupsMap.get(key)?.title ?? key,
      emoji: cupsMap.get(key)?.emoji ?? '',
      group: cupsMap.get(key)?.group ?? key,
    }));
  });

  private readonly LIGA_MAP: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };

  private dexPad(p: PvpRanking): string {
    return String(p.dex ?? (p.speciesId as number)).padStart(3, '0');
  }

  readonly totalFeeds = computed(() =>
    this.leagueEntries().reduce((s, e) => s + e.rows.length, 0)
  );

  readonly glCount = computed(() =>
    this.leagueEntries().filter(e => e.group === 'great').reduce((s, e) => s + e.rows.length, 0)
  );

  readonly ulCount = computed(() =>
    this.leagueEntries().filter(e => e.group === 'ultra').reduce((s, e) => s + e.rows.length, 0)
  );

  readonly mlCount = computed(() =>
    this.leagueEntries().filter(e => e.group === 'master').reduce((s, e) => s + e.rows.length, 0)
  );

  readonly ownedFeedsCount = computed(() => {
    let count = 0;
    for (const entry of this.leagueEntries()) {
      const liga = this.LIGA_MAP[entry.group] ?? 'GL';
      for (const p of entry.rows) {
        if (this.inventorySvc.isOwned(this.dexPad(p), liga as Liga)) count++;
      }
    }
    return count;
  });

  readonly missingFeedsCount = computed(() => this.totalFeeds() - this.ownedFeedsCount());

  readonly perfectIvFeedsCount = computed(() => {
    let count = 0;
    for (const entry of this.leagueEntries()) {
      for (const p of entry.rows) {
        if ((p.atkIV ?? -1) === 15 && (p.defIV ?? -1) === 15 && (p.hpIV ?? -1) === 15) count++;
      }
    }
    return count;
  });

  feedCountByLeague = signal<Record<string, number>>({});

  onFeedsCount(key: string, count: number) {
    this.feedCountByLeague.update(m => ({ ...m, [key]: count }));
  }

  filterMode = signal<'all' | 'owned' | 'missing'>('all');
  leagueFilter = signal<Set<string>>(new Set());
  sortBy = signal<SortField>('none');
  sortDir = signal<'asc' | 'desc'>('asc');
  feedFormat = signal<FeedFormat>('full');
  readonly formatOpts: { value: FeedFormat; label: string }[] = [
    { value: 'short', label: 'Corto' },
    { value: 'rank',  label: 'Con rank' },
    { value: 'km',    label: 'Con km' },
    { value: 'full',  label: 'Completo' },
  ];

  cycleInvFilter(): void {
    const cur = this.filterMode();
    this.filterMode.set(cur === 'all' ? 'owned' : cur === 'owned' ? 'missing' : 'all');
  }

  toggleLeagueFilter(league: string): void {
    const s = new Set(this.leagueFilter());
    s.has(league) ? s.delete(league) : s.add(league);
    this.leagueFilter.set(s);
  }

  setSort(field: SortField): void {
    if (this.sortBy() === field) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(field);
      this.sortDir.set('asc');
    }
  }

  collapsedLeagues = signal<Set<string>>(new Set());

  toggleLeagueCollapse(key: string) {
    const s = new Set(this.collapsedLeagues());
    s.has(key) ? s.delete(key) : s.add(key);
    this.collapsedLeagues.set(s);
  }

  isLeagueCollapsed(key: string): boolean {
    return this.collapsedLeagues().has(key);
  }

  getLeagueGroupClass(key: string): string {
    const map: Record<string, string> = { great: 'lg-gl', ultra: 'lg-ul', master: 'lg-ml' };
    return map[key] ?? 'lg-retro';
  }

  getLeagueDotClass(key: string): string {
    const map: Record<string, string> = { great: 'fld-gl', ultra: 'fld-ul', master: 'fld-ml' };
    return map[key] ?? 'fld-rt';
  }

  getLeagueAbbr(key: string): string {
    const map: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };
    return map[key] ?? 'RT';
  }

  async ngOnInit() {
    try {
      const cups = await this.levelService.getCups();
      this.cups.set(cups);
    } catch {
      this.notif.show('Error cargando ligas desde PVPoke', false);
    }
  }

  toggleLeague(leagueId: string) {
    const selected = new Set(this.selectedLeagues());
    if (selected.has(leagueId)) {
      selected.delete(leagueId);
    } else {
      selected.add(leagueId);
    }
    this.selectedLeagues.set(selected);
  }

  isLeagueSelected(leagueId: string): boolean {
    return this.selectedLeagues().has(leagueId);
  }

  toggleGroupByIvs() {
    const next = !this.groupByIvs();
    this.groupByIvs.set(next);
    localStorage.setItem('pvp_gen_groupByIvs', String(next));
  }

  onFetchOptions(opts: { topN: number; niveles: Set<NivelMode>; distances: Set<number>; groupByIvs: boolean }) {
    this.nivelesModes.set(opts.niveles);
    this.feedDistances.set(opts.distances);
    this.groupByIvs.set(opts.groupByIvs);
    localStorage.setItem('pvp_gen_groupByIvs', String(opts.groupByIvs));
    this.fetchRankings(opts.topN);
  }

  async fetchRankings(topN: number = 10) {
    const selectedIds = this.selectedLeagues();
    const selectedCups = this.cups().filter(c => selectedIds.has(c.name));
    if (selectedCups.length === 0) {
      this.notif.show('Selecciona al menos una liga', false);
      return;
    }

    this.isLoading.set(true);
    this.processingCups.set(selectedCups);
    this.leagueStatuses.set(new Map(selectedCups.map(c => [c.name, 'pending'])));

    try {
      const results = await this.rankingService.fetchMultipleLeagues(
        selectedCups,
        topN,
        (cupName: string, status: LeagueStatus) => {
          const m = new Map(this.leagueStatuses());
          m.set(cupName, status);
          this.leagueStatuses.set(m);
        }
      );

      this.resultsByLeague.set(results);

      if (results.size > 0) {
        const firstLeague = Array.from(results.keys())[0];
        if (firstLeague) {
          this.currentLeague.set(firstLeague);

          // Update table with first league data (reactive via signal)
          const tableData = results.get(firstLeague) || [];
          this.currentTableRankings.set(tableData);

          // Clear selections
          this.resultsTables?.forEach(t => t.selectedPokemon.set(new Set()));
        }

        // Generate JSON output (reactive via signal)
        const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results);
        this.currentJsonData.set(feedsJson);

        this.notif.show(`✅ ${selectedCups.length} ligas cargadas correctamente`);
      }
    } catch (error) {
      this.notif.show('Error al obtener rankings', false);
    } finally {
      setTimeout(() => this.isLoading.set(false), 1500);
    }
  }

  onRankingsEnriched(leagueKey: string, enriched: PvpRanking[]) {
    const updated = new Map(this.resultsByLeague());
    updated.set(leagueKey, enriched);
    this.resultsByLeague.set(updated);
    const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(updated);
    this.currentJsonData.set(feedsJson);
  }

  async onAddToFeeds() {
    const allSelected = new Set<string>();
    this.resultsTables?.forEach(t => t.selectedPokemon().forEach(id => allSelected.add(id)));
    const selectedCount = allSelected.size;
    if (selectedCount === 0) {
      this.notif.show('Selecciona al menos un pokémon', false);
      return;
    }

    const results = new Map<string, PvpRanking[]>();
    this.resultsTables?.forEach(t => results.set(t.currentLeague, t.mockData()));

    // Poblar evolutionChainDexes en los rankings seleccionados (US-065)
    for (const [league, rankings] of results) {
      for (const r of rankings) {
        const id = r.id || `${league}-${r.speciesId}`;
        if (allSelected.has(id) && !r.evolutionChainDexes) {
          r.evolutionChainDexes = await this.levelService.getEvolutionChainDexes(r.speciesId);
        }
      }
    }

    const niveles = Array.from(this.nivelesModes());
    const distances = Array.from(this.feedDistances());
    const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results, allSelected);

    const sources: FeedSource[] = feedsJson.map(f => ({
      pokemonName: f.pokemonName ?? '',
      league: f.league ?? '',
      rank: f.rank ?? 0,
      pokemons: f.pokemons as number[],
      minAtk: f.minAtk ?? 0,
      minDef: f.minDef ?? 0,
      minSta: f.minSta ?? 0,
      lvmax: f.lvmax as number,
      notif: f.notif,
    }));

    const rows = buildFeedRows(sources, niveles, distances, this.groupByIvs(), this.selectedFormat(), this.feedCounter);

    // Detectar duplicados con inventario
    const owned: { name: string; liga: string }[] = [];
    const newItems: { name: string; liga: string }[] = [];
    for (const src of sources) {
      const dex = String(feedsJson.find(f => f.pokemonName === src.pokemonName)?.pokemons?.[0] ?? '').padStart(3, '0');
      const liga = src.league as Liga;
      if (dex && this.inventorySvc.isOwned(dex, liga)) {
        owned.push({ name: src.pokemonName, liga });
      } else {
        newItems.push({ name: src.pokemonName, liga });
      }
    }

    if (owned.length > 0) {
      this.dupOwned.set(owned);
      this.dupNew.set(newItems);
      this._pendingRows = rows;
      this.dupModalOpen.set(true);
      return;
    }

    this._commitFeeds(rows);
    this.notif.show(`✅ ${rows.length} feeds agregados a Feeds`);
  }

  dupModalOpen = signal(false);
  dupOwned = signal<{ name: string; liga: string }[]>([]);
  dupNew = signal<{ name: string; liga: string }[]>([]);
  private _pendingRows: any[] = [];

  private _commitFeeds(rows: any[]) {
    this.feedCounter += rows.length;
    for (const row of rows) {
      this.state.addFeed({
        name: row.label, pokemons: row.pokemons, checkAll: false,
        level: row.level, lvmax: row.lvmax,
        minIV: 0, maxIV: 100, onlyShiny: false, attrMode: 1,
        minatk: row.minatk, maxatk: row.maxatk,
        mindef: row.mindef, maxdef: row.maxdef,
        minsta: row.minsta, maxsta: row.maxsta,
        gender: 0, form: 0, size: 0,
        notif: row.notif, distance: row.distance,
        priority: 0, shiny: false, sortValue: 0, sortDirection: 0,
      });
    }
  }

  confirmDupSkip() {
    this.dupModalOpen.set(false);
    this._commitFeeds(this._pendingRows);
    this.notif.show(`✅ ${this._pendingRows.length} feeds agregados (duplicados omitidos)`);
  }

  confirmDupAll() {
    this.dupModalOpen.set(false);
    this._commitFeeds(this._pendingRows);
    this.notif.show(`✅ ${this._pendingRows.length} feeds agregados`);
  }

  pasteOpen = signal(false);
  pasteText = '';

  openImport() { this.pasteText = ''; this.pasteOpen.set(true); }

  doImport(append: boolean) {
    let parsed: FeedData[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch { this.notif.show('JSON invalido', false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.currentJsonData.set(append ? [...this.currentJsonData(), ...parsed] : parsed);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }

  doExport() {
    const data = this.currentJsonData();
    if (!data.length) { this.notif.show('No hay datos para exportar', false); return; }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'generador-ligas.json';
    a.click();
    this.notif.show(data.length + ' registros exportados');
  }
}

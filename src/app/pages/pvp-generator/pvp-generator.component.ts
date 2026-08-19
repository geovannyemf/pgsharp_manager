import { Component, OnInit, ViewChild, ViewChildren, QueryList, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from './header.component';
import { LeagueSelectorComponent } from './league-selector.component';
import { OptionsFormComponent } from './options-form.component';
import { ProgressIndicatorComponent } from './progress-indicator.component';
import { ResultsTableComponent } from './results-table.component';
import { JsonOutputComponent } from './json-output.component';
import { ManualSearchComponent } from './manual-search.component';
import { NotifService } from '../../services/notif.service';
import { StateService } from '../../services/state.service';
import { PvpRankingService } from '../../services/pvp-generator/pvp-ranking.service';
import { PvpExporterService } from '../../services/pvp-generator/pvp-exporter.service';
import { PvpLevelService } from '../../services/pvp-generator/pvp-level.service';
import { PvpRanking, FeedData, CupDefinition } from '../../models/pvp-generator/pvp-ranking.model';
import { NivelMode } from './options-form.component';
import { formatFeedName } from '../../services/pvp-generator/pvp-exporter.service';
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
  ],
})
export class PvpGeneratorComponent implements OnInit {
  @ViewChildren(ResultsTableComponent) resultsTables!: QueryList<ResultsTableComponent>;
  @ViewChild(ProgressIndicatorComponent) progress!: ProgressIndicatorComponent;
  @ViewChild(JsonOutputComponent) jsonOutput!: JsonOutputComponent;

  private readonly notif = inject(NotifService);
  private readonly state = inject(StateService);
  private readonly rankingService = inject(PvpRankingService);
  private readonly levelService = inject(PvpLevelService);
  readonly exporterService = inject(PvpExporterService);

  activeTab = signal<'generator' | 'manual'>('generator');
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
  groupByIvs = signal<boolean>(false);

  readonly leagueEntries = computed(() => {
    const cupsMap = new Map(this.cups().map(c => [c.name, c]));
    return Array.from(this.resultsByLeague().entries()).map(([key, rows]) => ({
      key,
      rows,
      title: cupsMap.get(key)?.title ?? key,
      emoji: cupsMap.get(key)?.emoji ?? '',
    }));
  });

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

  onFetchOptions(opts: { topN: number; niveles: Set<NivelMode>; distances: Set<number>; groupByIvs: boolean }) {
    this.nivelesModes.set(opts.niveles);
    this.feedDistances.set(opts.distances);
    this.groupByIvs.set(opts.groupByIvs);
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
          this.resultsTables?.forEach(t => t.selectedPokemon.clear());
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

  onAddToFeeds() {
    const allSelected = new Set<string>();
    this.resultsTables?.forEach(t => t.selectedPokemon.forEach(id => allSelected.add(id)));
    const selectedCount = allSelected.size;
    if (selectedCount === 0) {
      this.notif.show('Selecciona al menos un pokémon', false);
      return;
    }

    const selectedIds = allSelected;
    const results = new Map<string, PvpRanking[]>();
    this.resultsTables?.forEach(t => results.set(t.currentLeague, t.mockData()));
    const niveles = Array.from(this.nivelesModes());
    const distances = Array.from(this.feedDistances());
    const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results, selectedIds);
    const useIvRange = !this.groupByIvs();
    const SUFFIX: Record<string, string> = { base: 'BAS', mid: 'MED', max: 'MAX' };
    let addedCount = 0;

    for (const feedData of feedsJson) {
      const lvmax = feedData.lvmax as number;
      for (const nivel of niveles) {
        let level: number;
        let resolvedLvmax: number;
        if (nivel === 'mid') {
          level = Math.ceil(lvmax / 2);
          resolvedLvmax = lvmax;
        } else if (nivel === 'max') {
          level = Math.min(lvmax, 35);
          resolvedLvmax = level;
        } else {
          level = 1;
          resolvedLvmax = lvmax;
        }
        for (const distance of distances) {
          const feedName = feedData.pokemonName && feedData.league && feedData.rank != null
            ? formatFeedName(feedData.pokemonName, feedData.league, feedData.rank, distance) + ` - ${SUFFIX[nivel]}`
            : feedData.name;
          this.state.addFeed({
            name: feedName,
            pokemons: (feedData.pokemons as number[]) || [],
            checkAll: false,
            level,
            lvmax: resolvedLvmax,
            minIV: 0,
            maxIV: 100,
            onlyShiny: false,
            attrMode: 1,
            minatk: useIvRange ? (feedData.minAtk ?? 0) : 0,
            maxatk: useIvRange ? (feedData.maxAtk ?? 15) : 15,
            mindef: useIvRange ? (feedData.minDef ?? 0) : 0,
            maxdef: useIvRange ? (feedData.maxDef ?? 15) : 15,
            minsta: useIvRange ? (feedData.minSta ?? 0) : 0,
            maxsta: useIvRange ? (feedData.maxSta ?? 15) : 15,
            gender: 0,
            form: 0,
            size: 0,
            notif: feedData.notif || true,
            distance,
            priority: 0,
            shiny: false,
            sortValue: 0,
            sortDirection: 0,
          });
          addedCount++;
        }
      }
    }

    this.notif.show(`✅ ${addedCount} feeds agregados a Feeds`);
  }
}

import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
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
import { CupNotAvailableError } from '../../services/pvp-generator/pvp-rankings.service';

interface LogEntry {
  message: string;
  type: 'ok' | 'error';
}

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
  @ViewChild(ResultsTableComponent) resultsTable!: ResultsTableComponent;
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
  progressLog = signal<LogEntry[]>([]);
  progressPercent = signal(0);
  cups = signal<CupDefinition[]>([]);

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

  async fetchRankings(topN: number = 10) {
    const selectedIds = this.selectedLeagues();
    const selectedCups = this.cups().filter(c => selectedIds.has(c.name));
    if (selectedCups.length === 0) {
      this.notif.show('Selecciona al menos una liga', false);
      return;
    }

    this.isLoading.set(true);
    this.progressLog.set([]);
    this.progressPercent.set(0);

    try {
      const results = await this.rankingService.fetchMultipleLeagues(
        selectedCups,
        topN,
        (message: string, type: 'ok' | 'error') => {
          const logs = [...this.progressLog()];
          logs.push({ message, type });
          this.progressLog.set(logs);
          this.progressPercent.set((logs.length / selectedCups.length) * 100);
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
          if (this.resultsTable) {
            this.resultsTable.selectedPokemon.clear();
          }
        }

        // Generate JSON output (reactive via signal)
        const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results);
        this.currentJsonData.set(feedsJson);

        this.notif.show(`✅ ${selectedCups.length} ligas cargadas correctamente`);
      }
    } catch (error) {
      this.notif.show('Error al obtener rankings', false);
    } finally {
      this.isLoading.set(false);
    }
  }

  onRankingsEnriched(enriched: PvpRanking[]) {
    const league = this.currentLeague();
    const updated = new Map(this.resultsByLeague());
    updated.set(league, enriched);
    this.resultsByLeague.set(updated);
    const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(updated);
    this.currentJsonData.set(feedsJson);
  }

  onAddToFeeds() {
    const selectedCount = this.resultsTable.getSelectedCount();
    if (selectedCount === 0) {
      this.notif.show('Selecciona al menos un pokémon', false);
      return;
    }

    const selectedIds = this.resultsTable.selectedPokemon;
    const results = this.resultsByLeague();
    const feedsJson = this.exporterService.generateMultiLeagueFeedsJson(results, selectedIds);

    // Add to StateService feeds with defaults
    feedsJson.forEach((feedData: any) => {
      const feed = {
        name: feedData.name,
        pokemons: feedData.pokemons || [],
        checkAll: false,
        level: feedData.level,
        lvmax: feedData.lvmax,
        minIV: 0,
        maxIV: 100,
        onlyShiny: false,
        attrMode: 1,
        minatk: feedData.minAtk ?? 0,
        maxatk: feedData.maxAtk ?? 15,
        mindef: feedData.minDef ?? 0,
        maxdef: feedData.maxDef ?? 15,
        minsta: feedData.minSta ?? 0,
        maxsta: feedData.maxSta ?? 15,
        gender: 0,
        form: 0,
        size: 0,
        notif: feedData.notif || true,
        distance: 0,
        priority: 0,
        shiny: false,
        sortValue: 0,
        sortDirection: 0,
      };
      this.state.addFeed(feed);
    });

    this.notif.show(`✅ ${selectedCount} pokémon agregados a Feeds`);
  }
}

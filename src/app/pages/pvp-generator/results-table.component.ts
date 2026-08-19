import { Component, Input, Output, EventEmitter, inject, signal, computed, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PvpRanking } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpIvService } from '../../services/pvp-generator/pvp-iv.service';
import { formatFeedName } from '../../services/pvp-generator/pvp-exporter.service';
import { NivelMode } from './options-form.component';

type GroupCriterion = 'liga' | 'pkmn';

interface RankingBlock {
  key: string;
  label: string;
  rows: PvpRanking[];
}

@Component({
  selector: 'app-results-table',
  templateUrl: './results-table.component.html',
  styleUrls: ['./results-table.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ResultsTableComponent {
  private pvpIv = inject(PvpIvService);

  @Input() set league(value: string) {
    this.currentLeague = value;
    if (this.mockData().length > 0) {
      this.calculateIVsForAll(this.mockData());
    }
  }

  @Input() set rankings(data: PvpRanking[] | null) {
    if (data) {
      const alreadyEnriched = data.some(p => p.atkIV !== undefined);
      this.mockData.set(data.map(p => ({ ...p, ivsLoading: alreadyEnriched ? false : !!(p.baseAtk && p.baseDef && p.baseHp) })));
      if (!alreadyEnriched) setTimeout(() => this.calculateIVsForAll(data), 0);
    }
  }

  @Output() rankingsEnriched = new EventEmitter<PvpRanking[]>();

  private calculateIVsForAll(data: PvpRanking[]): void {
    const cpLimits: Record<string, number> = { great: 1500, ultra: 2500, master: Infinity };
    const cpLimit = cpLimits[this.currentLeague] ?? 1500;

    const enriched = data.map(pokemon => {
      if (!pokemon.baseAtk || !pokemon.baseDef || !pokemon.baseHp) {
        return { ...pokemon, ivsLoading: false };
      }
      const result = this.pvpIv.getRank1IVs(
        pokemon.baseAtk,
        pokemon.baseDef,
        pokemon.baseHp,
        cpLimit
      );
      return {
        ...pokemon,
        level: result.level,
        cp: result.cp,
        atkIV: result.atkIV,
        defIV: result.defIV,
        hpIV: result.hpIV,
        statProduct: result.statProduct,
        ivsLoading: false,
      };
    });
    this.mockData.set(enriched);
    this.rankingsEnriched.emit(enriched);
  }

  @Input() niveles: Set<NivelMode> = new Set(['base']);
  @Input() distances: Set<number> = new Set([0]);

  currentLeague: string = 'great';
  selectedPokemon = new Set<string>();
  mockData = signal<PvpRanking[]>([]);

  private readonly SUFFIX: Record<string, string> = { base: 'BAS', mid: 'MED', max: 'MAX' };
  private readonly LEVEL_ORDER: NivelMode[] = ['base', 'mid', 'max'];

  getFeedNames(pokemon: PvpRanking): string[] {
    const league = this.currentLeague.substring(0, 2).toUpperCase();
    const lvmax = Math.floor(pokemon.level ?? 0);
    const names: string[] = [];
    for (const dist of Array.from(this.distances)) {
      for (const nivel of this.LEVEL_ORDER.filter(n => this.niveles.has(n))) {
        names.push(formatFeedName(pokemon.pokemon, league, pokemon.rank, dist) + ` - ${this.SUFFIX[nivel]}`);
      }
    }
    return names;
  }

  leagues = [
    { id: 'great', label: 'Great League', icon: '🏆' },
    { id: 'ultra', label: 'Ultra League', icon: '💎' },
    { id: 'master', label: 'Master League', icon: '👑' },
  ];

  mockDataFallback: PvpRanking[] = [
    { rank: 1, pokemon: 'Galvantula', speciesId: 596, atk: 0, def: 15, hp: 15, level: 51, cp: 1499, score: 50.0, id: 'pk-1' },
    { rank: 2, pokemon: 'Crobat', speciesId: 169, atk: 0, def: 14, hp: 15, level: 51, cp: 1499, score: 49.5, id: 'pk-2' },
    { rank: 3, pokemon: 'Scrafty', speciesId: 559, atk: 0, def: 13, hp: 15, level: 50, cp: 1500, score: 48.2, id: 'pk-3' },
    { rank: 4, pokemon: 'Jellicent', speciesId: 593, atk: 0, def: 15, hp: 12, level: 51, cp: 1498, score: 47.8, id: 'pk-4' },
    { rank: 5, pokemon: 'Mandibuzz', speciesId: 630, atk: 2, def: 14, hp: 13, level: 51, cp: 1497, score: 46.5, id: 'pk-5' },
    { rank: 6, pokemon: 'Lanturn', speciesId: 131, atk: 7, def: 11, hp: 14, level: 51, cp: 1500, score: 45.2, id: 'pk-6' },
    { rank: 7, pokemon: 'Alolan Muk', speciesId: 89, atk: 8, def: 15, hp: 8, level: 51, cp: 1497, score: 44.8, id: 'pk-7' },
    { rank: 8, pokemon: 'Umbreon', speciesId: 197, atk: 3, def: 15, hp: 15, level: 51, cp: 1500, score: 44.1, id: 'pk-8' },
    { rank: 9, pokemon: 'Azumarill', speciesId: 184, atk: 14, def: 10, hp: 13, level: 51, cp: 1500, score: 43.5, id: 'pk-9' },
    { rank: 10, pokemon: 'Awak', speciesId: 27, atk: 0, def: 15, hp: 14, level: 51, cp: 1500, score: 41.0, id: 'pk-10' },
  ];

  getRankClass(rank: number): string {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
  }

  selectLeague(leagueId: string) {
    this.currentLeague = leagueId;
  }

  togglePokemon(id: string | undefined) {
    if (!id) return;
    if (this.selectedPokemon.has(id)) {
      this.selectedPokemon.delete(id);
    } else {
      this.selectedPokemon.add(id);
    }
  }

  isPokemonSelected(id: string | undefined): boolean {
    return id ? this.selectedPokemon.has(id) : false;
  }

  selectAll() {
    this.mockData().forEach(p => {
      if (p.id) this.selectedPokemon.add(p.id);
    });
  }

  deselectAll() {
    this.selectedPokemon.clear();
  }

  toggleBlock(rows: PvpRanking[], selectAll: boolean) {
    rows.forEach(p => {
      if (!p.id) return;
      selectAll ? this.selectedPokemon.add(p.id) : this.selectedPokemon.delete(p.id);
    });
  }

  getSelectedCount(): number {
    return this.selectedPokemon.size;
  }

  groupBy = signal<Set<GroupCriterion>>(new Set());
  collapsedGroups = signal<Set<string>>(new Set());

  readonly groupedBlocks = computed((): RankingBlock[] => {
    const data = this.mockData();
    const criteria = this.groupBy();
    if (criteria.size === 0) {
      return [{ key: '__all__', label: '', rows: data }];
    }
    const map = new Map<string, { label: string; rows: PvpRanking[] }>();
    for (const row of data) {
      const parts: string[] = [];
      if (criteria.has('liga')) parts.push(this.currentLeague.toUpperCase());
      if (criteria.has('pkmn')) parts.push(row.pokemon);
      const key = parts.join('|');
      const label = parts.join(' / ');
      const existing = map.get(key);
      if (existing) existing.rows.push(row);
      else map.set(key, { label, rows: [row] });
    }
    return Array.from(map.entries()).map(([key, v]) => ({ key, label: v.label, rows: v.rows }));
  });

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
}

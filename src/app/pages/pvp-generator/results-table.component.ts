import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PvpRanking } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpIvService } from '../../services/pvp-generator/pvp-iv.service';
import { buildFeedRows, FeedSource, NivelMode } from '../../services/pvp-generator/pvp-exporter.service';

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
  private bp = inject(BreakpointObserver);
  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );
  expandedCards = signal<Set<string>>(new Set());

  toggleCard(id: string | undefined) {
    if (!id) return;
    const s = new Set(this.expandedCards());
    s.has(id) ? s.delete(id) : s.add(id);
    this.expandedCards.set(s);
  }

  isExpanded(id: string | undefined): boolean {
    return id ? this.expandedCards().has(id) : false;
  }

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
  @Input() groupByIvs: boolean = true;

  currentLeague: string = 'great';
  selectedPokemon = new Set<string>();
  mockData = signal<PvpRanking[]>([]);

  private readonly LEVEL_ORDER: NivelMode[] = ['base', 'mid', 'max'];

  getFeedNames(pokemon: PvpRanking): string[] {
    const league = this.currentLeague.substring(0, 2).toUpperCase();
    const allData = this.mockData();
    const sources: FeedSource[] = allData.map(p => ({
      pokemonName: p.pokemon,
      league,
      rank: p.rank,
      pokemons: p.evolutionChainDexes?.length ? p.evolutionChainDexes : [p.dex ?? p.speciesId as number],
      minAtk: p.atkIV ?? 0,
      minDef: p.defIV ?? 0,
      minSta: p.hpIV ?? 0,
      lvmax: Math.floor(p.level),
      notif: true,
    }));
    const niveles = this.LEVEL_ORDER.filter(n => this.niveles.has(n));
    const rows = buildFeedRows(sources, niveles, Array.from(this.distances), true);
    const pokemonKey = `${pokemon.atkIV ?? 0}|${pokemon.defIV ?? 0}|${pokemon.hpIV ?? 0}`;
    return rows
      .filter(r => r.isGroup ? r.ivKey === pokemonKey : r.pokemonName === pokemon.pokemon)
      .map(r => r.label);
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

  collapsedGroups = signal<Set<string>>(new Set());

  readonly groupedBlocks = computed((): RankingBlock[] => {
    const data = this.mockData();
    if (data.length === 0) return [];
    const league = this.currentLeague.substring(0, 2).toUpperCase();
    const sources: FeedSource[] = data.map(p => ({
      pokemonName: p.pokemon,
      league,
      rank: p.rank,
      pokemons: p.evolutionChainDexes?.length ? p.evolutionChainDexes : [p.dex ?? p.speciesId as number],
      minAtk: p.atkIV ?? 0,
      minDef: p.defIV ?? 0,
      minSta: p.hpIV ?? 0,
      lvmax: Math.floor(p.level ?? 40),
      notif: true,
    }));
    const nivelOrder: NivelMode[] = ['base', 'mid', 'max'];
    const niveles = nivelOrder.filter(n => this.niveles.has(n));
    const distances = Array.from(this.distances);
    const feedRows = buildFeedRows(sources, niveles, distances, this.groupByIvs);
    const ivKeyToRows = new Map<string, PvpRanking[]>();
    for (const p of data) {
      const k = `${p.atkIV ?? 0}|${p.defIV ?? 0}|${p.hpIV ?? 0}`;
      const arr = ivKeyToRows.get(k) ?? [];
      arr.push(p);
      ivKeyToRows.set(k, arr);
    }
    const seen = new Set<string>();
    const blocks: RankingBlock[] = [];
    for (const feed of feedRows) {
      const blockKey = `${feed.label}|${feed.nivel}|${feed.distance}`;
      if (seen.has(blockKey)) continue;
      seen.add(blockKey);
      const rows = feed.isGroup
        ? (ivKeyToRows.get(feed.ivKey) ?? [])
        : data.filter(p => p.pokemon === feed.pokemonName);
      blocks.push({ key: blockKey, label: feed.label, rows });
    }
    return blocks;
  });

  toggleCollapse(key: string) {
    const s = new Set(this.collapsedGroups());
    s.has(key) ? s.delete(key) : s.add(key);
    this.collapsedGroups.set(s);
  }

  isCollapsed(key: string): boolean {
    return this.collapsedGroups().has(key);
  }
}

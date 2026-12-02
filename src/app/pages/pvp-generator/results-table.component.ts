import { Component, Input, Output, EventEmitter, inject, signal, computed, effect, input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PvpRanking } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpIvService } from '../../services/pvp-generator/pvp-iv.service';
import { buildFeedRows, FeedSource, NivelMode, applyFormat, applyFormatGrouped, discriminantPrefixes, NIVEL_SUFFIX, FeedFormat } from '../../services/pvp-generator/pvp-exporter.service';
import { POKEMON_NAMES } from '../../data/pokemon.data';
import { PvpInventoryService, Liga, InventoryEntry } from '../../services/pvp-generator/pvp-inventory.service';
import { PvpInvPopupService } from '../../services/pvp-generator/pvp-inv-popup.service';
import { SortField, GroupCriterion, GroupBlock } from '../../models/pvp-generator/pvp-sort.types';

interface TableRow {
  feedLabel: string;
  feedKey: string;
  rank: number;
  pokemon: PvpRanking;
  isGroup: boolean;
  groupCount?: number;
  subRows: PvpRanking[];
  dist: number;
  nivel: NivelMode;
}

type RankingBlock = GroupBlock<PvpRanking>;

@Component({
  selector: 'app-results-table',
  templateUrl: './results-table.component.html',
  styleUrls: ['./results-table.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ResultsTableComponent implements OnChanges {
  private pvpIv = inject(PvpIvService);
  private bp = inject(BreakpointObserver);
  readonly inventorySvc = inject(PvpInventoryService);
  readonly invPopup = inject(PvpInvPopupService);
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
  @Output() feedsCount = new EventEmitter<number>();
  @Output() selectionChange = new EventEmitter<number>();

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

  @Input() leagueGroup: string = '';
  @Input() niveles: Set<NivelMode> = new Set(['base']);
  @Input() distances: Set<number> = new Set([0]);
  @Input() groupByIvs: boolean = true;
  readonly groupByIvsSig = signal<boolean>(true);

  currentLeague: string = 'great';
  selectedPokemon = signal<Set<string>>(new Set());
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

  getLeagueGroupClass(): string {
    const map: Record<string, string> = { great: 'lg-gl', ultra: 'lg-ul', master: 'lg-ml' };
    return map[this.currentLeague] ?? 'lg-retro';
  }

  getLeagueDotClass(): string {
    const map: Record<string, string> = { great: 'fld-gl', ultra: 'fld-ul', master: 'fld-ml' };
    return map[this.currentLeague] ?? 'fld-rt';
  }

  getLeagueBadgeClass(): string {
    const key = this.leagueGroup || this.currentLeague;
    const map: Record<string, string> = { great: 'badge-gl', ultra: 'badge-ul', master: 'badge-ml' };
    return map[key] ?? 'badge-rt';
  }

  getLeagueAbbr(): string {
    const key = this.leagueGroup || this.currentLeague;
    const map: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };
    return map[key] ?? key.toUpperCase().substring(0, 2);
  }

  getRankMedalFill(rank: number): string {
    if (rank === 1) return 'rgba(198,165,0,0.15)';
    if (rank === 2) return 'rgba(176,176,176,0.10)';
    return 'rgba(217,119,6,0.12)';
  }

  getRankMedalStroke(rank: number): string {
    if (rank === 1) return '#c6a500';
    if (rank === 2) return '#b0b0b0';
    return '#d97706';
  }

  getEvoChain(pokemon: PvpRanking): { name: string; isCurrent: boolean }[] {
    const chain = pokemon.evolutionChainDexes;
    if (!chain?.length) return [{ name: pokemon.pokemon, isCurrent: true }];
    return chain.map(dex => ({
      name: POKEMON_NAMES[dex - 1] ?? `#${dex}`,
      isCurrent: dex === (pokemon.dex ?? pokemon.speciesId as number),
    }));
  }

  selectLeague(leagueId: string) {
    this.currentLeague = leagueId;
  }

  togglePokemon(id: string | undefined) {
    if (!id) return;
    const s = new Set(this.selectedPokemon());
    s.has(id) ? s.delete(id) : s.add(id);
    this.selectedPokemon.set(s);
    this.selectionChange.emit(s.size);
  }

  isPokemonSelected(id: string | undefined): boolean {
    return id ? this.selectedPokemon().has(id) : false;
  }

  selectAll() {
    const s = new Set(this.selectedPokemon());
    this.mockData().forEach(p => { if (p.id) s.add(p.id); });
    this.selectedPokemon.set(s);
  }

  deselectAll() {
    this.selectedPokemon.set(new Set());
  }

  toggleAllRows(selectAll: boolean) {
    const s = new Set(this.selectedPokemon());
    this.tableRows().forEach(r => {
      if (r.isGroup) {
        r.subRows.forEach(sub => {
          if (!sub.id) return;
          selectAll ? s.add(sub.id) : s.delete(sub.id);
        });
      } else {
        if (!r.pokemon.id) return;
        selectAll ? s.add(r.pokemon.id) : s.delete(r.pokemon.id);
      }
    });
    this.selectedPokemon.set(s);
  }

  @Output() goToInventory = new EventEmitter<string>();


  dexPad(pokemon: PvpRanking): string {
    const dex = pokemon.dex ?? (pokemon.speciesId as number);
    return String(dex).padStart(3, '0');
  }

  currentLiga(): Liga {
    const map: Record<string, Liga> = { great: 'GL', ultra: 'UL', master: 'ML' };
    return map[this.currentLeague] ?? 'GL';
  }

  isOwnedPokemon(pokemon: PvpRanking): boolean {
    return this.inventorySvc.isOwned(this.dexPad(pokemon), this.currentLiga());
  }

  invGroupCount(subRows: PvpRanking[]): number {
    const uniqueDexes = [...new Set(subRows.map(s => this.dexPad(s)))];
    return uniqueDexes.filter(dex => this.inventorySvc.isOwned(dex, this.currentLiga())).length;
  }

  invGroupTotal(subRows: PvpRanking[]): number {
    return new Set(subRows.map(s => this.dexPad(s))).size;
  }

  subLabel(sub: PvpRanking, row: TableRow): string {
    const league = (this.leagueGroup || this.currentLeague).substring(0, 2).toUpperCase();
    const n = NIVEL_SUFFIX[row.nivel];
    const distStr = row.dist === 0 ? 'U' : row.dist + 'k';
    return `${applyFormat(sub.pokemon, league, sub.rank, row.dist, 'full')} - ${distStr}/${n}`;
  }

  subLabelColor(): string {
    const key = this.leagueGroup || this.currentLeague;
    const map: Record<string, string> = { great: 'rgba(255,100,130,.85)', ultra: 'rgba(80,220,240,.85)', master: 'rgba(200,170,60,.85)' };
    return map[key] ?? 'var(--muted)';
  }

  addPokemonToInventory(event: Event, pokemon: PvpRanking): void {
    event.stopPropagation();
    const dex = this.dexPad(pokemon);
    const liga = this.currentLiga();
    if (this.inventorySvc.isOwned(dex, liga)) return;
    const entry: InventoryEntry = {
      name: pokemon.pokemon,
      rank: pokemon.rank ?? null,
      atkIV: pokemon.atkIV ?? null,
      defIV: pokemon.defIV ?? null,
      hpIV: pokemon.hpIV ?? null,
      level: pokemon.level ?? null,
      cp: pokemon.cp ?? null,
      evolutionChain: pokemon.evolutionChainDexes ?? null,
    };
    this.inventorySvc.bulkAdd([{ dex, liga, entry }]);
  }

  openInvPopup(event: Event, dexPadded: string): void {
    this.invPopup.openInvPopup(event, dexPadded);
  }

  closeInvPopup(): void {
    this.invPopup.closeInvPopup();
  }

  goToInventoryTab(): void {
    const dex = this.invPopup.invDetailDex();
    this.invPopup.closeInvPopup();
    this.goToInventory.emit(dex ?? '');
  }

  invEntry(): InventoryEntry | null {
    return this.invPopup.invEntry();
  }

  dexName(dex: number): string {
    return POKEMON_NAMES[dex - 1] ?? `#${dex}`;
  }

  toggleBlock(rows: PvpRanking[], selectAll: boolean) {
    const s = new Set(this.selectedPokemon());
    rows.forEach(p => { if (p.id) selectAll ? s.add(p.id) : s.delete(p.id); });
    this.selectedPokemon.set(s);
  }

  getSelectedCount(): number {
    return this.selectedPokemon().size;
  }

  isGroupSelected(subRows: PvpRanking[]): boolean {
    if (!subRows.length) return false;
    return subRows.every(sub => sub.id && this.selectedPokemon().has(sub.id));
  }

  constructor() {
    effect(() => {
      const count = this.tableRows().length;
      this.feedsCount.emit(count);
    });
  }

  // ── TOOLBAR US-067 ──────────────────────────────────────────────────
  groupBy = signal<Set<GroupCriterion>>(new Set());

  toggleGroupBy(criterion: GroupCriterion): void {
    const s = new Set(this.groupBy());
    s.has(criterion) ? s.delete(criterion) : s.add(criterion);
    this.groupBy.set(s);
  }

  // Inputs del padre -- estado de toolbar compartido (signal inputs para reactividad en computed)
  readonly sortBy = input<SortField>('none');
  readonly sortDir = input<'asc' | 'desc'>('asc');
  readonly filterMode = input<'all' | 'owned' | 'missing'>('all');
  readonly feedFormat = input<FeedFormat>('full');
  // ────────────────────────────────────────────────────────────────────

  expandedIvGroups = signal<Set<string>>(new Set());

  toggleIvGroup(key: string) {
    const s = new Set(this.expandedIvGroups());
    s.has(key) ? s.delete(key) : s.add(key);
    this.expandedIvGroups.set(s);
  }

  isIvGroupExpanded(key: string): boolean {
    return this.expandedIvGroups().has(key);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['groupByIvs']) {
      this.groupByIvsSig.set(this.groupByIvs);
      if (!this.groupByIvs) this.expandedIvGroups.set(new Set());
    }
  }

  readonly tableRows = computed((): TableRow[] => {
    const data = this.mockData();
    if (data.length === 0) return [];
    const league = this.currentLeague.substring(0, 2).toUpperCase();
    const fmt = this.feedFormat();
    const prefixMap = discriminantPrefixes(data.map(p => p.pokemon));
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
    const feedRows = buildFeedRows(sources, niveles, distances, this.groupByIvsSig());
    const ivKeyToRows = new Map<string, PvpRanking[]>();
    for (const p of data) {
      const k = `${p.atkIV ?? 0}|${p.defIV ?? 0}|${p.hpIV ?? 0}`;
      const arr = ivKeyToRows.get(k) ?? [];
      arr.push(p);
      ivKeyToRows.set(k, arr);
    }
    const seen = new Set<string>();
    let rows: TableRow[] = [];
    let rankCounter = 0;
    for (const feed of feedRows) {
      const feedKey = `${feed.label}|${feed.nivel}|${feed.distance}`;
      if (seen.has(feedKey)) continue;
      seen.add(feedKey);
      rankCounter++;
      const distSuffix = `/${NIVEL_SUFFIX[feed.nivel]}`;
      if (feed.isGroup) {
        const subRows = ivKeyToRows.get(feed.ivKey) ?? [];
        const rep = subRows[0] ?? data[0];
        const topRank = Math.min(...subRows.map(r => r.rank ?? 999));
        const label = applyFormatGrouped(subRows.length, league, topRank, feed.distance, fmt) + distSuffix;
        rows.push({ feedLabel: label, feedKey, rank: rankCounter, pokemon: rep, isGroup: true, groupCount: feed.groupCount ?? subRows.length, subRows, dist: feed.distance, nivel: feed.nivel });
      } else {
        const pokemon = data.find(p => p.pokemon === feed.pokemonName) ?? data[0];
        const label = applyFormat(feed.pokemonName, league, pokemon.rank, feed.distance, fmt, prefixMap.get(feed.pokemonName)) + distSuffix;
        rows.push({ feedLabel: label, feedKey, rank: rankCounter, pokemon, isGroup: false, subRows: [], dist: feed.distance, nivel: feed.nivel });
      }
    }

    // Filtro INV
    const mode = this.filterMode();
    if (mode !== 'all') {
      rows = rows.filter(r => {
        const owned = r.isGroup
          ? r.subRows.some(s => this.inventorySvc.isOwned(this.dexPad(s), this.currentLiga()))
          : this.inventorySvc.isOwned(this.dexPad(r.pokemon), this.currentLiga());
        return mode === 'owned' ? owned : !owned;
      });
    }

    // Sort
    const field = this.sortBy();
    const dir: 1 | -1 = this.sortDir() === 'asc' ? 1 : -1;
    if (field !== 'none') {
      rows = [...rows].sort((a, b) => {
        let cmp = 0;
        if (field === 'name') cmp = a.pokemon.pokemon.localeCompare(b.pokemon.pokemon);
        else if (field === 'rank') cmp = a.rank - b.rank;
        else if (field === 'ivs') {
          cmp = (a.pokemon.atkIV ?? 0) - (b.pokemon.atkIV ?? 0);
          if (cmp === 0) cmp = (a.pokemon.defIV ?? 0) - (b.pokemon.defIV ?? 0);
          if (cmp === 0) cmp = (a.pokemon.hpIV ?? 0) - (b.pokemon.hpIV ?? 0);
        }
        else cmp = (a.pokemon.dex ?? a.pokemon.speciesId as number) - (b.pokemon.dex ?? b.pokemon.speciesId as number);
        return cmp * dir;
      });
    }

    return rows;
  });
}

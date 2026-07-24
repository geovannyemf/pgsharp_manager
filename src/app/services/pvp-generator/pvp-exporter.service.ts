import { Injectable } from '@angular/core';
import { PvpRanking, FeedData } from '../../models/pvp-generator/pvp-ranking.model';

const LEAGUE_ABBR: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };

// Formato fijo 28 chars: [Pokemon8] [Liga2] Rank [###] - [DIST5]
// Ejemplo: "Torterra ML Rank __1 - _10km"
export function formatFeedName(pokemon: string, league: string, rank: number, dist: number): string {
  const pkmn = pokemon.substring(0, 8).padEnd(8, '_');
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = String(rank).padStart(3, '_');
  const distStr = dist === 0 ? 'UNLIM' : (dist + 'km').padStart(5, '_');
  return `${pkmn} ${lg} Rank ${rankStr} - ${distStr}`;
}

@Injectable({ providedIn: 'root' })
export class PvpExporterService {
  generateFeedsJson(rankings: PvpRanking[], league: string, selectedIds?: Set<string>): FeedData[] {
    const abbr = LEAGUE_ABBR[league] ?? league.toUpperCase();
    return rankings
      .filter(r => {
        if (!selectedIds) return true;
        const id = r.id || `${league}-${r.speciesId}`;
        return selectedIds.has(id);
      })
      .map(r => ({
        name: formatFeedName(r.pokemon, abbr, r.rank, 0),
        pokemons: r.evolutionChainDexes?.length ? r.evolutionChainDexes : (r.dex ? [r.dex] : [r.speciesId]),
        minAtk: r.atkIV ?? 0,
        maxAtk: r.atkIV ?? 15,
        minDef: r.defIV ?? 0,
        maxDef: r.defIV ?? 15,
        minSta: r.hpIV ?? 0,
        maxSta: r.hpIV ?? 15,
        level: 1,
        lvmax: Math.floor(r.level),
        notif: true,
      }));
  }

  generateMultiLeagueFeedsJson(
    rankingsByLeague: Map<string, PvpRanking[]>,
    selectedIds?: Set<string>
  ): FeedData[] {
    const allFeeds: FeedData[] = [];

    rankingsByLeague.forEach((rankings, league) => {
      const feeds = this.generateFeedsJson(rankings, league, selectedIds);
      allFeeds.push(...feeds);
    });

    return allFeeds;
  }
}

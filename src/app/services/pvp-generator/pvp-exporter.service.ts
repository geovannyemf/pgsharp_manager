import { Injectable } from '@angular/core';
import { PvpRanking, FeedData } from '../../models/pvp-generator/pvp-ranking.model';

const LEAGUE_ABBR: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };

// Formato: [4letras] [2letras liga] [3digitos rank] - [5chars dist]
// Ejemplo: "Tort ML  21 -  10km"
export function formatFeedName(pokemon: string, league: string, rank: number, dist: number): string {
  const pkmn = pokemon.substring(0, 4).padStart(4, ' ');
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = rank === 0 ? ' NR' : String(rank).padStart(3, ' ');
  const distStr = dist === 0 ? 'UNLIM' : (dist + 'km').padStart(5, ' ');
  return `${pkmn} ${lg} ${rankStr} - ${distStr}`;
}

// Formato agrupado: x# como primer bloque de 4 chars
// Ejemplo: "x3   ML   1 - UNLIM"
export function formatFeedNameGrouped(count: number, league: string, topRank: number, dist: number): string {
  const pkmn = ('x' + count).padEnd(4, ' ');
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = topRank === 0 ? ' NR' : String(topRank).padStart(3, ' ');
  const distStr = dist === 0 ? 'UNLIM' : (dist + 'km').padStart(5, ' ');
  return `${pkmn} ${lg} ${rankStr} - ${distStr}`;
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
        pokemonName: r.pokemon,
        league: abbr,
        rank: r.rank,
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

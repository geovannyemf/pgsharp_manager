import { Injectable, inject } from '@angular/core';
import { PvpApiService } from './pvp-api.service';

export interface ManualFeed {
  pokemonName: string;
  league: 'GL' | 'UL';
  rank: number;
  evolutionChain: number[];
  feedData: {
    name: string;
    pokemons: (string | number)[];
    minAtk: number; maxAtk: number;
    minDef: number; maxDef: number;
    minSta: number; maxSta: number;
    level: number;
    lvmax: number;
    notif: boolean;
  };
}

const LEAGUES: { key: 'GL' | 'UL'; cup: string; cp: number }[] = [
  { key: 'GL', cup: 'great', cp: 1500 },
  { key: 'UL', cup: 'ultra', cp: 2500 },
];

@Injectable({ providedIn: 'root' })
export class PvpManualSearchService {
  private api = inject(PvpApiService);

  async searchPokemonForFeeds(speciesName: string, dexNumber: number): Promise<ManualFeed[]> {
    const nameNorm = speciesName.toLowerCase();

    const [glResults, ulResults] = await Promise.all(
      LEAGUES.map(l => this.api.getLeagueRankings(l.cup, l.cp, 500).catch(() => []))
    );

    const leagueResults = [
      { league: LEAGUES[0], results: glResults },
      { league: LEAGUES[1], results: ulResults },
    ];

    const feeds: ManualFeed[] = [];

    for (const { league, results } of leagueResults) {
      const match = results.find(r =>
        String(r.speciesId).toLowerCase() === nameNorm ||
        r.speciesName?.toLowerCase() === nameNorm
      );

      const rank = match ? (match.scores?.[0]?.rank ?? 1) : 0;
      const evolutionChain: number[] = match?.evolutionChainDexes?.length
        ? match.evolutionChainDexes
        : dexNumber ? [dexNumber] : [];

      feeds.push({
        pokemonName: speciesName,
        league: league.key,
        rank,
        evolutionChain,
        feedData: {
          name: `${speciesName} ${league.key} Rank ${rank || '?'}`,
          pokemons: evolutionChain.length ? evolutionChain : [dexNumber],
          minAtk: match?.baseAtk ?? 0,
          maxAtk: match?.baseAtk ?? 15,
          minDef: match?.baseDef ?? 0,
          maxDef: match?.baseDef ?? 15,
          minSta: match?.baseHp ?? 0,
          maxSta: match?.baseHp ?? 15,
          level: 1,
          lvmax: match?.level ?? 40,
          notif: true,
        },
      });
    }

    return feeds;
  }
}

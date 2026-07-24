import { Injectable, inject } from '@angular/core';
import { PvpApiService } from './pvp-api.service';
import { PvpIvService } from './pvp-iv.service';
import { PvpLevelService } from './pvp-level.service';

export interface ManualFeed {
  pokemonName: string;
  league: 'GL' | 'UL' | 'ML';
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

export function formatFeedName(pokemon: string, league: string, rank: number, dist: number): string {
  const p = pokemon.slice(0, 8).padEnd(8);
  const r = String(rank).padStart(3);
  const d = dist === 0 ? ' Unl' : ` ${String(dist).padStart(2)}km`;
  return `${p} ${league} Rank ${r}${d}`;
}

const LEAGUES: { key: 'GL' | 'UL'; cup: string; cp: number }[] = [
  { key: 'GL', cup: 'great', cp: 1500 },
  { key: 'UL', cup: 'ultra', cp: 2500 },
];

@Injectable({ providedIn: 'root' })
export class PvpManualSearchService {
  private api = inject(PvpApiService);
  private ivs = inject(PvpIvService);
  private levels = inject(PvpLevelService);

  async searchPokemonForFeeds(speciesName: string, dexNumber: number, activeLeagues: Set<'GL' | 'UL' | 'ML'> = new Set(['GL', 'UL', 'ML'])): Promise<ManualFeed[]> {
    const nameNorm = speciesName.toLowerCase();

    const activeLl = LEAGUES.filter(l => activeLeagues.has(l.key));
    const apiResults = await Promise.all(
      activeLl.map(l => this.api.getLeagueRankings(l.cup, l.cp, 500).catch(() => []))
    );
    const leagueResults = activeLl.map((league, i) => ({ league, results: apiResults[i] }));

    const fallbackChain = await this.levels.getEvolutionChainDexes(nameNorm);
    const baseChain = fallbackChain.length ? fallbackChain : (dexNumber ? [dexNumber] : []);

    const feeds: ManualFeed[] = [];

    for (const { league, results } of leagueResults) {
      const match = results.find(r =>
        String(r.speciesId).toLowerCase() === nameNorm ||
        r.speciesName?.toLowerCase() === nameNorm
      );

      const rank = match?.scores?.[0]?.rank ?? 0;
      const evolutionChain: number[] = match?.evolutionChainDexes?.length
        ? match.evolutionChainDexes
        : baseChain;

      // Calcular IVs Rank 1 igual que PvpExporterService: min=max=IV exacto
      let atkIV = 0, defIV = 15, hpIV = 15;
      if (match?.baseAtk && match?.baseDef && match?.baseHp) {
        const ivResult = this.ivs.getRank1IVs(match.baseAtk, match.baseDef, match.baseHp, league.cp);
        atkIV = ivResult.atkIV;
        defIV = ivResult.defIV;
        hpIV = ivResult.hpIV;
      }

      feeds.push({
        pokemonName: speciesName,
        league: league.key,
        rank,
        evolutionChain,
        feedData: {
          name: speciesName,
          pokemons: evolutionChain.length ? evolutionChain : [dexNumber],
          minAtk: atkIV,
          maxAtk: atkIV,
          minDef: defIV,
          maxDef: defIV,
          minSta: hpIV,
          maxSta: hpIV,
          level: 1,
          lvmax: Math.floor(match?.level ?? 40),
          notif: true,
        },
      });
    }

    if (activeLeagues.has('ML')) {
      const evolutionChainMl: number[] = feeds[0]?.evolutionChain?.length
        ? feeds[0].evolutionChain
        : baseChain;

      feeds.push({
        pokemonName: speciesName,
        league: 'ML',
        rank: 1,
        evolutionChain: evolutionChainMl,
        feedData: {
          name: speciesName,
          pokemons: evolutionChainMl.length ? evolutionChainMl : [dexNumber],
          minAtk: 15, maxAtk: 15,
          minDef: 15, maxDef: 15,
          minSta: 15, maxSta: 15,
          level: 1,
          lvmax: 50,
          notif: true,
        },
      });
    }

    return feeds;
  }
}

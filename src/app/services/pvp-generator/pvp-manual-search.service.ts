import { Injectable, inject } from '@angular/core';
import { PvpIvService } from './pvp-iv.service';
import { PvpLevelService } from './pvp-level.service';
import { PvpRankingsService } from './pvp-rankings.service';
import { formatFeedName } from './pvp-exporter.service';

export interface ManualFeed {
  pokemonName: string;
  dex: number;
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

const LEAGUES: { key: 'GL' | 'UL'; cup: string; cp: number }[] = [
  { key: 'GL', cup: 'great', cp: 1500 },
  { key: 'UL', cup: 'ultra', cp: 2500 },
];

@Injectable({ providedIn: 'root' })
export class PvpManualSearchService {
  private rankings = inject(PvpRankingsService);
  private ivs = inject(PvpIvService);
  private levels = inject(PvpLevelService);

  async warmupCache(activeLeagues: Set<'GL' | 'UL' | 'ML'>): Promise<void> {
    const toWarm = LEAGUES.filter(l => activeLeagues.has(l.key));
    await Promise.all(toWarm.map(l => this.rankings.fetchLeagueRankings(l.cup, l.cp, false).catch(() => {})));
    await this.levels.fetchGameMaster().catch(() => {});
  }

  async searchPokemonForFeeds(speciesName: string, dexNumber: number, activeLeagues: Set<'GL' | 'UL' | 'ML'> = new Set(['GL', 'UL', 'ML']), selectedDexes?: number[]): Promise<ManualFeed[]> {
    const nameNorm = speciesName.toLowerCase();

    const activeLl = LEAGUES.filter(l => activeLeagues.has(l.key));

    // Obtener ranking completo (cacheado) + base stats del gamemaster (cacheado)
    // Sin slice — necesitamos buscar en todo el ranking para encontrar cualquier pokemon
    const [rankingResults, speciesData, fallbackChain] = await Promise.all([
      Promise.all(activeLl.map(l => this.rankings.fetchLeagueRankings(l.cup, l.cp).catch(() => []))),
      this.levels.findSpecies(nameNorm),
      this.levels.getEvolutionChainDexes(nameNorm),
    ]);

    const leagueResults = activeLl.map((league, i) => ({ league, results: rankingResults[i] }));
    const fullChain = fallbackChain.length ? fallbackChain : (dexNumber ? [dexNumber] : []);
    const baseChain = selectedDexes?.length ? selectedDexes : fullChain;

    // Base stats del gamemaster — fuente correcta para calcular IVs
    const baseAtk = speciesData?.baseStats?.atk;
    const baseDef = speciesData?.baseStats?.def;
    const baseHp  = speciesData?.baseStats?.hp;

    const feeds: ManualFeed[] = [];

    for (const { league, results } of leagueResults) {
      const match = results.find(r =>
        String(r.speciesId).toLowerCase() === nameNorm ||
        r.name?.toLowerCase() === nameNorm
      );

      const rank = match?.rank ?? 0;
      const evolutionChain: number[] = baseChain;

      let atkIV = 0, defIV = 15, hpIV = 15, lvmax = 40;
      if (baseAtk && baseDef && baseHp) {
        const ivResult = this.ivs.getRank1IVs(baseAtk, baseDef, baseHp, league.cp);
        atkIV  = ivResult.atkIV;
        defIV  = ivResult.defIV;
        hpIV   = ivResult.hpIV;
        lvmax  = Math.floor(ivResult.level);
      }

      feeds.push({
        pokemonName: speciesName,
        dex: dexNumber,
        league: league.key,
        rank,
        evolutionChain,
        feedData: {
          name: formatFeedName(speciesName, league.key, rank || 0, 0),
          pokemons: evolutionChain.length ? evolutionChain : [dexNumber],
          minAtk: atkIV,
          maxAtk: atkIV,
          minDef: defIV,
          maxDef: defIV,
          minSta: hpIV,
          maxSta: hpIV,
          level: 1,
          lvmax,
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
        dex: dexNumber,
        league: 'ML',
        rank: 1,
        evolutionChain: evolutionChainMl,
        feedData: {
          name: formatFeedName(speciesName, 'ML', 1, 0),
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

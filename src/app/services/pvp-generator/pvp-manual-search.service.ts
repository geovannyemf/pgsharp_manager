import { Injectable, inject } from '@angular/core';
import { PvpIvService } from './pvp-iv.service';
import { PvpLevelService } from './pvp-level.service';
import { PvpRankingsService } from './pvp-rankings.service';
import { applyFormat, discriminantPrefixes } from './pvp-exporter.service';

export interface ManualFeed {
  pokemonName: string;
  dex: number;
  league: 'GL' | 'UL' | 'ML';
  rank: number;
  cp: number;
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

    // Cargar stats de cada miembro por dex (busqueda por p['dex'], cacheado)
    const gm = await this.levels.fetchGameMaster();
    const memberSpecies = baseChain.map(d => gm.find(p => p['dex'] === d));

    const memberNames = memberSpecies.map(m => (m?.speciesId as string) ?? nameNorm);
    const prefixMap = discriminantPrefixes(memberNames);

    const feeds: ManualFeed[] = [];

    for (let i = 0; i < memberSpecies.length; i++) {
      const member = memberSpecies[i];
      const memberDex = member?.['dex'] as number ?? 0;
      const posInChain = fullChain.indexOf(memberDex);
      const feedPokemons = fullChain.length ? fullChain : [memberDex];
      const memberName: string = (member?.speciesId as string) ?? nameNorm;
      const memberAtk = member?.baseStats?.atk;
      const memberDef = member?.baseStats?.def;
      const memberHp  = member?.baseStats?.hp;

      for (const { league, results } of leagueResults) {
        const match = results.find(r =>
          String(r.speciesId).toLowerCase() === memberName.toLowerCase() ||
          r.name?.toLowerCase() === memberName.toLowerCase()
        );
        const rank = match?.rank ?? 0;

        let atkIV = 0, defIV = 15, hpIV = 15, lvmax = 40, cp = 0;
        if (memberAtk && memberDef && memberHp) {
          const ivResult = this.ivs.getRank1IVs(memberAtk, memberDef, memberHp, league.cp);
          atkIV  = ivResult.atkIV;
          defIV  = ivResult.defIV;
          hpIV   = ivResult.hpIV;
          lvmax  = Math.floor(ivResult.level);
          cp     = ivResult.cp;
        }

        feeds.push({
          pokemonName: memberName,
          dex: memberDex,
          league: league.key,
          rank,
          cp,
          evolutionChain: feedPokemons.map(Number),
          feedData: {
            name: applyFormat(memberName, league.key, rank || 0, 0, 'full', prefixMap.get(memberName)),
            pokemons: feedPokemons,
            minAtk: atkIV, maxAtk: atkIV,
            minDef: defIV, maxDef: defIV,
            minSta: hpIV,  maxSta: hpIV,
            level: 1,
            lvmax,
            notif: true,
          },
        });
      }

      if (activeLeagues.has('ML')) {
        const mlCp = (memberAtk && memberDef && memberHp)
          ? this.ivs.getRank1IVs(memberAtk, memberDef, memberHp, Infinity).cp
          : 0;
        feeds.push({
          pokemonName: memberName,
          dex: memberDex,
          league: 'ML',
          rank: 1,
          cp: mlCp,
          evolutionChain: feedPokemons.map(Number),
          feedData: {
            name: applyFormat(memberName, 'ML', 1, 0, 'full', prefixMap.get(memberName)),
            pokemons: feedPokemons,
            minAtk: 15, maxAtk: 15,
            minDef: 15, maxDef: 15,
            minSta: 15, maxSta: 15,
            level: 1,
            lvmax: 50,
            notif: true,
          },
        });
      }
    }

    return feeds;
  }
}

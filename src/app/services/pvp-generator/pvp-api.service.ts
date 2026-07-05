import { Injectable, inject } from '@angular/core';
import { PvpResponse } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpRankingsService } from './pvp-rankings.service';
import { PvpLevelService } from './pvp-level.service';
import { PvpIvService } from './pvp-iv.service';

/**
 * PVP API Service
 * Fetches real ranking data from PVPoke GitHub CDN
 */
@Injectable({ providedIn: 'root' })
export class PvpApiService {
  private rankings = inject(PvpRankingsService);
  private levels = inject(PvpLevelService);
  private ivs = inject(PvpIvService);

  // Map league keys to CP limits
  private readonly leagueCpLimits: Record<string, number> = {
    great: 1500,
    ultra: 2500,
    master: Infinity,
    electric: 1500, // Cup defaults to Great League CP limit
    fantasy: 2500,
    spring: Infinity,
  };

  async getLeagueRankings(
    cup: string,
    topN: number = 10,
    minLevel: number = 1,
    maxLevel: number = 51
  ): Promise<PvpResponse[]> {
    try {
      // Determine which league to fetch based on cup
      const leagueKey = this.mapCupToLeague(cup);
      const cpLimit = this.leagueCpLimits[cup] || 1500;

      // Fetch real rankings from PVPoke
      const normalized = await this.rankings.fetchLeagueRankings(leagueKey);

      if (!normalized || !Array.isArray(normalized)) {
        throw new Error('Invalid response format from PVPoke');
      }

      // Enrich each ranking with optimal level
      const enriched = await Promise.all(
        normalized.slice(0, topN).map(async ranking => {
          const levelInfo = await this.levels.getOptimalLevel(
            ranking.speciesId,
            cpLimit,
            ranking.stats.atk,
            ranking.stats.def,
            ranking.stats.hp
          );

          // Convert to PvpResponse format
          // Nota: baseAtk/baseDef/baseHp son los stats en combate de PVPoke (con IVs aplicados),
          // NO los base stats del gamemaster. Los base stats reales se obtienen via PvpLevelService.
          const speciesData = await this.levels['findSpecies'](ranking.speciesId);
          return {
            speciesId: ranking.speciesId,
            speciesName: ranking.name,
            types: [],
            attack: ranking.stats.atk,
            defense: ranking.stats.def,
            hp: ranking.stats.hp,
            rating: ranking.score,
            scores: [
              {
                rank: ranking.rank,
                rating: ranking.score,
                capped: levelInfo.level < maxLevel,
              },
            ],
            level: levelInfo.level,
            cp: levelInfo.cp,
            dex: speciesData?.['dex'],
            baseAtk: speciesData?.baseStats?.atk,
            baseDef: speciesData?.baseStats?.def,
            baseHp: speciesData?.baseStats?.hp,
          } as PvpResponse;
        })
      );

      return enriched;
    } catch (error) {
      console.error(`Error fetching ${cup}:`, error);
      throw error;
    }
  }

  /**
   * Map cup name to league key
   * Some cups use the same league (e.g., electric cup = great league)
   */
  private mapCupToLeague(cup: string): string {
    const cupToLeague: Record<string, string> = {
      great: 'great',
      ultra: 'ultra',
      master: 'master',
      electric: 'great', // Electric cup uses Great League rankings
      fantasy: 'ultra', // Fantasy cup uses Ultra League rankings
      spring: 'master', // Spring cup uses Master League rankings
    };
    return cupToLeague[cup.toLowerCase()] || 'great';
  }
}

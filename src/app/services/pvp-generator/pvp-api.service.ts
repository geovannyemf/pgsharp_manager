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

  async getLeagueRankings(
    cup: string,
    cpLimit: number = 1500,
    topN: number = 10,
    maxLevel: number = 51
  ): Promise<PvpResponse[]> {
    try {
      const normalized = await this.rankings.fetchLeagueRankings(cup, cpLimit);

      if (!normalized || !Array.isArray(normalized)) {
        throw new Error('Invalid response format from PVPoke');
      }

      // Pre-fetch gamemaster antes del Promise.all para evitar N descargas paralelas (US-011)
      await this.levels.fetchGameMaster();

      // Enrich each ranking with base stats and rank-1 IVs/level from gamemaster
      const enriched = await Promise.all(
        normalized.slice(0, topN).map(async ranking => {
          const speciesData = await this.levels['findSpecies'](ranking.speciesId);
          const evolutionChainDexes = await this.levels.getEvolutionChainDexes(ranking.speciesId);

          const baseAtk = speciesData?.baseStats?.atk;
          const baseDef = speciesData?.baseStats?.def;
          const baseHp  = speciesData?.baseStats?.hp;

          // Calcula nivel y CP correctos usando base stats reales + IVs rank 1
          let level = 1;
          let cp = 0;
          if (baseAtk && baseDef && baseHp) {
            const rank1 = this.ivs.getRank1IVs(baseAtk, baseDef, baseHp, cpLimit);
            level = rank1.level;
            cp    = rank1.cp;
          }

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
                capped: level < maxLevel,
              },
            ],
            level,
            cp,
            dex: speciesData?.['dex'],
            baseAtk,
            baseDef,
            baseHp,
            evolutionChainDexes,
          } as PvpResponse;
        })
      );

      return enriched;
    } catch (error) {
      console.error(`Error fetching ${cup}:`, error);
      throw error;
    }
  }

}

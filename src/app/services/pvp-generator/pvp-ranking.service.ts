import { Injectable, inject } from '@angular/core';
import { PvpApiService } from './pvp-api.service';
import { PvpTransformerService } from './pvp-transformer.service';
import { NotifService } from '../notif.service';
import { PvpRanking } from '../../models/pvp-generator/pvp-ranking.model';

@Injectable({ providedIn: 'root' })
export class PvpRankingService {
  private api = inject(PvpApiService);
  private transformer = inject(PvpTransformerService);
  private notif = inject(NotifService);

  async fetchLeagueRankings(
    cup: string,
    topN: number = 10,
    minLevel: number = 1,
    maxLevel: number = 51,
    onProgress?: (message: string, type: 'ok' | 'error') => void
  ): Promise<PvpRanking[]> {
    try {
      onProgress?.(`Obteniendo datos de ${cup}...`, 'ok');
      const rawData = await this.api.getLeagueRankings(cup, topN, minLevel, maxLevel);
      const transformed = this.transformer.transform(rawData, cup);
      onProgress?.(`✓ ${cup}: ${topN} pokémon obtenidos`, 'ok');
      return transformed;
    } catch (error) {
      onProgress?.(`✗ ${cup}: error al obtener datos`, 'error');
      throw error;
    }
  }

  async fetchMultipleLeagues(
    cups: string[],
    topN: number = 10,
    onProgress?: (message: string, type: 'ok' | 'error') => void
  ): Promise<Map<string, PvpRanking[]>> {
    const results = new Map<string, PvpRanking[]>();

    for (const cup of cups) {
      try {
        const rankings = await this.fetchLeagueRankings(cup, topN, 1, 51, onProgress);
        results.set(cup, rankings);
      } catch (error) {
        console.error(`Failed to fetch ${cup}:`, error);
      }
    }

    return results;
  }
}

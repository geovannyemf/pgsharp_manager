import { Injectable, inject } from '@angular/core';
import { PvpApiService } from './pvp-api.service';
import { PvpTransformerService } from './pvp-transformer.service';
import { NotifService } from '../notif.service';
import { PvpRanking, CupDefinition } from '../../models/pvp-generator/pvp-ranking.model';
import { CupNotAvailableError } from './pvp-rankings.service';

@Injectable({ providedIn: 'root' })
export class PvpRankingService {
  private api = inject(PvpApiService);
  private transformer = inject(PvpTransformerService);
  private notif = inject(NotifService);

  async fetchLeagueRankings(
    cup: string,
    cpLimit: number = 1500,
    topN: number = 10,
    onProgress?: (message: string, type: 'ok' | 'error') => void
  ): Promise<PvpRanking[]> {
    try {
      onProgress?.(`Obteniendo datos de ${cup}...`, 'ok');
      const rawData = await this.api.getLeagueRankings(cup, cpLimit, topN);
      const transformed = this.transformer.transform(rawData, cup);
      onProgress?.(`✓ ${cup}: ${topN} pokemon obtenidos`, 'ok');
      return transformed;
    } catch (error) {
      if (error instanceof CupNotAvailableError) {
        onProgress?.(`✗ ${cup}: cup no disponible`, 'error');
      } else {
        onProgress?.(`✗ ${cup}: error al obtener datos`, 'error');
      }
      throw error;
    }
  }

  async fetchMultipleLeagues(
    cups: CupDefinition[],
    topN: number = 10,
    onProgress?: (message: string, type: 'ok' | 'error') => void
  ): Promise<Map<string, PvpRanking[]>> {
    const results = new Map<string, PvpRanking[]>();

    for (const cup of cups) {
      try {
        const rankings = await this.fetchLeagueRankings(cup.name, cup.league, topN, onProgress);
        results.set(cup.name, rankings);
      } catch (error) {
        console.error(`Failed to fetch ${cup.name}:`, error);
      }
    }

    return results;
  }
}

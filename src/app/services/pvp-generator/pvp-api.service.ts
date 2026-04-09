import { Injectable, inject } from '@angular/core';
import { PvpResponse } from '../../models/pvp-generator/pvp-ranking.model';
import { PvpMockDataService } from './pvp-mock-data.service';

/**
 * PVP API Service
 * Currently uses mock data (TODO: integrate real PVPoke API when endpoint is available)
 */
@Injectable({ providedIn: 'root' })
export class PvpApiService {
  private mockData = inject(PvpMockDataService);

  async getLeagueRankings(
    cup: string,
    topN: number = 10,
    minLevel: number = 1,
    maxLevel: number = 51
  ): Promise<PvpResponse[]> {
    try {
      // TODO: Replace with real PVPoke API call
      // Current: Using mock data for MVP
      // Issue: PVPoke doesn't expose public JSON API endpoint
      const data = await this.mockData.getMockLeagueData(cup, topN);

      if (!data || !Array.isArray(data)) {
        throw new Error('Invalid response format');
      }

      return data.slice(0, topN);
    } catch (error) {
      console.error(`Error fetching ${cup}:`, error);
      throw error;
    }
  }
}

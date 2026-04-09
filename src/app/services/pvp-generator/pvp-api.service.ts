import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { timeout, retry } from 'rxjs/operators';
import { PvpResponse } from '../../models/pvp-generator/pvp-ranking.model';

@Injectable({ providedIn: 'root' })
export class PvpApiService {
  constructor(private http: HttpClient) {}

  async getLeagueRankings(
    cup: string,
    topN: number = 10,
    minLevel: number = 1,
    maxLevel: number = 51
  ): Promise<PvpResponse[]> {
    try {
      const url = `https://pvpoke.com/data/rankings/${cup}/overall/`;
      const response = await firstValueFrom(
        this.http.get<any>(url).pipe(
          timeout(5000),
          retry(1)
        )
      );

      if (!response || !Array.isArray(response)) {
        throw new Error('Invalid response format');
      }

      return response.slice(0, topN);
    } catch (error) {
      console.error(`Error fetching ${cup}:`, error);
      throw error;
    }
  }
}

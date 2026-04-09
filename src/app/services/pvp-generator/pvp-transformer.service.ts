import { Injectable } from '@angular/core';
import { PvpRanking, PvpResponse } from '../../models/pvp-generator/pvp-ranking.model';

@Injectable({ providedIn: 'root' })
export class PvpTransformerService {
  transform(rawData: PvpResponse[], league: string): PvpRanking[] {
    return rawData.map((item, index) => {
      const bestScore = item.scores?.[0] || { rating: 0 };
      return {
        rank: index + 1,
        pokemon: item.speciesName,
        speciesId: item.speciesId,
        atk: item.attack || 0,
        def: item.defense || 0,
        hp: item.hp || 0,
        level: 51,
        cp: 0,
        score: bestScore.rating || 0,
        id: `${league}-${item.speciesId}`,
      };
    });
  }
}

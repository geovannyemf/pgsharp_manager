import { Injectable } from '@angular/core';
import { PvpRanking, FeedData } from '../../models/pvp-generator/pvp-ranking.model';

@Injectable({ providedIn: 'root' })
export class PvpExporterService {
  generateFeedsJson(rankings: PvpRanking[], league: string, selectedIds?: Set<string>): FeedData[] {
    return rankings
      .filter(r => {
        if (!selectedIds) return true;
        const id = r.id || `${league}-${r.speciesId}`;
        return selectedIds.has(id);
      })
      .map(r => ({
        name: `[PVP ${league.toUpperCase()} #${r.rank}] ${r.pokemon}`,
        pokemons: r.dex ? [r.dex] : [r.speciesId],
        minAtk: r.atkIV ?? r.atk,
        maxAtk: r.atkIV ?? r.atk,
        minDef: r.defIV ?? r.def,
        maxDef: r.defIV ?? r.def,
        minSta: r.hpIV ?? r.hp,
        maxSta: r.hpIV ?? r.hp,
        level: 1,
        lvmax: r.level,
        notif: true,
      }));
  }

  generateMultiLeagueFeedsJson(
    rankingsByLeague: Map<string, PvpRanking[]>,
    selectedIds?: Set<string>
  ): FeedData[] {
    const allFeeds: FeedData[] = [];

    rankingsByLeague.forEach((rankings, league) => {
      const feeds = this.generateFeedsJson(rankings, league, selectedIds);
      allFeeds.push(...feeds);
    });

    return allFeeds;
  }
}

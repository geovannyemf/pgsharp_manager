import { Injectable } from '@angular/core';

// PVPoke rankings JSON schema (confirmed 2026-12-05, fetch directo):
// leads/ switches/ closers/:  { speciesId, speciesName, rating(0-600+), score(0-100),
//   moveset[], matchups[]{opponent,rating,opRating?}, counters[]{opponent,rating,opRating?},
//   moves:{fastMoves[{moveId,uses}],chargedMoves[{moveId,uses}]} }
// overall/ adds: stats{product,atk,def,hp}, editorScore
// DOES NOT exist: scores[], types[] -- types come from pokemon.json gamemaster
// speciesId format: suffix style -- "stunfisk_galarian" NOT "galarian_stunfisk"
// Known aliases to watch: stunfisk_galarian, mewtwo_armored, giratina_altered, giratina_origin

export class CupNotAvailableError extends Error {
  constructor(cup: string) {
    super(`Cup not available: ${cup}`);
    this.name = 'CupNotAvailableError';
  }
}

interface PVPokeRawRanking {
  speciesId: string | number; // PVPoke uses string IDs like "quagsire"
  speciesName: string;
  stats?: {
    atk: number;
    def: number;
    hp?: number;
    product?: number;
  };
  rating?: number;
  score?: number;
  scores?: number[]; // only in overall/: [0]=leads,[1]=closers,[2]=switches,[3]=chargers,[4]=attackers,[5]=consistency
  moveset?: string[];
  matchups?: Array<{
    opponent: string;
    rating?: number;
    opRating?: number;
  }>;
  counters?: Array<{
    opponent: string;
    rating?: number;
    opRating?: number;
  }>;
}

interface NormalizedRanking {
  rank: number;
  speciesId: string;
  name: string;
  score: number;       // percentile 0-100 (normalized meta position)
  rating: number;      // battle rating 0-600+ (simulated score, NOT same as score)
  types: string[];     // populated from gamemaster/pokemon.json, NOT from this JSON
  stats: {
    atk: number;
    def: number;
    hp: number;
    statProduct?: number;
  };
  scores: number[];  // [0]=leadScore,[1]=closerScore,[2]=switchScore -- only populated from overall/
  moveset: string[];
  topMatchups: Array<{ opponent: string; rating?: number }>;
  topCounters: Array<{ opponent: string; rating?: number }>;
}

export const SCORES_IDX = { lead: 0, closer: 1, switch: 2, consistency: 5 } as const;

const BASE_URL = 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings';

// great/ultra/master usan 'all' como path en PVPoke
const CUP_PATH: Record<string, string> = { great: 'all', ultra: 'all', master: 'all' };

function rankingsUrl(cup: string, cpLimit: number): string {
  const path = CUP_PATH[cup] ?? cup;
  const cp = isFinite(cpLimit) ? cpLimit : 10000;
  return `${BASE_URL}/${path}/overall/rankings-${cp}.json`;
}

@Injectable({ providedIn: 'root' })
export class PvpMetaService {
  private cache = new Map<string, NormalizedRanking[]>();
  private abortControllers = new Map<string, AbortController>();

  async fetchLeagueRankings(
    cup: string,
    cpLimit: number = 1500,
    cancelPrevious = true
  ): Promise<NormalizedRanking[]> {
    const cacheKey = `${cup}-${cpLimit}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    if (cancelPrevious && this.abortControllers.has(cup)) {
      this.abortControllers.get(cup)?.abort();
    }

    const controller = new AbortController();
    this.abortControllers.set(cup, controller);

    const url = rankingsUrl(cup, cpLimit);

    try {
      const response = await fetch(url, { signal: controller.signal });

      if (response.status === 404) {
        throw new CupNotAvailableError(cup);
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as PVPokeRawRanking[];

      if (!Array.isArray(data)) {
        throw new Error('Invalid response format - expected array');
      }

      // Normalize each ranking
      const normalized = data.map((raw, index) =>
        this.normalizePokemon(raw, index + 1)
      );

      this.cache.set(cacheKey, normalized);
      return normalized;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Normalize raw PVPoke data to standard format
   */
  private normalizePokemon(
    raw: PVPokeRawRanking,
    rank: number
  ): NormalizedRanking {
    // Use rating (main score from PVPoke) or score as fallback
    const score = raw.rating ?? raw.score ?? 0;

    return {
      rank,
      speciesId: String(raw.speciesId),
      name: raw.speciesName,
      score: raw.score ?? 0,
      rating: raw.rating ?? 0,
      types: [],  // populated externally from gamemaster/pokemon.json
      stats: {
        atk: raw.stats?.atk ?? 0,
        def: raw.stats?.def ?? 0,
        hp: raw.stats?.hp ?? 0,
        statProduct: raw.stats?.product,
      },
      scores: raw.scores ?? [],
      moveset: raw.moveset ?? [],
      topMatchups: (raw.matchups ?? [])
        .slice(0, 5)
        .map(m => ({ opponent: m.opponent, rating: m.rating })),
      topCounters: (raw.counters ?? [])
        .slice(0, 5)
        .map(c => ({ opponent: c.opponent, rating: c.rating })),
    };
  }

  /**
   * Clear cache for a specific league or all
   */
  clearCache(leagueKey?: string): void {
    if (leagueKey) {
      this.cache.delete(leagueKey);
    } else {
      this.cache.clear();
    }
  }

}

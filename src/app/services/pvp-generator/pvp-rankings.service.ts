import { Injectable } from '@angular/core';

export class CupNotAvailableError extends Error {
  constructor(cup: string) {
    super(`Cup not available: ${cup}`);
    this.name = 'CupNotAvailableError';
  }
}

interface PVPokeRawRanking {
  speciesId: string | number; // PVPoke uses string IDs like "quagsire"
  speciesName: string;
  types?: string[];
  stats?: {
    atk: number;
    def: number;
    hp?: number;
    product?: number;
  };
  rating?: number; // Main score
  score?: number; // Alternative score field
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
  speciesId: string; // Keep as string for PVPoke compatibility
  name: string;
  score: number;
  stats: {
    atk: number;
    def: number;
    hp: number;
    statProduct?: number;
  };
  moveset: string[];
  topMatchups: Array<{ opponent: string }>;
  topCounters: Array<{ opponent: string }>;
}

const BASE_URL = 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings';

// great/ultra/master usan 'all' como path en PVPoke
const CUP_PATH: Record<string, string> = { great: 'all', ultra: 'all', master: 'all' };

function rankingsUrl(cup: string, cpLimit: number): string {
  const path = CUP_PATH[cup] ?? cup;
  const cp = isFinite(cpLimit) ? cpLimit : 10000;
  return `${BASE_URL}/${path}/overall/rankings-${cp}.json`;
}

@Injectable({ providedIn: 'root' })
export class PvpRankingsService {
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
      score,
      stats: {
        atk: raw.stats?.atk ?? 0,
        def: raw.stats?.def ?? 0,
        hp: raw.stats?.hp ?? 0, // PVPoke uses 'hp', not 'sta'
        statProduct: raw.stats?.product,
      },
      moveset: raw.moveset ?? [],
      topMatchups: (raw.matchups ?? [])
        .slice(0, 3)
        .map(m => ({
          opponent: m.opponent,
        })),
      topCounters: (raw.counters ?? [])
        .slice(0, 3)
        .map(c => ({
          opponent: c.opponent,
        })),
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

import { Injectable } from '@angular/core';

/**
 * PVP Rankings Service
 * Fetches real ranking data from PVPoke GitHub CDN
 * No auth required - all files are publicly available
 */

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

const LEAGUES = {
  great: {
    key: 'great',
    label: 'Great League (1500)',
    cpLimit: 1500,
    url: 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings/all/overall/rankings-1500.json',
  },
  ultra: {
    key: 'ultra',
    label: 'Ultra League (2500)',
    cpLimit: 2500,
    url: 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings/all/overall/rankings-2500.json',
  },
  master: {
    key: 'master',
    label: 'Master League (Unlimited)',
    cpLimit: Infinity,
    url: 'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/rankings/all/overall/rankings-10000.json',
  },
};

@Injectable({ providedIn: 'root' })
export class PvpRankingsService {
  private cache = new Map<string, NormalizedRanking[]>();
  private abortControllers = new Map<string, AbortController>();

  /**
   * Fetch and normalize league rankings
   * @param leagueKey - 'great' | 'ultra' | 'master'
   * @param cancelPrevious - Cancel previous fetch if still pending
   */
  async fetchLeagueRankings(
    leagueKey: string,
    cancelPrevious = true
  ): Promise<NormalizedRanking[]> {
    const league = LEAGUES[leagueKey as keyof typeof LEAGUES];
    if (!league) {
      throw new Error(`Unknown league: ${leagueKey}`);
    }

    // Return from cache if available
    if (this.cache.has(leagueKey)) {
      return this.cache.get(leagueKey)!;
    }

    // Cancel previous request for this league if requested
    if (cancelPrevious && this.abortControllers.has(leagueKey)) {
      this.abortControllers.get(leagueKey)?.abort();
    }

    // Create new abort controller
    const controller = new AbortController();
    this.abortControllers.set(leagueKey, controller);

    try {
      const response = await fetch(league.url, {
        signal: controller.signal,
      });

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

      // Cache result
      this.cache.set(leagueKey, normalized);

      return normalized;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        console.log(`Fetch cancelled for ${leagueKey}`);
        return [];
      }
      console.error(`Error fetching ${leagueKey} rankings:`, error);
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

  /**
   * Get available leagues
   */
  getLeagues() {
    return LEAGUES;
  }
}

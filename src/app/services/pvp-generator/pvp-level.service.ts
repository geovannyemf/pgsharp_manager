import { Injectable } from '@angular/core';
import { CP_MULTIPLIERS } from './pvp-iv.service';
import { CupDefinition, CupGroup } from '../../models/pvp-generator/pvp-ranking.model';

interface GameMasterSpecies {
  speciesId: string | number;
  speciesName: string;
  baseStats: {
    atk: number;
    def: number;
    hp: number;
  };
  [key: string]: any;
}

type GameMaster = GameMasterSpecies[];

const CUP_CP_FALLBACK: Record<string, number> = {
  catch:    1500,
  little:    500,
  fantasy:  2500,
  premier: 10000,
  remix:    1500,
  retro:    1500,
  summer:   1500,
  sunshine: 1500,
  electric: 1500,
  spring:  10000,
  maelstrom: 1500,
  equinox:   1500,
  gobattleleague: 1500,
  championshipseries: 1500,
  naic2026: 1500,
  spellcraft: 1500,
  bayou: 1500,
  // UL cups sin campo league en gamemaster
  bfretro:  2500,
  ligaultra: 2500,
  // ML cups sin campo league en gamemaster
  battlefrontiermaster: 10000,
  coupedusillage: 10000,
};

const CUP_EMOJI: Record<string, string> = {
  // bases
  great:   '🏆',
  ultra:   '💎',
  master:  '👑',
  little:  '🐣',
  // gl cups
  catch:   '🎣',
  remix:   '🌀',
  retro:   '⏪',
  summer:  '☀️',
  sunshine: '🌞',
  electric: '⚡',
  bastille: '🗼',
  cosy:    '☕',
  equinox: '⚖️',
  maelstrom: '🌊',
  bayou:   '🐊',
  // ul cups
  fantasy: '🦋',
  spellcraft: '🔮',
  bfretro: '⏪',
  ligaultra: '💫',
  // ml cups
  premier: '🏅',
  battlefrontiermaster: '🌐',
  coupedusillage: '🌊',
  copadiluvio: '💧',
  // catch-all
  gobattleleague: '⚔️',
  championshipseries: '🎖️',
  naic2026: '🏟️',
  classic: '📜',
  mega: '⬆️',
  tsuki: '🌙',
};

const BASE_CUPS: CupDefinition[] = [
  { name: 'little', title: 'Little Cup',   league: 500,   group: 'little', emoji: '🐣', base: true },
  { name: 'great',  title: 'Great League', league: 1500,  group: 'great',  emoji: '🏆', base: true },
  { name: 'ultra',  title: 'Ultra League', league: 2500,  group: 'ultra',  emoji: '💎', base: true },
  { name: 'master', title: 'Master League',league: 10000, group: 'master', emoji: '👑', base: true },
];

function resolveGroup(league: number): CupGroup {
  if (league <= 500)  return 'little';
  if (league <= 1500) return 'great';
  if (league <= 2500) return 'ultra';
  return 'master';
}

@Injectable({ providedIn: 'root' })
export class PvpLevelService {
  private gameMaster: GameMaster | null = null;
  private gameMasterPromise: Promise<GameMaster> | null = null;
  private cupsCache: CupDefinition[] | null = null;
  private movesCache: Record<string, string> | null = null;
  private gameMasterUrl =
    'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster/pokemon.json';
  private cupsUrl =
    'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster.json';
  private movesUrl =
    'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster/moves.json';

  async fetchGameMaster(): Promise<GameMaster> {
    if (this.gameMaster) return this.gameMaster;
    if (!this.gameMasterPromise) {
      this.gameMasterPromise = fetch(this.gameMasterUrl)
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${r.statusText}`);
          return r.json();
        })
        .then(data => {
          this.gameMaster = data as GameMaster;
          return this.gameMaster;
        })
        .catch(err => {
          this.gameMasterPromise = null;
          console.error('Error fetching GameMaster:', err);
          throw err;
        });
    }
    return this.gameMasterPromise;
  }

  async fetchMoves(): Promise<Record<string, string>> {
    if (this.movesCache) return this.movesCache;
    const data = await fetch(this.movesUrl).then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}: ${r.statusText}`);
      return r.json();
    });
    this.movesCache = Object.fromEntries(
      (data as Array<{ moveId: string; type: string }>).map(m => [m.moveId, m.type])
    );
    return this.movesCache;
  }

  /**
   * Calculate optimal level for a Pokémon in a given league
   * @param speciesId - Pokémon species ID (string or number)
   * @param leagueCpLimit - CP limit for the league (1500, 2500, or unlimited)
   * @param baseAtk - Base attack stat (if GameMaster not available)
   * @param baseDef - Base defense stat
   * @param baseSta - Base stamina/HP stat
   * @returns Object with optimal level and CP
   */
  async getOptimalLevel(
    speciesId: string | number,
    leagueCpLimit: number,
    baseAtk?: number,
    baseDef?: number,
    baseSta?: number
  ): Promise<{
    level: number;
    cp: number;
  }> {
    // Try to get stats from GameMaster if not provided
    let stats = { baseAtk, baseDef, baseSta };
    if (!baseAtk || !baseDef || !baseSta) {
      const species = await this.findSpecies(speciesId);
      if (species?.baseStats) {
        stats = {
          baseAtk: baseAtk ?? species.baseStats.atk,
          baseDef: baseDef ?? species.baseStats.def,
          baseSta: baseSta ?? species.baseStats.hp,
        };
      }
    }

    if (!stats.baseAtk || !stats.baseDef || !stats.baseSta) {
      console.warn(`Missing base stats for species ${speciesId}`);
      return { level: 50, cp: 0 };
    }

    // Iterate through levels in 0.5 increments (100 levels total)
    let maxLevel = 1;
    let maxCp = 0;

    for (let i = 0; i < CP_MULTIPLIERS.length; i++) {
      const level = 1 + i * 0.5;
      const cp = this.calculateCP(
        stats.baseAtk!,
        stats.baseDef!,
        stats.baseSta!,
        CP_MULTIPLIERS[i]
      );

      if (cp <= leagueCpLimit) {
        maxLevel = level;
        maxCp = cp;
      } else {
        break;
      }
    }

    return { level: maxLevel, cp: maxCp };
  }

  /**
   * Calculate CP from base stats and multiplier
   * Formula from Pokémon GO
   */
  private calculateCP(
    baseAtk: number,
    baseDef: number,
    baseSta: number,
    multiplier: number
  ): number {
    return Math.max(10, Math.floor(
      (baseAtk * Math.sqrt(baseDef) * Math.sqrt(baseSta) * multiplier * multiplier) / 10
    ));
  }

  async getSpeciesIdByDex(dex: number): Promise<string | undefined> {
    const gm = await this.fetchGameMaster();
    return gm.find(p => p['dex'] === dex)?.speciesId as string | undefined;
  }

  /**
   * Find species in GameMaster by ID (string or number)
   */
  async findSpecies(speciesId: string | number): Promise<GameMasterSpecies | undefined> {
    const gm = await this.fetchGameMaster();
    // PVPoke usa speciesId como string ("lickilicky"), el gamemaster tambien lo tiene como string
    const strId = String(speciesId).toLowerCase();
    return gm.find(p => String(p.speciesId).toLowerCase() === strId);
  }

  /**
   * Returns dex numbers of the full evolution chain up to and including the target,
   * excluding baby pokemon (tag "baby"). If all ancestors are babies, includes them all.
   * Example: Blissey -> [113, 242] (Chansey + Blissey; Happiny excluded as baby)
   */
  async getEvolutionChainDexes(speciesId: string | number): Promise<number[]> {
    const gm = await this.fetchGameMaster();
    const findById = (id: string) =>
      gm.find(p => String(p.speciesId).toLowerCase() === id.toLowerCase());

    // Walk up to root via family.parent
    const chain: GameMasterSpecies[] = [];
    let current = findById(String(speciesId));
    while (current) {
      chain.unshift(current);
      const parentId = current['family']?.['parent'];
      current = parentId ? findById(parentId) : undefined;
    }

    // Walk down from root collecting all evolutions (BFS)
    const root = chain[0];
    if (root) {
      const queue: GameMasterSpecies[] = [root];
      const seen = new Set<string>([String(root.speciesId).toLowerCase()]);
      chain.length = 0;
      while (queue.length) {
        const node = queue.shift()!;
        chain.push(node);
        const evos: string[] = node['family']?.['evolutions'] ?? [];
        for (const evoId of evos) {
          const key = evoId.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            const evo = findById(evoId);
            if (evo) queue.push(evo);
          }
        }
      }
    }

    // Filter out babies, but keep all if every member is a baby
    const nonBabies = chain.filter(p => !Array.isArray(p['tags']) || !p['tags'].includes('baby'));
    const result = nonBabies.length > 0 ? nonBabies : chain;

    return result.map(p => p['dex']).filter((d): d is number => typeof d === 'number');
  }

  async getCups(): Promise<CupDefinition[]> {
    if (this.cupsCache) return this.cupsCache;

    const response = await fetch(this.cupsUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status} fetching cups`);

    const gm = await response.json();
    const raw: any[] = gm['cups'] ?? [];

    const baseNames = new Set(BASE_CUPS.map(c => c.name));
    const skipNames = new Set(['all', 'custom', 'little', 'great', 'ultra', 'master']);

    const fromGamemaster: CupDefinition[] = raw
      .filter(c => c.name && !skipNames.has(c.name))
      .map(c => {
        const league: number = c.league ?? CUP_CP_FALLBACK[c.name] ?? 1500;
        return {
          name:   c.name as string,
          title:  c.title as string,
          league,
          group:  resolveGroup(league),
          emoji:  CUP_EMOJI[c.name] ?? '🎮',
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title));

    // Merge: bases primero en cada grupo, luego cups del gamemaster ordenadas
    const grouped = new Map<CupGroup, CupDefinition[]>();
    const order: CupGroup[] = ['little', 'great', 'ultra', 'master'];
    order.forEach(g => grouped.set(g, []));

    BASE_CUPS.forEach(c => grouped.get(c.group)!.push(c));
    fromGamemaster.forEach(c => grouped.get(c.group)!.push(c));

    this.cupsCache = order.flatMap(g => grouped.get(g)!);
    return this.cupsCache;
  }

  clearCache(): void {
    this.gameMaster = null;
    this.cupsCache = null;
  }
}

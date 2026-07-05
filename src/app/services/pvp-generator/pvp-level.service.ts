import { Injectable } from '@angular/core';
import { CP_MULTIPLIERS } from './pvp-iv.service';

/**
 * PVP Level Service
 * Calculates optimal level for Pokémon in PVP leagues
 * Uses gamemaster.json from PVPoke to get base stats and CPMultipliers
 */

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

// pokemon.json es un array directo, no un objeto con campo "pokemon"
type GameMaster = GameMasterSpecies[];


@Injectable({ providedIn: 'root' })
export class PvpLevelService {
  private gameMaster: GameMaster | null = null;
  private gameMasterUrl =
    'https://raw.githubusercontent.com/pvpoke/pvpoke/master/src/data/gamemaster/pokemon.json';

  async fetchGameMaster(): Promise<GameMaster> {
    if (this.gameMaster) {
      return this.gameMaster;
    }

    try {
      const response = await fetch(this.gameMasterUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      this.gameMaster = (await response.json()) as GameMaster;
      return this.gameMaster;
    } catch (error) {
      console.error('Error fetching GameMaster:', error);
      throw error;
    }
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
   * Clear cached GameMaster
   */
  clearCache(): void {
    this.gameMaster = null;
  }
}

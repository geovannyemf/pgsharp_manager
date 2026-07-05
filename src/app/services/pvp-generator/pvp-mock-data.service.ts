import { Injectable } from '@angular/core';
import { PvpResponse } from '../../models/pvp-generator/pvp-ranking.model';

/**
 * Mock data service for PVPoke API
 * TODO: Replace with real API endpoint when found
 */
@Injectable({ providedIn: 'root' })
export class PvpMockDataService {
  private mockData: Map<string, PvpResponse[]> = new Map([
    ['great', this.getMockGreatLeague()],
    ['ultra', this.getMockUltraLeague()],
    ['master', this.getMockMasterLeague()],
    ['electric', this.getMockElectricCup()],
    ['fantasy', this.getMockFantasyCup()],
    ['spring', this.getMockSpringCup()],
  ]);

  async getMockLeagueData(cup: string, topN: number = 10): Promise<PvpResponse[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const data = this.mockData.get(cup.toLowerCase()) || [];
    return data.slice(0, topN);
  }

  private getMockGreatLeague(): PvpResponse[] {
    return [
      { speciesId: 596, speciesName: 'Galvantula', types: ['electric', 'bug'], attack: 225, defense: 183, hp: 155, rating: 50.0, scores: [{ rank: 1, rating: 50.0, capped: false }] },
      { speciesId: 169, speciesName: 'Crobat', types: ['poison', 'flying'], attack: 194, defense: 180, hp: 151, rating: 49.5, scores: [{ rank: 2, rating: 49.5, capped: false }] },
      { speciesId: 559, speciesName: 'Scrafty', types: ['dark', 'fighting'], attack: 184, defense: 174, hp: 152, rating: 48.2, scores: [{ rank: 3, rating: 48.2, capped: false }] },
      { speciesId: 593, speciesName: 'Jellicent', types: ['water', 'ghost'], attack: 168, defense: 198, hp: 135, rating: 47.8, scores: [{ rank: 4, rating: 47.8, capped: false }] },
      { speciesId: 630, speciesName: 'Mandibuzz', types: ['dark', 'flying'], attack: 165, defense: 187, hp: 157, rating: 46.5, scores: [{ rank: 5, rating: 46.5, capped: false }] },
      { speciesId: 131, speciesName: 'Lanturn', types: ['water', 'electric'], attack: 146, defense: 174, hp: 175, rating: 45.2, scores: [{ rank: 6, rating: 45.2, capped: false }] },
      { speciesId: 89, speciesName: 'Alolan Muk', types: ['poison', 'dark'], attack: 180, defense: 126, hp: 172, rating: 44.8, scores: [{ rank: 7, rating: 44.8, capped: false }] },
      { speciesId: 197, speciesName: 'Umbreon', types: ['dark'], attack: 126, defense: 204, hp: 150, rating: 44.1, scores: [{ rank: 8, rating: 44.1, capped: false }] },
      { speciesId: 184, speciesName: 'Azumarill', types: ['water', 'fairy'], attack: 152, defense: 152, hp: 180, rating: 43.5, scores: [{ rank: 9, rating: 43.5, capped: false }] },
      { speciesId: 27, speciesName: 'Sandshrew', types: ['ground'], attack: 149, defense: 166, hp: 136, rating: 41.0, scores: [{ rank: 10, rating: 41.0, capped: false }] },
    ];
  }

  private getMockUltraLeague(): PvpResponse[] {
    return [
      { speciesId: 248, speciesName: 'Tyranitar', types: ['rock', 'dark'], attack: 251, defense: 179, hp: 198, rating: 55.2, scores: [{ rank: 1, rating: 55.2, capped: false }] },
      { speciesId: 149, speciesName: 'Dragonite', types: ['dragon', 'flying'], attack: 263, defense: 198, hp: 198, rating: 54.8, scores: [{ rank: 2, rating: 54.8, capped: false }] },
      { speciesId: 384, speciesName: 'Rayquaza', types: ['dragon', 'flying'], attack: 284, defense: 170, hp: 191, rating: 54.1, scores: [{ rank: 3, rating: 54.1, capped: false }] },
      { speciesId: 445, speciesName: 'Garchomp', types: ['dragon', 'ground'], attack: 261, defense: 163, hp: 179, rating: 53.5, scores: [{ rank: 4, rating: 53.5, capped: false }] },
      { speciesId: 130, speciesName: 'Gyarados', types: ['water', 'flying'], attack: 237, defense: 197, hp: 190, rating: 52.8, scores: [{ rank: 5, rating: 52.8, capped: false }] },
      { speciesId: 373, speciesName: 'Salamence', types: ['dragon', 'flying'], attack: 277, defense: 168, hp: 181, rating: 52.1, scores: [{ rank: 6, rating: 52.1, capped: false }] },
      { speciesId: 384, speciesName: 'Rayquaza', types: ['dragon', 'flying'], attack: 284, defense: 170, hp: 191, rating: 51.5, scores: [{ rank: 7, rating: 51.5, capped: false }] },
      { speciesId: 379, speciesName: 'Registeel', types: ['steel'], attack: 143, defense: 285, hp: 200, rating: 50.8, scores: [{ rank: 8, rating: 50.8, capped: false }] },
      { speciesId: 375, speciesName: 'Beldum', types: ['steel', 'psychic'], attack: 146, defense: 168, hp: 135, rating: 50.2, scores: [{ rank: 9, rating: 50.2, capped: false }] },
      { speciesId: 95, speciesName: 'Onix', types: ['rock', 'ground'], attack: 110, defense: 201, hp: 141, rating: 49.5, scores: [{ rank: 10, rating: 49.5, capped: false }] },
    ];
  }

  private getMockMasterLeague(): PvpResponse[] {
    return [
      { speciesId: 384, speciesName: 'Rayquaza', types: ['dragon', 'flying'], attack: 284, defense: 170, hp: 191, rating: 58.0, scores: [{ rank: 1, rating: 58.0, capped: false }] },
      { speciesId: 643, speciesName: 'Reshiram', types: ['dragon', 'fire'], attack: 275, defense: 198, hp: 189, rating: 57.2, scores: [{ rank: 2, rating: 57.2, capped: false }] },
      { speciesId: 645, speciesName: 'Tornadus', types: ['flying'], attack: 266, defense: 147, hp: 181, rating: 56.5, scores: [{ rank: 3, rating: 56.5, capped: false }] },
      { speciesId: 644, speciesName: 'Zekrom', types: ['dragon', 'electric'], attack: 275, defense: 191, hp: 198, rating: 55.8, scores: [{ rank: 4, rating: 55.8, capped: false }] },
      { speciesId: 249, speciesName: 'Lugia', types: ['psychic', 'flying'], attack: 193, defense: 323, hp: 212, rating: 55.1, scores: [{ rank: 5, rating: 55.1, capped: false }] },
      { speciesId: 248, speciesName: 'Tyranitar', types: ['rock', 'dark'], attack: 251, defense: 179, hp: 198, rating: 54.3, scores: [{ rank: 6, rating: 54.3, capped: false }] },
      { speciesId: 377, speciesName: 'Regirock', types: ['rock'], attack: 160, defense: 309, hp: 191, rating: 53.6, scores: [{ rank: 7, rating: 53.6, capped: false }] },
      { speciesId: 378, speciesName: 'Regice', types: ['ice'], attack: 144, defense: 310, hp: 191, rating: 52.9, scores: [{ rank: 8, rating: 52.9, capped: false }] },
      { speciesId: 486, speciesName: 'Regigigas', types: ['normal'], attack: 287, defense: 198, hp: 191, rating: 52.2, scores: [{ rank: 9, rating: 52.2, capped: false }] },
      { speciesId: 149, speciesName: 'Dragonite', types: ['dragon', 'flying'], attack: 263, defense: 198, hp: 198, rating: 51.4, scores: [{ rank: 10, rating: 51.4, capped: false }] },
    ];
  }

  private getMockElectricCup(): PvpResponse[] {
    return this.getMockGreatLeague().filter((_, i) => i < 10);
  }

  private getMockFantasyCup(): PvpResponse[] {
    return this.getMockUltraLeague().filter((_, i) => i < 10);
  }

  private getMockSpringCup(): PvpResponse[] {
    return this.getMockMasterLeague().filter((_, i) => i < 10);
  }
}

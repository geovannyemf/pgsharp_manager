import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Pokemon {
  rank: number;
  pokemon: string;
  atk: number;
  def: number;
  hp: number;
  level: number;
  cp: number;
  score: number;
  id?: string;
}

@Component({
  selector: 'app-results-table',
  templateUrl: './results-table.component.html',
  styleUrls: ['./results-table.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ResultsTableComponent {
  currentLeague: string = 'great';
  selectedPokemon = new Set<string>();

  leagues = [
    { id: 'great', label: 'Great League', icon: '🏆' },
    { id: 'ultra', label: 'Ultra League', icon: '💎' },
    { id: 'master', label: 'Master League', icon: '👑' },
  ];

  mockData: Pokemon[] = [
    { rank: 1, pokemon: 'Galvantula', atk: 0, def: 15, hp: 15, level: 51, cp: 1499, score: 50.0, id: 'pk-1' },
    { rank: 2, pokemon: 'Crobat', atk: 0, def: 14, hp: 15, level: 51, cp: 1499, score: 49.5, id: 'pk-2' },
    { rank: 3, pokemon: 'Scrafty', atk: 0, def: 13, hp: 15, level: 50, cp: 1500, score: 48.2, id: 'pk-3' },
    { rank: 4, pokemon: 'Jellicent', atk: 0, def: 15, hp: 12, level: 51, cp: 1498, score: 47.8, id: 'pk-4' },
    { rank: 5, pokemon: 'Mandibuzz', atk: 2, def: 14, hp: 13, level: 51, cp: 1497, score: 46.5, id: 'pk-5' },
    { rank: 6, pokemon: 'Lanturn', atk: 7, def: 11, hp: 14, level: 51, cp: 1500, score: 45.2, id: 'pk-6' },
    { rank: 7, pokemon: 'Alolan Muk', atk: 8, def: 15, hp: 8, level: 51, cp: 1497, score: 44.8, id: 'pk-7' },
    { rank: 8, pokemon: 'Umbreon', atk: 3, def: 15, hp: 15, level: 51, cp: 1500, score: 44.1, id: 'pk-8' },
    { rank: 9, pokemon: 'Azumarill', atk: 14, def: 10, hp: 13, level: 51, cp: 1500, score: 43.5, id: 'pk-9' },
    { rank: 10, pokemon: 'Awak', atk: 0, def: 15, hp: 14, level: 51, cp: 1500, score: 41.0, id: 'pk-10' },
  ];

  getRankClass(rank: number): string {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
  }

  selectLeague(leagueId: string) {
    this.currentLeague = leagueId;
  }

  togglePokemon(id: string | undefined) {
    if (!id) return;
    if (this.selectedPokemon.has(id)) {
      this.selectedPokemon.delete(id);
    } else {
      this.selectedPokemon.add(id);
    }
  }

  isPokemonSelected(id: string | undefined): boolean {
    return id ? this.selectedPokemon.has(id) : false;
  }

  selectAll() {
    this.mockData.forEach(p => {
      if (p.id) this.selectedPokemon.add(p.id);
    });
  }

  deselectAll() {
    this.selectedPokemon.clear();
  }

  getSelectedCount(): number {
    return this.selectedPokemon.size;
  }
}

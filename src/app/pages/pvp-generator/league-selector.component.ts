import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface League {
  id: string;
  label: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-league-selector',
  templateUrl: './league-selector.component.html',
  styleUrls: ['./league-selector.component.css', '../shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class LeagueSelectorComponent {
  leagues: League[] = [
    { id: 'great', label: 'Great League', icon: '🏆', color: 'var(--gl)' },
    { id: 'ultra', label: 'Ultra League', icon: '💎', color: 'var(--ul)' },
    { id: 'master', label: 'Master League', icon: '👑', color: 'var(--ml)' },
    { id: 'electric', label: 'Electric Cup', icon: '⚡', color: 'var(--electric)' },
    { id: 'fantasy', label: 'Fantasy Cup', icon: '🦋', color: 'var(--fantasy)' },
    { id: 'spring', label: 'Spring Cup', icon: '🌸', color: 'var(--spring)' },
  ];

  // Mock: great league is selected
  selectedLeague: string = 'great';

  selectLeague(leagueId: string) {
    // Skeleton: no logic yet, just visual toggle
    this.selectedLeague = this.selectedLeague === leagueId ? '' : leagueId;
  }

  isSelected(leagueId: string): boolean {
    return this.selectedLeague === leagueId;
  }
}

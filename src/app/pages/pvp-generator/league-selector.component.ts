import { Component, Input, Output, EventEmitter } from '@angular/core';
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
  styleUrls: ['./league-selector.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class LeagueSelectorComponent {
  @Input() leagues: League[] = [];
  @Input() selectedLeagues: Set<string> = new Set();
  @Output() leagueToggled = new EventEmitter<string>();

  selectLeague(leagueId: string) {
    this.leagueToggled.emit(leagueId);
  }

  isSelected(leagueId: string): boolean {
    return this.selectedLeagues.has(leagueId);
  }
}

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CupDefinition, CupGroup } from '../../models/pvp-generator/pvp-ranking.model';

@Component({
  selector: 'app-league-selector',
  templateUrl: './league-selector.component.html',
  styleUrls: ['./league-selector.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class LeagueSelectorComponent {
  @Input() cups: CupDefinition[] = [];
  @Input() selectedLeagues: Set<string> = new Set();
  @Output() leagueToggled = new EventEmitter<string>();

  readonly groups: { key: CupGroup; label: string; cpLabel: string }[] = [
    { key: 'little', label: 'Little Cup',   cpLabel: '≤ 500 CP'  },
    { key: 'great',  label: 'Great League', cpLabel: '≤ 1500 CP' },
    { key: 'ultra',  label: 'Ultra League', cpLabel: '≤ 2500 CP' },
    { key: 'master', label: 'Master League',cpLabel: 'Sin limite' },
  ];

  cupsInGroup(group: CupGroup): CupDefinition[] {
    return this.cups.filter(c => c.group === group);
  }

  selectLeague(cup: CupDefinition) {
    if (cup.unavailable) return;
    this.leagueToggled.emit(cup.name);
  }

  isSelected(name: string): boolean {
    return this.selectedLeagues.has(name);
  }
}

import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CupDefinition, CupGroup } from '../../models/pvp-generator/pvp-ranking.model';

interface GroupEntry {
  key: CupGroup;
  label: string;
  cpLabel: string;
  cups: CupDefinition[];
}

@Component({
  selector: 'app-league-selector',
  templateUrl: './league-selector.component.html',
  styleUrls: ['./league-selector.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeagueSelectorComponent {
  private bp = inject(BreakpointObserver);
  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(s => s.matches)),
    { initialValue: false }
  );

  @Input() set cups(value: CupDefinition[]) {
    this.groupEntries = this.buildGroups(value);
  }
  @Input() selectedLeagues: Set<string> = new Set();
  @Output() leagueToggled = new EventEmitter<string>();

  groupEntries: GroupEntry[] = [];

  private buildGroups(cups: CupDefinition[]): GroupEntry[] {
    const defs: { key: CupGroup; label: string; cpLabel: string }[] = [
      { key: 'little', label: 'Little Cup',    cpLabel: '≤ 500 CP'  },
      { key: 'great',  label: 'Great League',  cpLabel: '≤ 1500 CP' },
      { key: 'ultra',  label: 'Ultra League',  cpLabel: '≤ 2500 CP' },
      { key: 'master', label: 'Master League', cpLabel: 'Sin limite' },
    ];
    return defs
      .map(d => ({ ...d, cups: cups.filter(c => c.group === d.key) }))
      .filter(g => g.cups.length > 0);
  }

  selectLeague(cup: CupDefinition) {
    if (cup.unavailable) return;
    this.leagueToggled.emit(cup.name);
  }

  isSelected(name: string): boolean {
    return this.selectedLeagues.has(name);
  }
}

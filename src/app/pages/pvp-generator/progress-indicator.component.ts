import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CupDefinition } from '../../models/pvp-generator/pvp-ranking.model';

export type LeagueStatus = 'pending' | 'loading' | 'ok' | 'error';

@Component({
  selector: 'app-progress-indicator',
  templateUrl: './progress-indicator.component.html',
  styleUrls: ['./progress-indicator.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ProgressIndicatorComponent {
  @Input() cups: CupDefinition[] = [];
  @Input() leagueStatuses: Map<string, LeagueStatus> = new Map();
  @Input() visible: boolean = false;

  get doneCount(): number {
    let n = 0;
    this.leagueStatuses.forEach(s => { if (s === 'ok' || s === 'error') n++; });
    return n;
  }

  getStatus(cupName: string): LeagueStatus {
    return this.leagueStatuses.get(cupName) ?? 'pending';
  }

  statusIcon(s: LeagueStatus): string {
    return { pending: '○', loading: '◌', ok: '✓', error: '✗' }[s];
  }
}

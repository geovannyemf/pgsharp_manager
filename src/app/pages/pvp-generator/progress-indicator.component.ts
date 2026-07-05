import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface LogEntry {
  message: string;
  type: 'ok' | 'error';
}

@Component({
  selector: 'app-progress-indicator',
  templateUrl: './progress-indicator.component.html',
  styleUrls: ['./progress-indicator.component.css', './shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ProgressIndicatorComponent {
  @Input() progressPercent: number = 0;
  @Input() logEntries: LogEntry[] = [];
  @Input() visible: boolean = false;

  get currentCount(): number {
    return this.logEntries.length;
  }

  get totalCount(): number {
    return 6;
  }
}

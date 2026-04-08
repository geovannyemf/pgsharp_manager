import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface LogEntry {
  message: string;
  type: 'ok' | 'error';
}

@Component({
  selector: 'app-progress-indicator',
  templateUrl: './progress-indicator.component.html',
  styleUrls: ['./progress-indicator.component.css', '../shared.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ProgressIndicatorComponent {
  progressPercent: number = 50;
  currentCount: number = 3;
  totalCount: number = 6;
  visible: boolean = true;

  logEntries: LogEntry[] = [
    { message: '✓ Great League: 10 pokémon obtenidos', type: 'ok' },
    { message: '✓ Ultra League: 10 pokémon obtenidos', type: 'ok' },
    { message: '✗ Master League: timeout', type: 'error' },
    { message: '✓ Electric Cup: 10 pokémon obtenidos', type: 'ok' },
  ];
}

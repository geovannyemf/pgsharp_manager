import { Component, Input, Output, EventEmitter } from '@angular/core';

export interface FeedStats {
  total: number;
  gl: number;
  ul: number;
  ml: number;
  owned: number;
  missing: number;
  perfectIv: number;
}

@Component({
  selector: 'app-stats-bar',
  standalone: true,
  templateUrl: './stats-bar.component.html',
})
export class StatsBarComponent {
  @Input() stats!: FeedStats;
  @Input() exportDisabled = false;
  @Output() importClick = new EventEmitter<void>();
  @Output() exportClick = new EventEmitter<void>();
}

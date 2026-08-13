import { Component, Output, EventEmitter, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

export type NivelMode = 'base' | 'mid' | 'max';

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', './shared.css'],
  standalone: true,
  imports: [FormsModule, CommonModule],
})
export class OptionsFormComponent {
  @Input() isLoading = false;
  @Output() fetch = new EventEmitter<{ topN: number; nivel: NivelMode; distance: number; groupByIvs: boolean }>();

  topN: number = 10;
  nivel: NivelMode = 'base';
  distance: number = 0;
  groupByIvs: boolean = false;
  readonly distanceOptions = [0, 5, 10, 50, 100];

  onFetch() {
    this.fetch.emit({ topN: this.topN, nivel: this.nivel, distance: this.distance, groupByIvs: this.groupByIvs });
  }
}

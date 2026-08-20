import { Component, Output, EventEmitter, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NivelMode } from '../../services/pvp-generator/pvp-exporter.service';

export type { NivelMode };

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', './shared.css'],
  standalone: true,
  imports: [FormsModule, CommonModule],
})
export class OptionsFormComponent {
  @Input() isLoading = false;
  @Output() fetch = new EventEmitter<{ topN: number; niveles: Set<NivelMode>; distances: Set<number>; groupByIvs: boolean }>();

  topN: number = 10;
  niveles = new Set<NivelMode>(['base']);
  distances = new Set<number>([0]);
  groupByIvs: boolean = true;
  readonly distanceOptions = [0, 5, 10, 50, 100];

  toggleNivel(n: NivelMode) {
    const s = new Set(this.niveles);
    s.has(n) ? s.delete(n) : s.add(n);
    if (s.size === 0) s.add('base');
    this.niveles = s;
  }

  toggleDistance(km: number) {
    const s = new Set(this.distances);
    s.has(km) ? s.delete(km) : s.add(km);
    if (s.size === 0) s.add(0);
    this.distances = s;
  }

  onFetch() {
    this.fetch.emit({ topN: this.topN, niveles: this.niveles, distances: this.distances, groupByIvs: this.groupByIvs });
  }
}

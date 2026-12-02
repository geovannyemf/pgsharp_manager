import { Component, Output, EventEmitter, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { NivelMode } from '../../services/pvp-generator/pvp-exporter.service';
import { FilterChipsComponent } from '../../shared/filter-chips/filter-chips.component';
import { GroupIvsToggleComponent } from '../../shared/group-ivs-toggle/group-ivs-toggle.component';

export type { NivelMode };

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', './shared.css'],
  standalone: true,
  imports: [FormsModule, CommonModule, FilterChipsComponent, GroupIvsToggleComponent],
})
export class OptionsFormComponent {
  private bp = inject(BreakpointObserver);
  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(s => s.matches)),
    { initialValue: false }
  );

  @Input() isLoading = false;
  @Output() fetch = new EventEmitter<{ topN: number; niveles: Set<NivelMode>; distances: Set<number>; groupByIvs: boolean }>();
  @Output() groupByIvsChange = new EventEmitter<boolean>();

  topN: number = 10;
  niveles = new Set<NivelMode>(['base']);
  distances = new Set<number>([0]);
  @Input() groupByIvs: boolean = true;
  readonly distChipOptions = [
    { value: 0,   label: 'Unlim' },
    { value: 5,   label: '5km'   },
    { value: 10,  label: '10km'  },
    { value: 50,  label: '50km'  },
    { value: 100, label: '100km' },
  ];
  readonly nivelChipOptions = [
    { value: 'base', label: 'Base'  },
    { value: 'mid',  label: 'Medio' },
    { value: 'max',  label: 'Max'   },
  ];

  get distancesArr(): number[] { return [...this.distances]; }
  get nivelesArr(): NivelMode[] { return [...this.niveles]; }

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

import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-filter-chips',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './filter-chips.component.html',
  styleUrls: ['./filter-chips.component.css'],
})
export class FilterChipsComponent {
  variant = input.required<'dist' | 'nivel' | 'liga'>();
  options = input.required<{ value: any; label: string }[]>();
  selected = input<any[]>([]);

  toggle = output<any>();

  isActive(value: any): boolean {
    return this.selected().includes(value);
  }

  pillClass(value: any): Record<string, boolean> {
    const v = this.variant();
    const active = this.isActive(value);
    return {
      'pill': true,
      'pill-on': active,
      'pill-inactive': !active,
      'pill-gl': v === 'liga' && value === 'GL',
      'pill-ul': v === 'liga' && value === 'UL',
      'pill-ml': v === 'liga' && value === 'ML',
      'pill-dist': v === 'dist',
      'pill-nivel': v === 'nivel',
    };
  }

  onKey(event: KeyboardEvent, value: any) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle.emit(value);
    }
  }
}

import { Component, Output, EventEmitter, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', './shared.css'],
  standalone: true,
  imports: [FormsModule],
})
export class OptionsFormComponent {
  @Input() isLoading = false;
  @Output() fetch = new EventEmitter<{ topN: number; minLevel: number; maxLevel: number; distance: number }>();

  topN: number = 10;
  minLevel: number = 1;
  maxLevel: number = 51;
  distance: number = 0;

  onFetch() {
    this.fetch.emit({
      topN: this.topN,
      minLevel: this.minLevel,
      maxLevel: this.maxLevel,
      distance: this.distance,
    });
  }
}

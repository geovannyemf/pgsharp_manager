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
  @Output() fetch = new EventEmitter<{ topN: number }>();

  topN: number = 10;

  onFetch() {
    this.fetch.emit({ topN: this.topN });
  }
}

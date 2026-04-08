import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', './shared.css'],
  standalone: true,
  imports: [FormsModule],
})
export class OptionsFormComponent {
  topN: number = 10;
  minLevel: number = 1;
  maxLevel: number = 51;
  distance: number = 0;
}

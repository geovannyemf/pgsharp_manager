import { Component } from '@angular/core';

@Component({
  selector: 'app-options-form',
  templateUrl: './options-form.component.html',
  styleUrls: ['./options-form.component.css', '../shared.css'],
  standalone: true,
})
export class OptionsFormComponent {
  topN: number = 10;
  minLevel: number = 1;
  maxLevel: number = 51;
  distance: number = 0;
}

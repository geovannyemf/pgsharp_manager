import { Component, input } from '@angular/core';

@Component({
  selector: 'app-tb-group',
  standalone: true,
  templateUrl: './tb-group.component.html',
  styleUrl: './tb-group.component.css',
})
export class TbGroupComponent {
  readonly label = input.required<string>();
}

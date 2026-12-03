import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-tb-group',
  standalone: true,
  templateUrl: './tb-group.component.html',
  styleUrls: ['../../pages/pvp-generator/shared.css', './tb-group.component.css'],
  host: { class: 'tb-grp' },
})
export class TbGroupComponent {
  @Input() label = '';
}

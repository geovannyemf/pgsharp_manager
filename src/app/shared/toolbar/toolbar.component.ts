import { Component } from '@angular/core';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  template: '<ng-content></ng-content>',
  host: { class: 'inv-toolbar' },
})
export class ToolbarComponent {}

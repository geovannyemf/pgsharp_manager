import { Component, inject } from '@angular/core';
import { NotifService } from '../services/notif.service';

@Component({
  selector: 'app-notif',
  template: `
    <div class="notif" [class.show]="notif.state().visible" [class.ok]="notif.state().ok" [class.err]="!notif.state().ok">
      {{ notif.state().message }}
    </div>
  `,
})
export class NotifComponent {
  readonly notif = inject(NotifService);
}

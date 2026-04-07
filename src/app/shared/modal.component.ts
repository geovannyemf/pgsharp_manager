import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  template: `
    <div class="modal-bg" [class.open]="open()" (click)="onBgClick($event)">
      <div class="modal">
        <div class="modal-title">
          <span>{{ title() }}</span>
          <span class="modal-close" (click)="closed.emit()">&#10005;</span>
        </div>
        <ng-content />
      </div>
    </div>
  `,
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input('');
  readonly closed = output<void>();

  onBgClick(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('modal-bg')) this.closed.emit();
  }
}

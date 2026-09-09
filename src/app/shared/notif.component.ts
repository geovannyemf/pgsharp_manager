import { Component, inject } from '@angular/core';
import { NotifService } from '../services/notif.service';

@Component({
  selector: 'app-notif',
  template: `
    @let s = notif.state();
    <div class="notif" [class.show]="s.visible" [class.ok]="s.ok" [class.err]="!s.ok"
         [class.notif-delete]="!!s.deleted"
         [class.notif-gl]="s.deleted?.league === 'GL'"
         [class.notif-ul]="s.deleted?.league === 'UL'"
         [class.notif-ml]="s.deleted?.league === 'ML'">
      @if (s.deleted) {
        <div class="notif-body">
          <div class="notif-label">{{ s.deleted.count ? 'Grupo eliminado · ' + s.deleted.count + ' pokemon' : s.deleted.league ? 'Eliminado del grupo' : 'Eliminado' }}</div>
          <div class="notif-row">
            @if (s.deleted.league) {
              <span class="notif-badge" [class.nb-gl]="s.deleted.league==='GL'" [class.nb-ul]="s.deleted.league==='UL'" [class.nb-ml]="s.deleted.league==='ML'">{{ s.deleted.league }}</span>
            }
            <span class="notif-name">{{ s.deleted.name }}</span>
            @if (s.deleted.pct) { <span class="notif-pct">{{ s.deleted.pct }}</span> }
            @if (s.deleted.ivs) { <span class="notif-ivs">{{ s.deleted.ivs }}{{ s.deleted.level ? ' · Nv ' + s.deleted.level : '' }}</span> }
          </div>
        </div>
        <div class="notif-actions">
          @if (s.onUndo) {
            <button class="notif-undo" [class.nu-ul]="s.deleted.league==='UL'" [class.nu-ml]="s.deleted.league==='ML'" (click)="undo()">Deshacer</button>
          }
          <span class="notif-dismiss" (click)="notif.dismiss()">✕</span>
        </div>
        <div class="notif-bar">
          @if (s.visible) { <div class="notif-bar-fill" [class.nb-ul]="s.deleted.league==='UL'" [class.nb-ml]="s.deleted.league==='ML'"></div> }
        </div>
      } @else {
        {{ s.message }}
      }
    </div>
  `,
})
export class NotifComponent {
  readonly notif = inject(NotifService);

  undo() {
    const fn = this.notif.state().onUndo;
    this.notif.dismiss();
    fn?.();
  }
}

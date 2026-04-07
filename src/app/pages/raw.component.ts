import { Component, inject, signal } from '@angular/core';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';

@Component({
  selector: 'app-raw',
  template: `
    <div class="page-header">
      <div class="page-title">JSON Raw</div>
      <div class="page-sub">Estado actual en JSON — copia para usar externamente o en otra sesion de IA.</div>
    </div>
    <div class="card">
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <button class="btn" (click)="refresh()">&#8635; Actualizar</button>
        <button class="btn btn-accent" (click)="copyAll()">&#128203; Copiar todo</button>
      </div>
      <textarea [value]="raw()" rows="30" readonly style="font-family:var(--mono);font-size:11px"></textarea>
    </div>
  `,
})
export class RawComponent {
  private readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  raw = signal('');

  ngOnInit() { this.refresh(); }

  refresh() { this.raw.set(this.state.getRawJson()); }

  copyAll() {
    this.refresh();
    navigator.clipboard.writeText(this.raw()).then(() => this.notif.show('Copiado al portapapeles'));
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { Quest } from '../models/state.model';

@Component({
  selector: 'app-quests',
  imports: [FormsModule, ModalComponent],
  template: `
    <div class="page-header">
      <div class="page-title">Misiones (Quests)</div>
      <div class="page-sub">Recompensas de misiones de PokeStop. r_i = ID del Pokemon recompensa.</div>
    </div>

    @if (!isMobile()) {
      <!-- STAT ROW desktop -->
      <div class="stat-row">
        <div class="stat"><div class="stat-val">{{ state.quests().length }}</div><div class="stat-lbl">Misiones</div></div>
        <div class="stat"><div class="stat-val">{{ countWithDist() }}</div><div class="stat-lbl">Con distancia</div></div>
        <div class="stat"><div class="stat-val">{{ countHighPrio() }}</div><div class="stat-lbl">Alta prioridad</div></div>
      </div>

      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <button class="btn btn-accent" (click)="openModal()">+ Nueva mision</button>
          <button class="btn" (click)="openPaste()">&#128196; Pegar JSON</button>
        </div>

        @if (state.quests().length === 0) {
          <div class="empty"><div class="empty-icon">&#128203;</div><div>Sin misiones configuradas</div></div>
        } @else {
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Nombre</th><th>Pokemon ID</th><th>Distancia (km)</th><th>Prioridad</th><th></th></tr></thead>
            <tbody>
              @for (q of state.quests(); track $index) {
                <tr>
                  <td><strong>{{ q.name }}</strong></td>
                  <td><span class="tag tag-blue">#{{ q.r_i }}</span></td>
                  <td>{{ q.distance || 'Libre' }}</td>
                  <td>{{ q.priority || 0 }}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-sm" (click)="openModal($index)">&#9998;</button>
                      <button class="btn btn-sm btn-danger" (click)="deleteQuest($index)">&#128465;</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table></div>
        }
      </div>
    } @else {
      <!-- MOBILE -->
      <div class="m-stat-row">
        <div class="m-stat"><div class="m-stat-val">{{ state.quests().length }}</div><div class="m-stat-lbl">Misiones</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countWithDist() }}</div><div class="m-stat-lbl">Con dist</div></div>
        <div class="m-stat"><div class="m-stat-val">{{ countHighPrio() }}</div><div class="m-stat-lbl">Alta prio</div></div>
      </div>
      <div class="m-action-bar">
        <button class="btn btn-accent" (click)="openModal()">+ Nueva mision</button>
        <button class="btn" (click)="openPaste()">&#128196; JSON</button>
      </div>
      @if (state.quests().length === 0) {
        <div class="empty"><div class="empty-icon">&#128203;</div><div>Sin misiones configuradas</div></div>
      } @else {
        <div class="quests-list">
          @for (q of state.quests(); track $index) {
            <div class="quest-item">
              <div class="quest-pkmn-badge">#{{ q.r_i }}</div>
              <div class="quest-info">
                <div class="quest-name">{{ q.name }}</div>
                <div class="quest-meta">
                  <span class="tag tag-gray">{{ q.distance ? q.distance + ' km' : 'Libre' }}</span>
                  <span class="quest-meta-lbl">Prio {{ q.priority || 0 }}</span>
                </div>
              </div>
              <div class="quest-actions">
                <button class="btn btn-sm" (click)="openModal($index)">&#9998;</button>
                <button class="btn btn-sm btn-danger" (click)="deleteQuest($index)">&#128465;</button>
              </div>
            </div>
          }
        </div>
      }
    }

    <app-modal [open]="modalOpen()" title="Filtro de Mision" (closed)="modalOpen.set(false)">
      <div class="form-row form-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="form.name" placeholder="Dratini 10 km"></div>
        <div><label>Pokemon ID (recompensa)</label><input type="number" [(ngModel)]="form.r_i" min="1" placeholder="147"></div>
      </div>
      <div class="form-row form-2">
        <div><label>Distancia (km)</label><input type="number" [(ngModel)]="form.distance" min="0"></div>
        <div><label>Prioridad</label><input type="number" [(ngModel)]="form.priority" min="0"></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="saveQuest()">Guardar</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <app-modal [open]="pasteOpen()" title="Pegar misiones JSON" (closed)="pasteOpen.set(false)">
      <label>Pega tu JSON aqui (array)</label>
      <textarea [(ngModel)]="pasteText" rows="10" placeholder="[...]" style="font-family:var(--mono);font-size:12px;margin-top:6px"></textarea>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="doPaste(false)">Reemplazar</button>
        <button class="btn" (click)="doPaste(true)">Agregar a existentes</button>
        <button class="btn" (click)="pasteOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>
  `,
})
export class QuestsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly bp = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  form = { name: '', r_i: 0, distance: 10, priority: 0 };

  countWithDist() { return this.state.quests().filter(q => q.distance > 0).length; }
  countHighPrio() { return this.state.quests().filter(q => (q.priority || 0) >= 1).length; }

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const q = this.state.quests()[idx];
      this.form = { name: q.name, r_i: q.r_i, distance: q.distance, priority: q.priority };
    } else {
      this.form = { name: '', r_i: 0, distance: 10, priority: 0 };
    }
    this.modalOpen.set(true);
  }

  saveQuest() {
    if (!this.form.name || !this.form.r_i) { this.notif.show('Completa nombre y Pokemon ID', false); return; }
    const quest: Quest = {
      r_type: 12, r_i: +this.form.r_i, r_i2: 10, name: this.form.name,
      distance: +this.form.distance || 0, priority: +this.form.priority || 0,
    };
    const idx = this.editIdx();
    if (idx < 0) this.state.addQuest(quest);
    else this.state.updateQuest(idx, quest);
    this.modalOpen.set(false);
    this.notif.show('Mision guardada');
  }

  deleteQuest(i: number) {
    if (!confirm('Eliminar mision?')) return;
    this.state.deleteQuest(i);
    this.notif.show('Mision eliminada');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.state.setQuests(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

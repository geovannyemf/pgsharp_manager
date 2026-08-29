import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { ModalComponent } from '../shared/modal.component';
import { Raid } from '../models/state.model';

const RAID_LEVELS = [
  { val: 1, label: 'T1' }, { val: 3, label: 'T3' }, { val: 5, label: 'T5' },
  { val: 6, label: 'Mega' }, { val: 51, label: 'T1+' }, { val: 52, label: 'T2+' },
  { val: 53, label: 'T3+' }, { val: 55, label: 'T5+' }, { val: 56, label: 'Mega+' },
];

@Component({
  selector: 'app-raids',
  imports: [FormsModule, ModalComponent],
  template: `
    <div class="page-header">
      <div class="page-title">Feeds de Raids</div>
      <div class="page-sub">Filtros de raids por nivel.</div>
    </div>

    <div class="card">
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <button class="btn btn-accent" (click)="openModal()">+ Nuevo raid</button>
        <button class="btn" (click)="openPaste()">&#128196; Pegar JSON</button>
      </div>

      @if (state.raids().length === 0) {
        <div class="empty"><div class="empty-icon">&#9876;</div><div>Sin raids configurados</div></div>
      } @else {
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Nombre</th><th>Niveles</th><th>Boost</th><th>Ex Gym</th><th>Distancia</th><th></th></tr></thead>
          <tbody>
            @for (r of state.raids(); track $index) {
              <tr>
                <td><strong>{{ r.name }}</strong></td>
                <td>
                  @for (l of r.levels; track l) {
                    <span class="tag tag-blue" style="margin:1px">{{ l }}</span>
                  }
                </td>
                <td>@if (r.boost) {<span class="tag tag-green">Si</span>} @else {<span class="tag tag-gray">No</span>}</td>
                <td>@if (r.ex) {<span class="tag tag-orange">Si</span>} @else {<span class="tag tag-gray">No</span>}</td>
                <td>{{ r.distance || 'Libre' }}</td>
                <td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-sm" (click)="openModal($index)">&#9998;</button>
                    <button class="btn btn-sm btn-danger" (click)="deleteRaid($index)">&#128465;</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table></div>
      }
    </div>

    <app-modal [open]="modalOpen()" title="Filtro de Raid" (closed)="modalOpen.set(false)">
      <div class="form-row form-2">
        <div><label>Nombre</label><input type="text" [(ngModel)]="form.name" placeholder="Tier 5 Legendarios"></div>
        <div><label>Distancia (km, 0 = ilimitada)</label><input type="number" [(ngModel)]="form.distance" min="0"></div>
      </div>
      <div>
        <label style="margin-bottom:8px">Niveles de raid</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          @for (lvl of raidLevels; track lvl.val) {
            <button class="btn btn-sm" [class.btn-accent]="isLevelSelected(lvl.val)" (click)="toggleLevel(lvl.val)">
              {{ lvl.label }}
            </button>
          }
        </div>
      </div>
      <div class="form-row form-2" style="margin-top:12px">
        <div>
          <label>Boost</label>
          <select [(ngModel)]="form.boost">
            <option [value]="0">No importa</option><option [value]="1">Solo potenciados</option>
          </select>
        </div>
        <div>
          <label>Ex Gym</label>
          <select [(ngModel)]="form.ex">
            <option [value]="0">No importa</option><option [value]="1">Solo Ex Gym</option>
          </select>
        </div>
      </div>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="saveRaid()">Guardar</button>
        <button class="btn" (click)="modalOpen.set(false)">Cancelar</button>
      </div>
    </app-modal>

    <app-modal [open]="pasteOpen()" title="Pegar raids JSON" (closed)="pasteOpen.set(false)">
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
export class RaidsComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);

  readonly raidLevels = RAID_LEVELS;
  modalOpen = signal(false);
  pasteOpen = signal(false);
  editIdx = signal(-1);
  pasteText = '';
  selectedLevels: number[] = [];
  form = { name: '', distance: 0, boost: 0, ex: 0 };

  isLevelSelected(val: number) { return this.selectedLevels.includes(val); }
  toggleLevel(val: number) {
    const idx = this.selectedLevels.indexOf(val);
    if (idx >= 0) this.selectedLevels.splice(idx, 1);
    else this.selectedLevels.push(val);
  }

  openModal(idx = -1) {
    this.editIdx.set(idx);
    if (idx >= 0) {
      const r = this.state.raids()[idx];
      this.form = { name: r.name, distance: r.distance, boost: r.boost, ex: r.ex };
      this.selectedLevels = [...(r.levels || [])];
    } else {
      this.form = { name: '', distance: 0, boost: 0, ex: 0 };
      this.selectedLevels = [];
    }
    this.modalOpen.set(true);
  }

  saveRaid() {
    if (!this.form.name) { this.notif.show('Pon un nombre', false); return; }
    const raid: Raid = {
      name: this.form.name, levels: [...this.selectedLevels],
      boost: +this.form.boost, ex: +this.form.ex, team: 0,
      distance: +this.form.distance || 0, priority: 0, sortValue: 0, sortDirection: 1,
    };
    const idx = this.editIdx();
    if (idx < 0) this.state.addRaid(raid);
    else this.state.updateRaid(idx, raid);
    this.modalOpen.set(false);
    this.notif.show('Raid guardado');
  }

  deleteRaid(i: number) {
    if (!confirm('Eliminar raid?')) return;
    this.state.deleteRaid(i);
    this.notif.show('Raid eliminado');
  }

  openPaste() { this.pasteText = ''; this.pasteOpen.set(true); }

  doPaste(append: boolean) {
    let parsed: any[];
    try { parsed = JSON.parse(this.pasteText.trim()); } catch (e: any) { this.notif.show('JSON invalido: ' + e.message, false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    this.state.setRaids(parsed, append);
    this.pasteOpen.set(false);
    this.notif.show(parsed.length + ' registros ' + (append ? 'agregados' : 'importados'));
  }
}

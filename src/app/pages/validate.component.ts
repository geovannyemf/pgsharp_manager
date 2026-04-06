import { Component, inject, signal } from '@angular/core';
import { StateService } from '../services/state.service';
import { ValidatorService, ValidationResult } from '../services/validator.service';
import { NotifService } from '../services/notif.service';

@Component({
  selector: 'app-validate',
  imports: [],
  template: `
    <div class="page-header">
      <div class="page-title">Validación de Archivo</div>
      <div class="page-sub">Verifica que tu configuración sea correcta antes de exportar a PGSharp.</div>
    </div>

    <div class="card">
      <div class="page-title" style="font-size: 16px; margin-bottom: 12px">Estado del Archivo Cargado</div>

      @if (!state.rawDat()) {
        <div class="empty">
          <div class="empty-icon">📄</div>
          <div>No hay archivo cargado</div>
          <div style="font-size: 12px; color: var(--muted); margin-top: 8px">Carga un archivo .dat desde la barra superior</div>
        </div>
      } @else {
        <button class="btn btn-accent" (click)="validateCurrent()" style="margin-bottom: 16px">
          🔍 Validar archivo actual
        </button>

        @if (validation()) {
          <div style="display: grid; gap: 12px">
            <!-- Resumen -->
            <div style="padding: 12px; background: var(--surface2); border-radius: 6px; border-left: 4px solid var(--accent)">
              @if (validation()!.isValid) {
                <div style="color: var(--success); font-weight: bold">✓ Validación EXITOSA</div>
              } @else {
                <div style="color: var(--error); font-weight: bold">✗ Validación FALLIDA</div>
              }
              <div style="font-size: 12px; color: var(--muted); margin-top: 4px">
                Todas las secciones están presentes y tienen el número correcto de elementos.
              </div>
            </div>

            <!-- Secciones -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
              @for (sec of getSections(); track sec) {
                <div
                  style="padding: 10px; border: 1px solid var(--border); border-radius: 6px; display: flex; justify-content: space-between; align-items: center"
                  [style.background]="getStatusColor(getSectionStatus(sec))"
                >
                  <div>
                    <div style="font-weight: 600; text-transform: capitalize">{{ sec }}</div>
                    <div style="font-size: 12px; color: var(--muted)">
                      {{ getSectionCount(sec) }} / {{ getSectionExpected(sec) }}
                    </div>
                  </div>
                  <div style="font-size: 18px">{{ getStatusIcon(getSectionStatus(sec)) }}</div>
                </div>
              }
            </div>

            <!-- Errores -->
            @if (validation()!.errors.length > 0) {
              <div style="padding: 10px; background: rgba(255, 0, 0, 0.05); border: 1px solid rgba(255, 0, 0, 0.2); border-radius: 6px">
                <div style="color: var(--error); font-weight: 600; margin-bottom: 6px">Errores:</div>
                <ul style="margin: 0; padding-left: 20px; font-size: 12px">
                  @for (err of validation()!.errors; track err) {
                    <li>{{ err }}</li>
                  }
                </ul>
              </div>
            }

            <!-- Warnings -->
            @if (validation()!.warnings.length > 0) {
              <div style="padding: 10px; background: rgba(255, 165, 0, 0.05); border: 1px solid rgba(255, 165, 0, 0.2); border-radius: 6px">
                <div style="color: var(--warning); font-weight: 600; margin-bottom: 6px">Avisos:</div>
                <ul style="margin: 0; padding-left: 20px; font-size: 12px">
                  @for (warn of validation()!.warnings; track warn) {
                    <li>{{ warn }}</li>
                  }
                </ul>
              </div>
            }

            <!-- Acción -->
            <div style="display: flex; gap: 8px">
              @if (validation()!.isValid) {
                <button class="btn btn-accent" (click)="exportAndValidate()">✓ Exportar (.dat validado)</button>
              } @else {
                <button class="btn" disabled style="opacity: 0.5">✗ Exportar (deshabilitado)</button>
              }
              <button class="btn" (click)="clearValidation()">Limpiar</button>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class ValidateComponent {
  readonly state = inject(StateService);
  private readonly validator = inject(ValidatorService);
  private readonly notif = inject(NotifService);

  validation = signal<ValidationResult | null>(null);

  validateCurrent() {
    const rawDat = this.state.rawDat();
    if (!rawDat) {
      this.notif.show('No hay archivo cargado', false);
      return;
    }

    const result = this.validator.validateDat(rawDat);
    this.validation.set(result);

    if (result.isValid) {
      this.notif.show('Validación exitosa - archivo listo para exportar');
    } else {
      this.notif.show('Validación fallida - revisa los errores abajo', false);
    }
  }

  clearValidation() {
    this.validation.set(null);
  }

  getSections() {
    return ['raids', 'favs', 'quests', 'feeds'];
  }

  getSectionStatus(sec: string): 'ok' | 'missing' | 'error' {
    const v = this.validation();
    if (!v) return 'missing';
    return (v.sections as any)[sec]?.status || 'missing';
  }

  getSectionCount(sec: string): number {
    const v = this.validation();
    if (!v) return 0;
    return (v.sections as any)[sec]?.count || 0;
  }

  getSectionExpected(sec: string): number {
    const v = this.validation();
    if (!v) return 0;
    return (v.expectedCounts as any)[sec] || 0;
  }

  exportAndValidate() {
    const rawDat = this.state.rawDat();
    if (!rawDat) {
      this.notif.show('No hay archivo cargado', false);
      return;
    }

    // Validar estado actual
    const result = this.validator.validateDat(rawDat);
    if (!result.isValid) {
      this.notif.show('Validación fallida - no se puede exportar', false);
      return;
    }

    // Exportar
    const buf = this.state.exportDat();
    if (!buf) {
      this.notif.show('Error al exportar', false);
      return;
    }

    // Validar exportación
    const expResult = this.validator.validateDat(buf);
    if (!expResult.isValid) {
      this.notif.show('Exportación generó archivo inválido - BUG DETECTADO', false);
      return;
    }

    // Descargar
    const blob = new Blob([buf], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PGSharp_export.dat';
    a.click();
    URL.revokeObjectURL(url);

    this.notif.show('Archivo exportado y validado - listo para PGSharp');
  }

  getStatusIcon(status: 'ok' | 'missing' | 'error'): string {
    switch (status) {
      case 'ok': return '✓';
      case 'missing': return '—';
      case 'error': return '✗';
    }
  }

  getStatusColor(status: 'ok' | 'missing' | 'error'): string {
    switch (status) {
      case 'ok': return 'rgba(0, 255, 0, 0.05)';
      case 'missing': return 'rgba(128, 128, 128, 0.05)';
      case 'error': return 'rgba(255, 0, 0, 0.05)';
    }
  }
}

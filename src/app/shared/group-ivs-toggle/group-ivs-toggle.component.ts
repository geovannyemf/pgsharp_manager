import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-group-ivs-toggle',
  standalone: true,
  template: `
    <div
      class="group-ivs-card"
      [class.on]="value()"
      role="switch"
      [attr.aria-checked]="value()"
      (click)="toggle.emit()"
    >
      <div class="group-ivs-top">
        <div class="group-ivs-text">
          <div class="group-ivs-title">
            Agrupar IVs
            <span class="group-ivs-badge">{{ value() ? 'On' : 'Off' }}</span>
          </div>
        </div>
        <div class="toggle-track" [class.on]="value()">
          <div class="toggle-thumb"></div>
        </div>
      </div>
      <div class="group-ivs-desc">
        Pokemon con los mismos IVs se combinan en un feed. Nivel: <em>minimo compartido</em>.
      </div>
    </div>
  `,
  styles: [`
    .group-ivs-card {
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
      cursor: pointer;
      transition: border-color .2s, background .2s;
      user-select: none;
    }
    .group-ivs-card:hover {
      border-color: var(--border2);
      background: var(--surface3);
    }
    .group-ivs-card.on {
      border-color: rgba(0, 229, 160, 0.28);
      background: rgba(0, 229, 160, 0.04);
    }
    .group-ivs-card.on:hover {
      border-color: rgba(0, 229, 160, 0.45);
    }
    .group-ivs-top {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .group-ivs-text {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: 1;
    }
    .group-ivs-title {
      font-size: 11px;
      font-weight: 600;
      color: var(--text);
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: var(--mono);
      letter-spacing: 0.3px;
    }
    .group-ivs-badge {
      font-family: var(--mono);
      font-size: 9px;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 1px 5px;
      border-radius: 4px;
      background: var(--surface2);
      color: var(--muted);
      border: 1px solid var(--border);
      transition: background .2s, color .2s, border-color .2s;
    }
    .group-ivs-card.on .group-ivs-badge {
      background: rgba(0, 229, 160, 0.12);
      color: var(--accent);
      border-color: rgba(0, 229, 160, 0.35);
    }
    .group-ivs-desc {
      font-size: 11px;
      color: var(--muted);
      line-height: 1.5;
      padding-top: 6px;
      margin-top: 2px;
      border-top: 1px solid var(--border);
    }
    .group-ivs-desc em {
      color: rgba(0, 229, 160, 0.7);
      font-style: normal;
      font-family: var(--mono);
      font-size: 10px;
    }
    .toggle-track {
      width: 42px;
      height: 24px;
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 24px;
      position: relative;
      cursor: pointer;
      flex-shrink: 0;
      transition: background .2s, border-color .2s;
    }
    .toggle-track.on {
      background: var(--accent);
      border-color: var(--accent);
    }
    .toggle-thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--muted);
      transition: transform .2s, background .2s;
    }
    .toggle-track.on .toggle-thumb {
      transform: translateX(18px);
      background: #000;
    }
  `],
})
export class GroupIvsToggleComponent {
  readonly value = input.required<boolean>();
  readonly toggle = output<void>();
}

import { Injectable, signal } from '@angular/core';

export interface NotifState {
  message: string;
  ok: boolean;
  visible: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotifService {
  readonly state = signal<NotifState>({ message: '', ok: true, visible: false });
  private timer: any;

  show(message: string, ok = true) {
    clearTimeout(this.timer);
    this.state.set({ message, ok, visible: true });
    this.timer = setTimeout(() => this.state.update(s => ({ ...s, visible: false })), 3200);
  }
}

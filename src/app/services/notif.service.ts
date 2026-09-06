import { Injectable, signal } from '@angular/core';

export interface DeletedItem {
  name: string;
  league: string;
  pct?: string;
  ivs?: string;
  level?: string;
  count?: number;
}

export interface NotifState {
  message: string;
  ok: boolean;
  visible: boolean;
  deleted?: DeletedItem;
  onUndo?: () => void;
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

  showDelete(item: DeletedItem, onUndo: () => void) {
    clearTimeout(this.timer);
    this.state.set({ message: '', ok: true, visible: true, deleted: item, onUndo });
    this.timer = setTimeout(() => this.state.update(s => ({ ...s, visible: false, onUndo: undefined })), 3200);
  }

  dismiss() {
    clearTimeout(this.timer);
    this.state.update(s => ({ ...s, visible: false, onUndo: undefined }));
  }
}

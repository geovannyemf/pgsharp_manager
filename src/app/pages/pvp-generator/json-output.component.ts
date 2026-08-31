import { Component, Output, EventEmitter, Input, inject, signal, HostListener } from '@angular/core';
import { FeedData } from '../../models/pvp-generator/pvp-ranking.model';
import { NativeFileService } from '../../services/native-file.service';

@Component({
  selector: 'app-json-output',
  templateUrl: './json-output.component.html',
  styleUrls: ['./json-output.component.css', './shared.css'],
  standalone: true,
})
export class JsonOutputComponent {
  private readonly nativeFile = inject(NativeFileService);
  @Output() addToFeeds = new EventEmitter<void>();
  @Output() importJson = new EventEmitter<void>();
  @Input() set jsonData(data: FeedData[]) {
    this.mockJsonData = data;
    this.jsonString = JSON.stringify(data, null, 2);
  }

  mockJsonData: FeedData[] = [
    {
      name: '[PVP GL #1] Galvantula',
      pokemons: [596],
      minAtk: 0,
      maxAtk: 0,
      minDef: 15,
      maxDef: 15,
      minSta: 15,
      maxSta: 15,
      level: 51,
      lvmax: 51,
      notif: true,
    },
  ];

  jsonString = JSON.stringify(this.mockJsonData, null, 2);

  copyToClipboard() {
    navigator.clipboard.writeText(this.jsonString);
  }

  async downloadJson() {
    const uri = await this.nativeFile.saveText('pvp-rankings.json', this.jsonString);
    if (uri) alert('Guardado en:\n' + uri);
  }

  onAddToFeeds() {
    this.addToFeeds.emit();
  }

  onImportJson() {
    this.menuOpen.set(false);
    this.importJson.emit();
  }

  menuOpen = signal(false);
  toggleMenu() { this.menuOpen.update(v => !v); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const el = e.target as HTMLElement;
    if (!el.closest('.json-menu-wrap')) this.menuOpen.set(false);
  }
}

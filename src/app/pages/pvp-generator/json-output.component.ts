import { Component, Output, EventEmitter, Input } from '@angular/core';
import { FeedData } from '../../models/pvp-generator/pvp-ranking.model';

@Component({
  selector: 'app-json-output',
  templateUrl: './json-output.component.html',
  styleUrls: ['./json-output.component.css', './shared.css'],
  standalone: true,
})
export class JsonOutputComponent {
  @Output() addToFeeds = new EventEmitter<void>();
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

  downloadJson() {
    const blob = new Blob([this.jsonString], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pvp-rankings.json';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  onAddToFeeds() {
    this.addToFeeds.emit();
  }
}

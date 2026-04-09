import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-json-output',
  templateUrl: './json-output.component.html',
  styleUrls: ['./json-output.component.css', './shared.css'],
  standalone: true,
})
export class JsonOutputComponent {
  @Output() addToFeeds = new EventEmitter<void>();
  mockJsonData = [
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
    {
      name: '[PVP GL #2] Crobat',
      pokemons: [169],
      minAtk: 0,
      maxAtk: 0,
      minDef: 14,
      maxDef: 14,
      minSta: 15,
      maxSta: 15,
      level: 51,
      lvmax: 51,
      notif: true,
    },
    {
      name: '[PVP GL #3] Scrafty',
      pokemons: [559],
      minAtk: 0,
      maxAtk: 0,
      minDef: 13,
      maxDef: 13,
      minSta: 15,
      maxSta: 15,
      level: 50,
      lvmax: 50,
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

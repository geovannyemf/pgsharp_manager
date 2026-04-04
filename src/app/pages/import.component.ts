import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StateService } from '../services/state.service';
import { NotifService } from '../services/notif.service';
import { Feed } from '../models/state.model';

@Component({
  selector: 'app-import',
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">Importar JSON</div>
      <div class="page-sub">Pega listas externas — ciudades top spawn, PvP meta, etc.</div>
    </div>

    <div class="card">
      <div class="card-title">Favoritos — pega lista de ciudades</div>
      <p style="color:var(--muted);font-size:12px;margin-bottom:10px">
        Formato: <code style="color:var(--accent)">[ name, lat, lng, tz ]</code>
      </p>
      <textarea [(ngModel)]="favsJson" rows="7" [placeholder]="favsPlaceholder"></textarea>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="importSection('favs', false)">Importar y reemplazar</button>
        <button class="btn" (click)="importSection('favs', true)">Agregar a existentes</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Feeds de Pokemon — pega lista de filtros</div>
      <textarea [(ngModel)]="feedsJson" rows="7" [placeholder]="feedsPlaceholder"></textarea>
      <div class="btn-row">
        <button class="btn btn-accent" (click)="importSection('feeds', false)">Importar feeds</button>
        <button class="btn" (click)="importSection('feeds', true)">Agregar a feeds</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Plantillas rapidas</div>
      <div class="btn-row">
        <button class="btn" (click)="tpl100iv()">100IV todos</button>
        <button class="btn" (click)="tplPvp()">PvP GL template</button>
        <button class="btn" (click)="tplGym()">Gimnasios</button>
        <button class="btn" (click)="tplCities()">50 ciudades top</button>
      </div>
    </div>
  `,
})
export class ImportComponent {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);

  favsJson = '';
  feedsJson = '';
  readonly favsPlaceholder = '[{"name":"CDMX","lat":19.4269,"lng":-99.1927,"tz":"America/Mexico_City"}]';
  readonly feedsPlaceholder = '[{"name":"100IV","checkAll":true,"level":1,"lvmax":36,"minIV":100,"maxIV":100}]';

  importSection(section: 'favs' | 'feeds', append: boolean) {
    const raw = section === 'favs' ? this.favsJson : this.feedsJson;
    let parsed: any[];
    try { parsed = JSON.parse(raw.trim()); } catch { this.notif.show('JSON invalido', false); return; }
    if (!Array.isArray(parsed)) { this.notif.show('Debe ser un array', false); return; }
    if (section === 'favs') this.state.setFavs(parsed, append);
    else this.state.setFeeds(parsed, append);
    this.notif.show(parsed.length + ' registros importados');
  }

  tpl100iv() {
    const feed: Feed = {
      name: '100IV todos', checkAll: true, level: 1, lvmax: 36, minIV: 100, maxIV: 100,
      onlyShiny: false, attrMode: 0, minatk: 0, maxatk: 15, mindef: 0, maxdef: 15,
      minsta: 0, maxsta: 15, gender: 0, form: 0, size: 0, notif: true,
      distance: 0, priority: 0, shiny: true, sortValue: 0, sortDirection: 1,
    };
    this.state.addFeed(feed);
    this.notif.show('Feed 100IV agregado');
  }

  tplPvp() {
    const feed: Feed = {
      name: 'PvP GL Template', checkAll: false, level: 1, lvmax: 25, minIV: 0, maxIV: 100,
      onlyShiny: false, attrMode: 1, minatk: 0, maxatk: 1, mindef: 13, maxdef: 15,
      minsta: 13, maxsta: 15, gender: 0, form: 0, size: 0, notif: true,
      distance: 0, priority: 0, pokemons: [], shiny: true, sortValue: 0, sortDirection: 1,
    };
    this.state.addFeed(feed);
    this.notif.show('Template PvP GL agregado — edita los IDs');
  }

  tplGym() {
    const feed: Feed = {
      name: 'Gimnasios 100IV 35LV', checkAll: false, level: 35, lvmax: 36, minIV: 100, maxIV: 100,
      onlyShiny: false, attrMode: 0, minatk: 0, maxatk: 15, mindef: 0, maxdef: 15,
      minsta: 0, maxsta: 15, gender: 0, form: 0, size: 0, notif: true,
      distance: 0, priority: 0, pokemons: [131, 143, 242, 289, 376, 445, 446, 468],
      shiny: true, sortValue: 0, sortDirection: 1,
    };
    this.state.addFeed(feed);
    this.notif.show('Feed gimnasios agregado');
  }

  tplCities() {
    const cities = [
      { name: 'NYC Central Park', lat: 40.7829, lng: -73.9654, tz: 'America/New_York' },
      { name: 'San Francisco Union Square', lat: 37.7879, lng: -122.4075, tz: 'America/Los_Angeles' },
      { name: 'Los Angeles Santa Monica', lat: 34.0195, lng: -118.4912, tz: 'America/Los_Angeles' },
      { name: 'Chicago Millennium Park', lat: 41.8826, lng: -87.6233, tz: 'America/Chicago' },
      { name: 'Miami Brickell', lat: 25.7617, lng: -80.1918, tz: 'America/New_York' },
      { name: 'Sydney Opera House', lat: -33.8568, lng: 151.2153, tz: 'Australia/Sydney' },
      { name: 'Melbourne Flinders', lat: -37.8136, lng: 144.9631, tz: 'Australia/Sydney' },
      { name: 'London Hyde Park', lat: 51.5074, lng: -0.1657, tz: 'Europe/London' },
      { name: 'Tokyo Shibuya', lat: 35.6595, lng: 139.7004, tz: 'Asia/Tokyo' },
      { name: 'Tokyo Shinjuku', lat: 35.6896, lng: 139.6917, tz: 'Asia/Tokyo' },
      { name: 'Tokyo Akihabara', lat: 35.7022, lng: 139.7741, tz: 'Asia/Tokyo' },
      { name: 'Osaka Namba', lat: 34.6686, lng: 135.5018, tz: 'Asia/Tokyo' },
      { name: 'Paris Champ de Mars', lat: 48.8566, lng: 2.2972, tz: 'Europe/Paris' },
      { name: 'Barcelona Park Guell', lat: 41.4145, lng: 2.1527, tz: 'Europe/Madrid' },
      { name: 'Madrid Retiro', lat: 40.4153, lng: -3.6844, tz: 'Europe/Madrid' },
      { name: 'CDMX Chapultepec', lat: 19.4269, lng: -99.1927, tz: 'America/Mexico_City' },
      { name: 'CDMX Zocalo', lat: 19.4326, lng: -99.1332, tz: 'America/Mexico_City' },
      { name: 'CDMX Polanco', lat: 19.4320, lng: -99.1978, tz: 'America/Mexico_City' },
      { name: 'Guadalajara Minerva', lat: 20.6748, lng: -103.3816, tz: 'America/Mexico_City' },
      { name: 'Monterrey Macroplaza', lat: 25.6714, lng: -100.3090, tz: 'America/Monterrey' },
      { name: 'Sao Paulo Ibirapuera', lat: -23.5877, lng: -46.6577, tz: 'America/Sao_Paulo' },
      { name: 'Rio de Janeiro Ipanema', lat: -22.9838, lng: -43.2096, tz: 'America/Sao_Paulo' },
      { name: 'Buenos Aires Palermo', lat: -34.5755, lng: -58.4348, tz: 'America/Argentina/Buenos_Aires' },
      { name: 'Santiago Las Condes', lat: -33.4086, lng: -70.5666, tz: 'America/Santiago' },
      { name: 'Lima Miraflores', lat: -12.1191, lng: -77.0286, tz: 'America/Lima' },
      { name: 'Bogota Zona Rosa', lat: 4.6683, lng: -74.0587, tz: 'America/Bogota' },
      { name: 'Singapore Marina Bay', lat: 1.2834, lng: 103.8607, tz: 'Asia/Singapore' },
      { name: 'Hong Kong Mong Kok', lat: 22.3193, lng: 114.1694, tz: 'Asia/Hong_Kong' },
      { name: 'Seoul Hongdae', lat: 37.5563, lng: 126.9236, tz: 'Asia/Seoul' },
      { name: 'Seoul Gangnam', lat: 37.5172, lng: 127.0473, tz: 'Asia/Seoul' },
      { name: 'Bangkok Sukhumvit', lat: 13.7309, lng: 100.5600, tz: 'Asia/Bangkok' },
      { name: 'Dubai Downtown', lat: 25.1972, lng: 55.2744, tz: 'Asia/Dubai' },
      { name: 'Amsterdam Leidseplein', lat: 52.3631, lng: 4.8827, tz: 'Europe/Amsterdam' },
      { name: 'Berlin Mitte', lat: 52.5200, lng: 13.4050, tz: 'Europe/Berlin' },
      { name: 'Rome Colosseum', lat: 41.8902, lng: 12.4922, tz: 'Europe/Rome' },
      { name: 'Toronto Harbourfront', lat: 43.6388, lng: -79.3805, tz: 'America/Toronto' },
      { name: 'Vancouver Robson', lat: 49.2827, lng: -123.1207, tz: 'America/Vancouver' },
      { name: 'Honolulu Waikiki', lat: 21.2769, lng: -157.8294, tz: 'Pacific/Honolulu' },
      { name: 'Taipei Xinyi', lat: 25.0330, lng: 121.5654, tz: 'Asia/Taipei' },
      { name: 'Auckland Waterfront', lat: -36.8485, lng: 174.7633, tz: 'Pacific/Auckland' },
      { name: 'Moscow Arbat', lat: 55.7520, lng: 37.5920, tz: 'Europe/Moscow' },
      { name: 'Istanbul Taksim', lat: 41.0370, lng: 28.9850, tz: 'Europe/Istanbul' },
      { name: 'Cairo Zamalek', lat: 30.0626, lng: 31.2200, tz: 'Africa/Cairo' },
      { name: 'Mumbai Bandra', lat: 19.0596, lng: 72.8295, tz: 'Asia/Kolkata' },
      { name: 'Delhi Connaught Place', lat: 28.6315, lng: 77.2167, tz: 'Asia/Kolkata' },
      { name: 'Jakarta Menteng', lat: -6.1944, lng: 106.8294, tz: 'Asia/Jakarta' },
      { name: 'Manila BGC', lat: 14.5540, lng: 121.0480, tz: 'Asia/Manila' },
      { name: 'Kuala Lumpur KLCC', lat: 3.1578, lng: 101.7123, tz: 'Asia/Kuala_Lumpur' },
      { name: 'Warsaw Old Town', lat: 52.2496, lng: 21.0120, tz: 'Europe/Warsaw' },
      { name: 'Vienna Prater', lat: 48.2169, lng: 16.3968, tz: 'Europe/Vienna' },
      { name: 'Zurich Bahnhof', lat: 47.3769, lng: 8.5417, tz: 'Europe/Zurich' },
    ];
    const existing = this.state.favs();
    const newCities = cities.filter(c => !existing.find(f => f.name === c.name));
    this.state.setFavs(newCities, true);
    this.notif.show(newCities.length + ' ciudades nuevas agregadas');
  }
}

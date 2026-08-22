import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StateService } from './services/state.service';
import { NotifService } from './services/notif.service';
import { NotifComponent } from './shared/notif.component';
import { BottomNavComponent } from './shared/bottom-nav.component';
import { FarmSpotsService } from './services/farm-spots.service';
import { NativeFileService } from './services/native-file.service';
import { App } from '@capacitor/app';
import { Filesystem } from '@capacitor/filesystem';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NotifComponent, BottomNavComponent],
  template: `
    <div class="app">
      <!-- TOPBAR -->
      <div class="topbar">
        @if (!isMobile()) {
          <button class="hamburger" (click)="sidebarOpen.set(!sidebarOpen())">&#9776;</button>
        }
        <div class="logo">&#9633; PGSharp Manager</div>
        <div style="color:var(--muted);font-size:12px;font-family:var(--mono)">{{ fileLoaded }}</div>
        @if (!isMobile()) {
          <div class="topbar-actions">
            <button class="btn" (click)="fileInput.click()">&#8679; Cargar .dat</button>
            <input #fileInput type="file" accept=".dat" style="display:none" (change)="loadDat($event)">
            <button class="btn btn-accent" (click)="exportDat()">&#8681; Exportar .dat</button>
          </div>
        } @else {
          <div class="topbar-actions">
            <button class="btn btn-sm" (click)="fileInput.click()">&#8679;</button>
            <input #fileInput type="file" accept=".dat" style="display:none" (change)="loadDat($event)">
            <button class="btn btn-sm btn-accent" (click)="exportDat()">&#8681;</button>
          </div>
        }
      </div>

      <!-- SIDEBAR (solo desktop) -->
      @if (!isMobile()) {
        <div class="sidebar" [class.open]="sidebarOpen()" (click)="sidebarOpen.set(false)">
          <div class="nav-section">Configuracion</div>
          <a class="nav-item" routerLink="/favs" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10zm0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/></svg>
            Favoritos <span class="badge" [class.active]="state.favs().length > 0">{{ state.favs().length }}</span>
          </a>
          <a class="nav-item" routerLink="/feeds" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/><path d="M10.97 4.97a.75.75 0 0 1 1.071 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"/></svg>
            Feeds Pokemon <span class="badge" [class.active]="state.feeds().length > 0">{{ state.feeds().length }}</span>
          </a>
          <a class="nav-item" routerLink="/raids" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M5.255 5.786a.237.237 0 0 0 .241.247h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286zm1.557 5.763c0 .533.425.927 1.01.927.609 0 1.028-.394 1.028-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94z"/></svg>
            Raids <span class="badge" [class.active]="state.raids().length > 0">{{ state.raids().length }}</span>
          </a>
          <a class="nav-item" routerLink="/quests" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5zm0 1h6a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/></svg>
            Misiones <span class="badge" [class.active]="state.quests().length > 0">{{ state.quests().length }}</span>
          </a>
          <div class="nav-section" style="margin-top:16px">Herramientas</div>
          <a class="nav-item" routerLink="/pvp-generator" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8.5 6.5a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm3 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm-8 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm1.5-9a.5.5 0 0 0-.5.5v.5H2.5a.5.5 0 0 0 0 1h11a.5.5 0 0 0 0-1H12V2a.5.5 0 0 0-.5-.5h-1V.5a.5.5 0 0 0-1 0v1h-5v-1a.5.5 0 0 0-1 0v1H4.5z"/></svg>
            PVP Generator
          </a>
          <a class="nav-item" routerLink="/farm-spots" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm0 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 3a4 4 0 1 0 0 8A4 4 0 0 0 8 4zm0 1a3 3 0 1 1 0 6A3 3 0 0 1 8 5zm0 2a1 1 0 1 0 0 2A1 1 0 0 0 8 7z"/></svg>
            Farm Spots
          </a>
          <a class="nav-item" routerLink="/import" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/></svg>
            Importar JSON
          </a>
          <a class="nav-item" routerLink="/raw" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2z"/></svg>
            JSON Raw
          </a>
          <a class="nav-item" routerLink="/validate" routerLinkActive="active">
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 0 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/></svg>
            Validacion
          </a>
        </div>
      }

      <!-- MAIN -->
      <div class="main" [class.main-mobile]="isMobile()">
        <router-outlet />
      </div>
    </div>

    <!-- BOTTOM NAV (solo mobile) -->
    @if (isMobile()) {
      <app-bottom-nav />
    }

    <app-notif />
  `,
})
export class AppComponent implements OnInit {
  readonly state = inject(StateService);
  private readonly notif = inject(NotifService);
  private readonly farmSpotsSvc = inject(FarmSpotsService);
  private readonly nativeFile = inject(NativeFileService);
  private readonly bp = inject(BreakpointObserver);
  sidebarOpen = signal(false);
  fileLoaded = 'Sin archivo cargado';
  readonly isMobile = toSignal(
    this.bp.observe('(max-width: 768px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  ngOnInit() {
    App.addListener('appUrlOpen', ({ url }) => this.handleIntentUrl(url));
    App.getLaunchUrl().then(r => { if (r?.url) this.handleIntentUrl(r.url); });
  }

  private async handleIntentUrl(url: string) {
    try {
      const { data } = await Filesystem.readFile({ path: url });
      const raw = typeof data === 'string'
        ? Uint8Array.from(atob(data), c => c.charCodeAt(0))
        : new Uint8Array(await (data as Blob).arrayBuffer());
      this.state.parseDat(raw);
      this.farmSpotsSvc.importFavsAsSpots();
      const name = url.split('/').pop() ?? 'archivo.dat';
      this.fileLoaded = '📄 ' + name;
      this.notif.show('Archivo cargado: ' + name);
    } catch {
      this.notif.show('Error al leer el archivo .dat', false);
    }
  }

  loadDat(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.fileLoaded = '&#128196; ' + file.name;
    const reader = new FileReader();
    reader.onload = (e) => {
      const buf = new Uint8Array(e.target!.result as ArrayBuffer);
      this.state.parseDat(buf);
      this.farmSpotsSvc.importFavsAsSpots();
      this.notif.show('Archivo cargado: ' + file.name);
    };
    reader.readAsArrayBuffer(file);
  }

  async exportDat() {
    const buf = this.state.exportDat();
    if (!buf) { this.notif.show('Carga primero un .dat original', false); return; }
    const uri = await this.nativeFile.saveBinary('PGSharp_export.dat', buf);
    if (uri) alert('Guardado en:\n' + uri);
    this.notif.show('Archivo .dat exportado');
  }
}

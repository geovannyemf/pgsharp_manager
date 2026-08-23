import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  styles: [`
    :host { display: contents; }
    .bottom-nav {
      position: fixed; bottom: 0; left: 0; right: 0;
      height: var(--bottom-nav-h, 56px);
      background: var(--surface); border-top: 1px solid var(--border);
      display: flex; z-index: 200;
    }
    .bnav-item {
      flex: 1; display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 3px; padding: 6px 4px;
      color: var(--muted); font-size: 10px; cursor: pointer;
      transition: color .15s; border: none; background: none;
      text-decoration: none; position: relative;
    }
    .bnav-item.active { color: var(--accent2); }
    .bnav-item svg { width: 20px; height: 20px; flex-shrink: 0; }
    .bnav-badge {
      position: absolute; top: 4px; right: calc(50% - 18px);
      background: var(--danger); color: #fff;
      font-size: 9px; font-family: var(--mono);
      padding: 1px 4px; border-radius: 6px; line-height: 1.4;
      min-width: 14px; text-align: center;
    }
  `],
  template: `
    <nav class="bottom-nav">
      <a class="bnav-item" routerLink="/favs" routerLinkActive="active">
        @if (state.favs().length > 0) { <span class="bnav-badge">{{ state.favs().length }}</span> }
        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10zm0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/></svg>
        Favs
      </a>
      <a class="bnav-item" routerLink="/feeds" routerLinkActive="active">
        @if (state.feeds().length > 0) { <span class="bnav-badge">{{ state.feeds().length }}</span> }
        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/><path d="M10.97 4.97a.75.75 0 0 1 1.071 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"/></svg>
        Feeds
      </a>
      <a class="bnav-item" routerLink="/raids" routerLinkActive="active">
        @if (state.raids().length > 0) { <span class="bnav-badge">{{ state.raids().length }}</span> }
        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M5.255 5.786a.237.237 0 0 0 .241.247h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286zm1.557 5.763c0 .533.425.927 1.01.927.609 0 1.028-.394 1.028-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94z"/></svg>
        Raids
      </a>
      <a class="bnav-item" routerLink="/quests" routerLinkActive="active">
        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 10.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5zm0-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5z"/><path d="M3 0h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm0 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H3z"/></svg>
        Misiones
      </a>
      <a class="bnav-item" routerLink="/pvp-generator" routerLinkActive="active">
        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8.5 6.5a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm3 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm-8 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0zm1.5-9a.5.5 0 0 0-.5.5v.5H2.5a.5.5 0 0 0 0 1h11a.5.5 0 0 0 0-1H12V2a.5.5 0 0 0-.5-.5h-1V.5a.5.5 0 0 0-1 0v1h-5v-1a.5.5 0 0 0-1 0v1H4.5z"/></svg>
        PVP
      </a>
    </nav>
  `,
})
export class BottomNavComponent {
  readonly state = inject(StateService);
}

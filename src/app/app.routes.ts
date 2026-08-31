import { Routes } from '@angular/router';
import { FavsComponent } from './pages/favs.component';
import { FeedsComponent } from './pages/feeds.component';
import { RaidsComponent } from './pages/raids.component';
import { QuestsComponent } from './pages/quests.component';
import { PvpGeneratorComponent } from './pages/pvp-generator/pvp-generator.component';
import { FarmSpotsComponent } from './pages/farm-spots/farm-spots.component';

export const routes: Routes = [
  { path: '', redirectTo: 'favs', pathMatch: 'full' },
  { path: 'favs', component: FavsComponent },
  { path: 'feeds', component: FeedsComponent },
  { path: 'raids', component: RaidsComponent },
  { path: 'quests', component: QuestsComponent },
  { path: 'pvp-generator', component: PvpGeneratorComponent },
  { path: 'farm-spots', component: FarmSpotsComponent },
  { path: '**', redirectTo: 'favs' },
];

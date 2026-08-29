import { Routes } from '@angular/router';
import { FavsComponent } from './pages/favs.component';
import { FeedsComponent } from './pages/feeds.component';
import { RaidsComponent } from './pages/raids.component';
import { QuestsComponent } from './pages/quests.component';
import { ImportComponent } from './pages/import.component';
import { RawComponent } from './pages/raw.component';
import { ValidateComponent } from './pages/validate.component';
import { PvpGeneratorComponent } from './pages/pvp-generator/pvp-generator.component';
import { FarmSpotsComponent } from './pages/farm-spots/farm-spots.component';

export const routes: Routes = [
  { path: '', redirectTo: 'favs', pathMatch: 'full' },
  { path: 'favs', component: FavsComponent },
  { path: 'feeds', component: FeedsComponent },
  { path: 'raids', component: RaidsComponent },
  { path: 'quests', component: QuestsComponent },
  { path: 'import', component: ImportComponent },
  { path: 'raw', component: RawComponent },
  { path: 'validate', component: ValidateComponent },
  { path: 'pvp-generator', component: PvpGeneratorComponent },
  { path: 'farm-spots', component: FarmSpotsComponent },
];

export interface Fav {
  name: string;
  lat: number;
  lng: number;
  tz: string;
}

export interface Feed {
  name: string;
  checkAll: boolean;
  level: number;
  lvmax: number;
  minIV: number;
  maxIV: number;
  onlyShiny: boolean;
  attrMode: number;
  minatk: number;
  maxatk: number;
  mindef: number;
  maxdef: number;
  minsta: number;
  maxsta: number;
  gender: number;
  form: number;
  size: number;
  notif: boolean;
  distance: number;
  priority: number;
  shiny: boolean;
  sortValue: number;
  sortDirection: number;
  pokemons?: number[];
}

export interface Raid {
  name: string;
  levels: number[];
  boost: number;
  ex: number;
  team: number;
  distance: number;
  priority: number;
  sortValue: number;
  sortDirection: number;
}

export interface Quest {
  r_type: number;
  r_i: number;
  r_i2: number;
  name: string;
  distance: number;
  priority: number;
}

import { FarmSpot } from './farm-spot.model';

export interface AppState {
  favs: Fav[];
  feeds: Feed[];
  raids: Raid[];
  quests: Quest[];
  farmSpots: FarmSpot[];
  rawDat: Uint8Array | null;
}

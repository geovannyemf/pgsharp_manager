export type SpotType = 'nido' | 'gyms' | 'raids' | 'stops';

export interface FarmSpotMeta {
  stops: number;
  gyms: number;
  spawnRate: number;
  community: number;
  country: string;
  peakHours: string;
  types: SpotType[];
}

export interface FarmSpot {
  name: string;
  lat: number;
  lng: number;
  tz: string;
  isFav: boolean;
  source: 'curated' | 'custom' | 'imported';
  meta: FarmSpotMeta;
}

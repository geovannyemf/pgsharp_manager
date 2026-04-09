export interface PvpRanking {
  rank: number;
  pokemon: string;
  speciesId: number;
  atk: number;
  def: number;
  hp: number;
  level: number;
  cp: number;
  score: number;
  id?: string;
}

export interface PvpLeague {
  id: string;
  label: string;
  icon: string;
  color: string;
  cpLimit?: number;
}

export interface PvpResponse {
  speciesId: number;
  speciesName: string;
  types: string[];
  attack: number;
  defense: number;
  hp: number;
  rating: number;
  scores: Array<{
    rank: number;
    rating: number;
    capped: boolean;
  }>;
}

export interface FeedData {
  name: string;
  pokemons: number[];
  minAtk: number;
  maxAtk: number;
  minDef: number;
  maxDef: number;
  minSta: number;
  maxSta: number;
  level: number;
  lvmax: number;
  notif: boolean;
}

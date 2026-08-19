export interface PvpRanking {
  rank: number;
  pokemon: string;
  speciesId: string | number;
  dex?: number;
  atk: number;
  def: number;
  hp: number;
  level: number;
  cp: number;
  score: number;
  id?: string;
  // Base stats del gamemaster (para calculo de IVs)
  baseAtk?: number;
  baseDef?: number;
  baseHp?: number;
  // IVs rank 1 PvP (calculados exhaustivamente, no defaultIVs de gamemaster)
  atkIV?: number;
  defIV?: number;
  hpIV?: number;
  statProduct?: number;
  ivsLoading?: boolean;
  // Cadena evolutiva completa (dex numbers) para el feed de PGSharp, excluye babies
  evolutionChainDexes?: number[];
}

export type CupGroup = 'little' | 'great' | 'ultra' | 'master';

export interface CupDefinition {
  name: string;
  title: string;
  league: number;
  group: CupGroup;
  emoji: string;
  base?: boolean;
  unavailable?: boolean;
}

export interface PvpLeague {
  id: string;
  label: string;
  icon: string;
  color: string;
  cpLimit?: number;
}

export interface PvpResponse {
  speciesId: string | number;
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
  level?: number;
  cp?: number;
  dex?: number;
  // Base stats originales (del gamemaster) para calculo de IVs
  baseAtk?: number;
  baseDef?: number;
  baseHp?: number;
  evolutionChainDexes?: number[];
}

export interface FeedData {
  name: string;
  pokemons: (string | number)[];
  minAtk: number;
  maxAtk: number;
  minDef: number;
  maxDef: number;
  minSta: number;
  maxSta: number;
  level: number;
  lvmax: number;
  notif: boolean;
  pokemonName?: string;
  league?: string;
  rank?: number;
}

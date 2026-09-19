// Tipos compartidos para ordenacion y agrupacion del PVP Generator.
// SortField incluye 'km' (usado en manual-search); results-table y pvp-generator
// solo usan el subconjunto sin 'km', pero el tipo union ampliado es el superset correcto.

export type SortField = 'name' | 'rank' | 'km' | 'dex' | 'ivs' | 'none';
export type GroupCriterion = 'liga' | 'dist' | 'pkmn' | 'nivel';

export interface GroupBlock<T = unknown> {
  key: string;
  label: string;
  rows: T[];
}

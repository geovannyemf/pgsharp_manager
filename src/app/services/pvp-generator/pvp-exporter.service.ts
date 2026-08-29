import { Injectable } from '@angular/core';
import { PvpRanking, FeedData } from '../../models/pvp-generator/pvp-ranking.model';

const LEAGUE_ABBR: Record<string, string> = { great: 'GL', ultra: 'UL', master: 'ML' };

export type NivelMode = 'base' | 'mid' | 'max';
export const NIVEL_SUFFIX: Record<NivelMode, string> = { base: 'B', mid: 'MD', max: 'MX' };

export type FeedFormat = 'short' | 'rank' | 'km' | 'full';

export function feedId(n: number): string {
  return n < 100 ? String(n).padStart(2, '0') : String(n);
}

export function discriminantPrefixes(names: string[]): Map<string, string> {
  const result = new Map<string, string>();
  const groups = new Map<string, string[]>();
  for (const name of names) {
    const key = name.substring(0, 4).toLowerCase();
    const g = groups.get(key) ?? [];
    g.push(name);
    groups.set(key, g);
  }
  for (const group of groups.values()) {
    const unique = [...new Set(group.map(n => n.toLowerCase()))];
    const pfx = unique.length === 1
      ? unique[0].substring(0, 4)
      : (() => {
          const map = new Map<string, string>();
          for (let i = 0; i < unique.length; i++) {
            let len = 4;
            for (let j = 0; j < unique.length; j++) {
              if (i === j) continue;
              let diff = 0;
              while (diff < unique[i].length && diff < unique[j].length && unique[i][diff] === unique[j][diff]) diff++;
              len = Math.max(len, Math.min(diff + 2, unique[i].length));
            }
            map.set(unique[i], unique[i].substring(0, len));
          }
          return map;
        })();
    for (const name of group) {
      const key = typeof pfx === 'string' ? pfx : (pfx.get(name.toLowerCase()) ?? name.substring(0, 4).toLowerCase());
      result.set(name, key);
    }
  }
  return result;
}

export function applyFormat(
  pokemon: string, league: string, rank: number, dist: number,
  fmt: FeedFormat, prefix?: string,
): string {
  const pfx = prefix ?? pokemon.substring(0, 4).toLowerCase();
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = rank === 0 ? 'NR' : String(rank);
  const distStr = dist === 0 ? 'U' : dist + 'k';
  switch (fmt) {
    case 'short': return `${pfx} ${lg}`;
    case 'rank':  return `${pfx} ${lg} ${rankStr}`;
    case 'km':    return `${pfx} ${lg} ${distStr}`;
    default:      return `${pfx} ${lg} ${rankStr} - ${distStr}`;
  }
}

export function applyFormatGrouped(
  count: number, league: string, topRank: number, dist: number,
  fmt: FeedFormat,
): string {
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = topRank === 0 ? 'NR' : String(topRank);
  const distStr = dist === 0 ? 'U' : dist + 'k';
  switch (fmt) {
    case 'short': return `x${count} ${lg}`;
    case 'rank':  return `x${count} ${lg} ${rankStr}`;
    case 'km':    return `x${count} ${lg} ${distStr}`;
    default:      return `x${count} ${lg} ${rankStr} - ${distStr}`;
  }
}

export interface FeedSource {
  pokemonName: string;
  league: string;
  rank: number;
  pokemons: (string | number)[];
  minAtk: number;
  minDef: number;
  minSta: number;
  lvmax: number;
  notif?: boolean;
}

export interface FeedRowResolved {
  label: string;
  pokemons: number[];
  level: number;
  lvmax: number;
  distance: number;
  league: string;
  pokemonName: string;
  nivel: NivelMode;
  ivKey: string;
  minatk: number; maxatk: number;
  mindef: number; maxdef: number;
  minsta: number; maxsta: number;
  notif: boolean;
  isGroup: boolean;
  groupCount?: number;
}

export function buildFeedRows(
  feeds: FeedSource[],
  niveles: NivelMode[],
  distances: number[],
  groupByIvs: boolean,
  format: FeedFormat = 'full',
  startId: number = 1,
): FeedRowResolved[] {
  type Entry = { feed: FeedSource; nivel: NivelMode; level: number; lvmax: number; distance: number; key: string };

  const prefixMap = discriminantPrefixes(feeds.map(f => f.pokemonName));

  const entries: Entry[] = [];
  for (const feed of feeds) {
    const lv = feed.lvmax;
    for (const nivel of niveles) {
      let level: number, lvmax: number;
      if (nivel === 'mid') { level = Math.ceil(lv / 2); lvmax = lv; }
      else if (nivel === 'max') { level = Math.min(lv, 35); lvmax = level; }
      else { level = 1; lvmax = lv; }
      for (const distance of distances) {
        entries.push({
          feed, nivel, level, lvmax, distance,
          key: `${feed.league}|${distance}|${nivel}|${feed.minAtk}|${feed.minDef}|${feed.minSta}`,
        });
      }
    }
  }

  const groups: Entry[][] = groupByIvs
    ? (() => {
        const map = new Map<string, Entry[]>();
        for (const e of entries) {
          const g = map.get(e.key) ?? [];
          g.push(e);
          map.set(e.key, g);
        }
        return Array.from(map.values());
      })()
    : entries.map(e => [e]);

  return groups.map((group, idx) => {
    const rep = group[0];
    const isGroup = group.length > 1;
    const topRank = isGroup ? Math.min(...group.map(e => e.feed.rank)) : rep.feed.rank;
    const distStr = rep.distance === 0 ? 'U' : rep.distance + 'k';
    const nivelStr = NIVEL_SUFFIX[rep.nivel];
    const suffix = format === 'full'
      ? ` - ${distStr}/${nivelStr}`
      : format === 'rank' ? ` - ${nivelStr}`
      : format === 'km'   ? ` - ${distStr}/${nivelStr}`
      : ` - ${nivelStr}`;
    const id = feedId(startId + idx);
    const baseName = isGroup
      ? applyFormatGrouped(group.length, rep.feed.league, topRank, rep.distance, format)
      : applyFormat(rep.feed.pokemonName, rep.feed.league, rep.feed.rank, rep.distance, format, prefixMap.get(rep.feed.pokemonName));
    const label = baseName + suffix + ` #${id}`;
    const pokemons = [...new Set(group.flatMap(e => e.feed.pokemons as number[]))];
    return {
      label,
      pokemons,
      level: rep.level,
      lvmax: rep.lvmax,
      distance: rep.distance,
      league: rep.feed.league,
      pokemonName: rep.feed.pokemonName,
      nivel: rep.nivel,
      ivKey: `${rep.feed.minAtk}|${rep.feed.minDef}|${rep.feed.minSta}`,
      minatk: groupByIvs ? 0 : rep.feed.minAtk, maxatk: groupByIvs ? 15 : rep.feed.minAtk,
      mindef: groupByIvs ? 0 : rep.feed.minDef, maxdef: groupByIvs ? 15 : rep.feed.minDef,
      minsta: groupByIvs ? 0 : rep.feed.minSta, maxsta: groupByIvs ? 15 : rep.feed.minSta,
      notif: rep.feed.notif ?? true,
      isGroup,
      groupCount: isGroup ? group.length : undefined,
    };
  });
}

// Formato: [4letras] [2letras liga] [3digitos rank] - [5chars dist]
// Ejemplo: "Tort ML  21 -  10km"
export function formatFeedName(pokemon: string, league: string, rank: number, dist: number): string {
  const pkmn = pokemon.substring(0, 4).padStart(4, ' ');
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = rank === 0 ? ' NR' : String(rank).padStart(3, ' ');
  const distStr = dist === 0 ? 'UNLIM' : (dist + 'km').padStart(5, ' ');
  return `${pkmn} ${lg} ${rankStr} - ${distStr}`;
}

// Formato agrupado: x# como primer bloque de 4 chars
// Ejemplo: "x3   ML   1 - UNLIM"
export function formatFeedNameGrouped(count: number, league: string, topRank: number, dist: number): string {
  const pkmn = ('x' + count).padEnd(4, ' ');
  const lg = league.substring(0, 2).toUpperCase();
  const rankStr = topRank === 0 ? ' NR' : String(topRank).padStart(3, ' ');
  const distStr = dist === 0 ? 'UNLIM' : (dist + 'km').padStart(5, ' ');
  return `${pkmn} ${lg} ${rankStr} - ${distStr}`;
}

@Injectable({ providedIn: 'root' })
export class PvpExporterService {
  generateFeedsJson(rankings: PvpRanking[], league: string, selectedIds?: Set<string>): FeedData[] {
    const abbr = LEAGUE_ABBR[league] ?? league.toUpperCase();
    return rankings
      .filter(r => {
        if (!selectedIds) return true;
        const id = r.id || `${league}-${r.speciesId}`;
        return selectedIds.has(id);
      })
      .map(r => ({
        name: formatFeedName(r.pokemon, abbr, r.rank, 0),
        pokemons: r.evolutionChainDexes?.length ? r.evolutionChainDexes : (r.dex ? [r.dex] : [r.speciesId]),
        minAtk: r.atkIV ?? 0,
        maxAtk: r.atkIV ?? 15,
        minDef: r.defIV ?? 0,
        maxDef: r.defIV ?? 15,
        minSta: r.hpIV ?? 0,
        maxSta: r.hpIV ?? 15,
        level: 1,
        lvmax: Math.floor(r.level),
        notif: true,
        pokemonName: r.pokemon,
        league: abbr,
        rank: r.rank,
      }));
  }

  generateMultiLeagueFeedsJson(
    rankingsByLeague: Map<string, PvpRanking[]>,
    selectedIds?: Set<string>
  ): FeedData[] {
    const allFeeds: FeedData[] = [];

    rankingsByLeague.forEach((rankings, league) => {
      const feeds = this.generateFeedsJson(rankings, league, selectedIds);
      allFeeds.push(...feeds);
    });

    return allFeeds;
  }
}

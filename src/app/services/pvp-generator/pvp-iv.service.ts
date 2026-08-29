import { Injectable } from '@angular/core';

export interface IVResult {
  atkIV: number;
  defIV: number;
  hpIV: number;
  level: number;
  cp: number;
  statProduct: number;
}

// CPM array oficial extraido del APK de Pokemon GO
// indice 0 = nivel 1.0, indice 1 = nivel 1.5, ..., cada indice sube 0.5 niveles
// Fuente: github.com/DeathbyToast/PvP_IVs (pvpivs.com)
// IMPORTANTE: el array incluye niveles XL hasta 55, pero el juego limita a nivel 51 (indice 100)
export const CP_MULTIPLIERS: number[] = [
  0.0939999967813491, 0.135137430784308, 0.166397869586944, 0.192650914456886,
  0.215732470154762,  0.236572655026622, 0.255720049142837, 0.273530381100769,
  0.29024988412857,   0.306057381335773, 0.321087598800659, 0.335445032295077,
  0.349212676286697,  0.36245774877879,  0.375235587358474, 0.387592411085168,
  0.399567276239395,  0.41119354951725,  0.422500014305114, 0.432926413410414,
  0.443107545375824,  0.453059953871985, 0.46279838681221,  0.472336077786704,
  0.481684952974319,  0.490855810259008, 0.499858438968658, 0.508701756943992,
  0.517393946647644,  0.525942508771329, 0.534354329109191, 0.542635762230353,
  0.550792694091796,  0.558830599438087, 0.566754519939422, 0.574569148039264,
  0.582278907299041,  0.589887911977272, 0.59740000963211,  0.604823657502073,
  0.61215728521347,   0.61940411056605,  0.626567125320434, 0.633649181622743,
  0.640652954578399,  0.647580963301656, 0.654435634613037, 0.661219263506722,
  0.667934000492096,  0.674581899290818, 0.681164920330047, 0.687684905887771,
  0.694143652915954,  0.700542893277978, 0.706884205341339, 0.713169102333341,
  0.719399094581604,  0.725575616972598, 0.731700003147125, 0.734741011137376,
  0.737769484519958,  0.740785574597326, 0.743789434432983, 0.746781208702482,
  0.749761044979095,  0.752729105305821, 0.75568550825119,  0.758630366519684,
  0.761563837528228,  0.764486065255226, 0.767397165298461, 0.77029727397159,
  0.77318650484085,   0.776064945942412, 0.778932750225067, 0.781790064808426,
  0.784636974334716,  0.787473583646825, 0.790300011634826, 0.792803950958807,
  0.795300006866455,  0.79780392148697,  0.800300002098083, 0.802803892322847,
  0.805299997329711,  0.807803863460723, 0.81029999256134,  0.812803834895026,
  0.815299987792968,  0.817803806620319, 0.820299983024597, 0.822803778631297,
  0.825299978256225,  0.827803750922782, 0.830299973487854, 0.832803753381377,
  0.835300028324127,  0.837803755931569, 0.840300023555755, 0.842803729034748,
  0.845300018787384,  0.847803702398935, 0.850300014019012, 0.852803676019539,
  0.85530000925064,   0.857803649892077, 0.860300004482269, 0.862803624012168,
  0.865299999713897,
];

@Injectable({ providedIn: 'root' })
export class PvpIvService {

  /**
   * Calcula el IV set rank 1 (maximo stat product) para un pokemon en una liga.
   * Algoritmo: backwards solving desde pvpivs.com (DeathbyToast/PvP_IVs).
   *
   * Para Master League (sin limite CP): siempre 15/15/15 al nivel maximo del array.
   *
   * @param baseAtk  - Stat base de ataque (campo "atk" en gamemaster/pokemon.json)
   * @param baseDef  - Stat base de defensa (campo "def")
   * @param baseHp   - Stat base de HP/stamina (campo "hp")
   * @param cpLimit  - Limite de CP de la liga (1500, 2500, o Infinity para Master)
   */
  // Nivel maximo permitido en el juego (51 = indice 100 del array CPM)
  private readonly MAX_LEVEL_IDX = 100;

  getRank1IVs(
    baseAtk: number,
    baseDef: number,
    baseHp: number,
    cpLimit: number
  ): IVResult {
    if (!isFinite(cpLimit)) {
      return this.masterLeagueResult(baseAtk, baseDef, baseHp);
    }

    let best: IVResult | null = null;

    for (let atkIV = 0; atkIV <= 15; atkIV++) {
      for (let defIV = 0; defIV <= 15; defIV++) {
        for (let hpIV = 0; hpIV <= 15; hpIV++) {
          const result = this.calcBestLevel(
            baseAtk + atkIV,
            baseDef + defIV,
            baseHp + hpIV,
            cpLimit,
            atkIV,
            defIV,
            hpIV
          );

          if (result && (!best || result.statProduct > best.statProduct ||
            (result.statProduct === best.statProduct && result.cp > best.cp))) {
            best = result;
          }
        }
      }
    }

    return best ?? { atkIV: 0, defIV: 15, hpIV: 15, level: 1, cp: 10, statProduct: 0 };
  }

  /**
   * Backwards solving: resuelve el CPM necesario para llegar exactamente al limite de CP,
   * luego busca el indice del CPM real inmediatamente inferior.
   * Esto es O(1) por combinacion en lugar de iterar todos los niveles.
   */
  private calcBestLevel(
    totalAtk: number,
    totalDef: number,
    totalHp: number,
    cpLimit: number,
    atkIV: number,
    defIV: number,
    hpIV: number
  ): IVResult | null {
    // CPM que haria CP = cpLimit exactamente (despejando cpm de la formula)
    const solvedCpm = Math.sqrt(
      (10 * cpLimit) / (totalAtk * Math.sqrt(totalDef) * Math.sqrt(totalHp))
    );

    // Backwards solving: CPM que produciria exactamente cpLimit (sin floor)
    let lvlIdx = CP_MULTIPLIERS.findIndex(cpm => cpm > solvedCpm);
    if (lvlIdx === -1) {
      lvlIdx = this.MAX_LEVEL_IDX;
    } else {
      lvlIdx = lvlIdx - 1;
    }

    // Capear en nivel 51 (indice 100) — el juego no permite niveles mayores
    lvlIdx = Math.min(lvlIdx, this.MAX_LEVEL_IDX);

    if (lvlIdx < 0) return null;

    // El floor en la formula CP puede permitir que el siguiente nivel
    // todavia este dentro del limite — avanzar mientras sea valido
    while (
      lvlIdx + 1 <= this.MAX_LEVEL_IDX &&
      this.calcCP(totalAtk, totalDef, totalHp, CP_MULTIPLIERS[lvlIdx + 1]) <= cpLimit
    ) {
      lvlIdx++;
    }

    const cpm = CP_MULTIPLIERS[lvlIdx];
    const level = 1 + lvlIdx * 0.5;
    const cp = this.calcCP(totalAtk, totalDef, totalHp, cpm);
    const statProduct = this.calcStatProduct(totalAtk, totalDef, totalHp, cpm);

    return { atkIV, defIV, hpIV, level, cp, statProduct };
  }

  private masterLeagueResult(baseAtk: number, baseDef: number, baseHp: number): IVResult {
    // Master: 15/15/15 al nivel maximo del juego (indice 100 = nivel 51)
    const lvlIdx = this.MAX_LEVEL_IDX;
    const cpm = CP_MULTIPLIERS[lvlIdx];
    const level = 1 + lvlIdx * 0.5;
    const totalAtk = baseAtk + 15;
    const totalDef = baseDef + 15;
    const totalHp  = baseHp  + 15;
    return {
      atkIV: 15, defIV: 15, hpIV: 15, level,
      cp: this.calcCP(totalAtk, totalDef, totalHp, cpm),
      statProduct: this.calcStatProduct(totalAtk, totalDef, totalHp, cpm),
    };
  }

  // Formula oficial de CP de Pokemon GO
  private calcCP(totalAtk: number, totalDef: number, totalHp: number, cpm: number): number {
    return Math.max(10, Math.floor(
      (totalAtk * Math.sqrt(totalDef) * Math.sqrt(totalHp) * cpm * cpm) / 10
    ));
  }

  // Stat product: HP aplica floor antes de multiplicar (igual que pvpivs.com)
  private calcStatProduct(totalAtk: number, totalDef: number, totalHp: number, cpm: number): number {
    const aSt = totalAtk * cpm;
    const dSt = totalDef * cpm;
    const sSt = Math.floor(totalHp * cpm);
    return Math.round(aSt * dSt * sSt);
  }
}

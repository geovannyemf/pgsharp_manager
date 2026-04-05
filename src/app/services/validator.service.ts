import { Injectable } from '@angular/core';

export interface ValidationResult {
  isValid: boolean;
  sections: {
    raids: { found: boolean; count: number; status: 'ok' | 'missing' | 'error' };
    favs: { found: boolean; count: number; status: 'ok' | 'missing' | 'error' };
    quests: { found: boolean; count: number; status: 'ok' | 'missing' | 'error' };
    feeds: { found: boolean; count: number; status: 'ok' | 'missing' | 'error' };
  };
  expectedCounts: { raids: number; favs: number; quests: number; feeds: number };
  errors: string[];
  warnings: string[];
}

@Injectable({ providedIn: 'root' })
export class ValidatorService {
  private expectedCounts = {
    raids: 3,
    favs: 14,
    quests: 10,
    feeds: 8,
  };

  /**
   * Validar un archivo .dat contra valores esperados
   * Retorna un reporte de validación
   */
  validateDat(data: Uint8Array): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      sections: {
        raids: { found: false, count: 0, status: 'missing' },
        favs: { found: false, count: 0, status: 'missing' },
        quests: { found: false, count: 0, status: 'missing' },
        feeds: { found: false, count: 0, status: 'missing' },
      },
      expectedCounts: this.expectedCounts,
      errors: [],
      warnings: [],
    };

    // Decodificar a string
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data);

    // Secciones a buscar en orden largo → corto
    const sections = [
      { key: 'hlfeedsquest', field: 'quests' as const },
      { key: 'hlfeedsraid', field: 'raids' as const },
      { key: 'hlfavor', field: 'favs' as const },
      { key: 'hlfeeds', field: 'feeds' as const },
    ];

    const foundRanges: [number, number][] = [];

    for (const { key, field } of sections) {
      const idx = this.findKeyIndex(text, key, foundRanges);

      if (idx === -1) {
        result.sections[field].status = 'missing';
        result.sections[field].found = false;
        result.errors.push(`Sección '${field}' (${key}) no encontrada`);
        result.isValid = false;
        continue;
      }

      result.sections[field].found = true;

      // Extraer JSON
      const after = text.slice(idx + key.length);
      const jsonStart = this.findJsonStart(after);

      if (jsonStart === -1) {
        result.sections[field].status = 'error';
        result.errors.push(`No se puede extraer JSON de '${field}'`);
        result.isValid = false;
        continue;
      }

      const js = after.slice(jsonStart);
      const end = this.findJsonEnd(js, js[0]);

      if (end === -1) {
        result.sections[field].status = 'error';
        result.errors.push(`JSON malformado en '${field}'`);
        result.isValid = false;
        continue;
      }

      try {
        const parsed = JSON.parse(js.slice(0, end + 1));
        result.sections[field].count = Array.isArray(parsed) ? parsed.length : 1;

        // Registrar rango para siguiente búsqueda
        foundRanges.push([idx, idx + key.length + jsonStart + end + 1]);

        // Validar conteo
        const expected = this.expectedCounts[field];
        if (result.sections[field].count !== expected) {
          result.sections[field].status = 'error';
          result.errors.push(
            `${field}: se esperaban ${expected} elementos, se encontraron ${result.sections[field].count}`
          );
          result.isValid = false;
        } else {
          result.sections[field].status = 'ok';
        }
      } catch (e) {
        result.sections[field].status = 'error';
        result.errors.push(`Error al parsear JSON de '${field}': ${e}`);
        result.isValid = false;
      }
    }

    // Validación final
    const allFound = Object.values(result.sections).every((s) => s.found);
    if (!allFound && result.isValid) {
      result.warnings.push('Algunas secciones no se encontraron');
    }

    return result;
  }

  /**
   * Comparar dos archivos .dat
   */
  compareDat(original: Uint8Array, exported: Uint8Array): {
    sizeMatch: boolean;
    bytesMatch: boolean;
    firstDiffByte?: number;
    sizeDiff: number;
  } {
    return {
      sizeMatch: original.length === exported.length,
      bytesMatch: this.bytesEqual(original, exported),
      firstDiffByte: this.findFirstDifference(original, exported),
      sizeDiff: exported.length - original.length,
    };
  }

  private findKeyIndex(text: string, key: string, occupiedRanges: [number, number][]): number {
    let start = 0;
    while (true) {
      const idx = text.indexOf(key, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied) {
        // Word-boundary check
        const nextChar = text[idx + key.length];
        const isWordContinuation = nextChar !== undefined && /[a-zA-Z_]/.test(nextChar);
        if (!isWordContinuation) return idx;
      }
      start = idx + 1;
    }
  }

  private findJsonStart(after: string): number {
    const window = after.slice(0, 50);
    const s1 = window.indexOf('['),
      s2 = window.indexOf('{');
    if (s1 === -1 && s2 === -1) return -1;
    return s1 !== -1 && (s2 === -1 || s1 < s2) ? s1 : s2;
  }

  private findJsonEnd(str: string, open: string): number {
    const close = open === '[' ? ']' : '}';
    let d = 0,
      inStr = false,
      escaped = false;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (c === '\\' && inStr) {
        escaped = true;
        continue;
      }
      if (c === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (c === open) d++;
      else if (c === close) {
        d--;
        if (d === 0) return i;
      }
    }
    return -1;
  }

  private bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  private findFirstDifference(a: Uint8Array, b: Uint8Array): number | undefined {
    const minLen = Math.min(a.length, b.length);
    for (let i = 0; i < minLen; i++) {
      if (a[i] !== b[i]) return i;
    }
    return a.length !== b.length ? minLen : undefined;
  }
}

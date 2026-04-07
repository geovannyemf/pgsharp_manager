#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

/**
 * Parser/Exporter Test: Simula el ciclo completo de edición, export e import
 *
 * 1. Carga el .dat original
 * 2. Parsea para obtener estado inicial
 * 3. Modifica un feed
 * 4. Exporta
 * 5. Reparcsea el exportado
 * 6. Verifica que el cambio persiste
 */

class StateServiceSimulator {
  constructor() {
    this.state = {
      favs: [],
      feeds: [],
      raids: [],
      quests: [],
      rawDat: null,
    };
  }

  parseDat(data) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data);
    // Sort longest-first so 'hlfeedsraid' is found before 'hlfeeds'
    const sections = [
      { key: 'hlfeedsquest', field: 'quests' },
      { key: 'hlfeedsraid', field: 'raids' },
      { key: 'hlfavor', field: 'favs' },
      { key: 'hlfeeds', field: 'feeds' },
    ];
    const updates = {};
    const foundRanges = [];

    for (const { key, field } of sections) {
      const idx = this.findKeyIndex(text, key, foundRanges);
      if (idx === -1) continue;
      const after = text.slice(idx + key.length);
      const jsonStart = this.findJsonStart(after);
      if (jsonStart === -1) continue;
      const js = after.slice(jsonStart);
      try {
        const end = this.findJsonEnd(js, js[0]);
        if (end !== -1) {
          updates[field] = JSON.parse(js.slice(0, end + 1));
          foundRanges.push([idx, idx + key.length + jsonStart + end + 1]);
        }
      } catch (e) {
        console.error(`Failed to parse ${field}:`, e.message);
      }
    }
    this.state = { ...this.state, rawDat: data, ...updates };
  }

  exportDat() {
    const rawDat = this.state.rawDat;
    if (!rawDat) return null;

    const enc = new TextEncoder();
    const s = this.state;

    // Longest first to avoid prefix collision on re-decode
    const sections = [
      { key: 'hlfeedsquest', data: s.quests },
      { key: 'hlfeedsraid', data: s.raids },
      { key: 'hlfavor', data: s.favs },
      { key: 'hlfeeds', data: s.feeds },
    ];

    // PASO 1: Encontrar TODAS las secciones en el buffer ORIGINAL
    const replacements = [];
    const foundRanges = [];

    for (const { key, data } of sections) {
      const keyBytes = enc.encode(key);
      const idx = this.findKeyIndexInBytesWithExclusion(rawDat, keyBytes, foundRanges);

      if (idx === -1) continue;

      // Encontrar el inicio del JSON
      const after = rawDat.slice(idx + keyBytes.length);
      let jsonStartOffset = -1;

      for (let i = 0; i < Math.min(50, after.length); i++) {
        if (after[i] === 91 || after[i] === 123) { // '[' = 91, '{' = 123
          jsonStartOffset = i;
          break;
        }
      }

      if (jsonStartOffset === -1) continue;

      const jsonByteStart = idx + keyBytes.length + jsonStartOffset;

      // Encontrar el final del JSON
      const jsonBytes = rawDat.slice(jsonByteStart);
      const openChar = jsonBytes[0];
      const closeChar = openChar === 91 ? 93 : 125; // ']' = 93, '}' = 125

      let depth = 0, inStr = false, escaped = false;
      let jsonEnd = -1;

      for (let i = 0; i < jsonBytes.length; i++) {
        const b = jsonBytes[i];

        if (escaped) { escaped = false; continue; }
        if (b === 92 && inStr) { escaped = true; continue; } // '\' = 92
        if (b === 34) { inStr = !inStr; continue; } // '"' = 34
        if (inStr) continue;

        if (b === openChar) depth++;
        else if (b === closeChar) {
          depth--;
          if (depth === 0) {
            jsonEnd = i;
            break;
          }
        }
      }

      if (jsonEnd === -1) continue;

      const newJsonBytes = enc.encode(JSON.stringify(data));
      const oldEnd = jsonByteStart + jsonEnd + 1;
      replacements.push({
        idx: jsonByteStart,
        oldStart: jsonByteStart,
        oldEnd,
        newJsonBytes
      });
      // Track this range to avoid overlapping findings
      foundRanges.push([idx, oldEnd]);
    }

    // PASO 2: Aplicar reemplazos de atrás hacia adelante
    // Ordenar por índice descendente
    replacements.sort((a, b) => b.oldStart - a.oldStart);

    let buf = new Uint8Array(rawDat);
    for (const { oldStart, oldEnd, newJsonBytes } of replacements) {
      const before = buf.slice(0, oldStart);
      const after = buf.slice(oldEnd);

      const newBuf = new Uint8Array(before.length + newJsonBytes.length + after.length);
      newBuf.set(before, 0);
      newBuf.set(newJsonBytes, before.length);
      newBuf.set(after, before.length + newJsonBytes.length);

      buf = newBuf;
    }

    return buf;
  }

  findKeyIndex(text, key, occupiedRanges) {
    let start = 0;
    while (true) {
      const idx = text.indexOf(key, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied) return idx;
      start = idx + 1;
    }
  }

  findKeyIndexInBytes(buf, keyBytes) {
    if (keyBytes.length === 0) return -1;

    outer: for (let i = 0; i <= buf.length - keyBytes.length; i++) {
      // Verificar si todos los bytes de la key coinciden
      for (let j = 0; j < keyBytes.length; j++) {
        if (buf[i + j] !== keyBytes[j]) continue outer;
      }

      // Encontrada la key en bytes exacta
      return i;
    }

    return -1;
  }

  findKeyIndexInBytesWithExclusion(buf, keyBytes, occupiedRanges) {
    if (keyBytes.length === 0) return -1;

    let start = 0;
    while (true) {
      const idx = this.findKeyIndexInBytesFrom(buf, keyBytes, start);
      if (idx === -1) return -1;
      const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
      if (!occupied) return idx;
      start = idx + 1;
    }
  }

  findKeyIndexInBytesFrom(buf, keyBytes, start) {
    if (keyBytes.length === 0) return -1;

    outer: for (let i = start; i <= buf.length - keyBytes.length; i++) {
      for (let j = 0; j < keyBytes.length; j++) {
        if (buf[i + j] !== keyBytes[j]) continue outer;
      }
      return i;
    }

    return -1;
  }

  findJsonStart(after) {
    const window = after.slice(0, 50);
    const s1 = window.indexOf('['), s2 = window.indexOf('{');
    if (s1 === -1 && s2 === -1) return -1;
    return s1 !== -1 && (s2 === -1 || s1 < s2) ? s1 : s2;
  }

  findJsonEnd(str, open) {
    const close = open === '[' ? ']' : '}';
    let d = 0, inStr = false, escaped = false;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (escaped) { escaped = false; continue; }
      if (c === '\\' && inStr) { escaped = true; continue; }
      if (c === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (c === open) d++;
      else if (c === close) { d--; if (d === 0) return i; }
    }
    return -1;
  }
}

// TEST MAIN
async function runTest() {
  console.log('=== EXPORT/REIMPORT TEST ===\n');

  // 1. Load original .dat
  console.log('1. Loading original .dat file...');
  const originalDat = fs.readFileSync(path.join(__dirname, 'public/last_export.dat'));
  console.log(`   ✓ Loaded ${originalDat.length} bytes\n`);

  // 2. Parse to get initial state
  console.log('2. Parsing original .dat...');
  const parser1 = new StateServiceSimulator();
  parser1.parseDat(originalDat);
  console.log(`   ✓ Feeds: ${parser1.state.feeds.length}`);
  console.log(`   ✓ Raids: ${parser1.state.raids.length}`);
  console.log(`   ✓ Quests: ${parser1.state.quests.length}\n`);

  // Find "Gimnasios 100 IV 35 LV" feed
  const gymFeedIdx = parser1.state.feeds.findIndex(f => f.name === 'Gimnasios 100 IV 35 LV');
  if (gymFeedIdx === -1) {
    console.error('ERROR: Could not find "Gimnasios 100 IV 35 LV" feed');
    console.error('Available feeds:', parser1.state.feeds.map(f => f.name).slice(0, 5));
    return false;
  }

  const originalName = parser1.state.feeds[gymFeedIdx].name;
  console.log(`3. Found target feed at index ${gymFeedIdx}: "${originalName}"`);

  // 3. Modify the feed
  console.log('4. Modifying feed...');
  parser1.state.feeds[gymFeedIdx].name = 'Gimnasios CAMBIADOS';
  const modifiedName = parser1.state.feeds[gymFeedIdx].name;
  console.log(`   ✓ Changed to: "${modifiedName}"\n`);

  // 4. Export
  console.log('5. Exporting modified state...');
  const exported = parser1.exportDat();
  console.log(`   ✓ Original size: ${originalDat.length} bytes`);
  console.log(`   ✓ Exported size: ${exported.length} bytes`);
  console.log(`   ✓ Diff: ${exported.length - originalDat.length} bytes\n`);

  // Verify the change is in the exported file
  const exportedText = new TextDecoder('utf-8', { fatal: false }).decode(exported);
  const hasChange = exportedText.includes('Gimnasios CAMBIADOS');
  const hasOld = exportedText.includes('Gimnasios 100 IV 35 LV');

  console.log('6. Verifying exported content:');
  console.log(`   ${hasChange ? '✓' : '✗'} Contains "Gimnasios CAMBIADOS": ${hasChange}`);
  console.log(`   ${!hasOld ? '✓' : '✗'} Does NOT contain old name: ${!hasOld}\n`);

  if (!hasChange) {
    console.error('ERROR: Export does not contain the modified name!');
    return false;
  }

  // 5. Re-parse the exported file
  console.log('7. Re-parsing exported .dat...');
  const parser2 = new StateServiceSimulator();
  parser2.parseDat(exported);
  console.log(`   ✓ Feeds: ${parser2.state.feeds.length}`);
  console.log(`   ✓ Raids: ${parser2.state.raids.length}`);
  console.log(`   ✓ Quests: ${parser2.state.quests.length}\n`);

  // 6. Verify the change persists
  console.log('8. Verifying reimported data:');
  const reimportedFeed = parser2.state.feeds[gymFeedIdx];

  if (!reimportedFeed) {
    console.error(`ERROR: Feed at index ${gymFeedIdx} not found after reimport`);
    return false;
  }

  console.log(`   Feed name: "${reimportedFeed.name}"`);
  const changesPersist = reimportedFeed.name === 'Gimnasios CAMBIADOS';
  console.log(`   ${changesPersist ? '✓' : '✗'} Change persists: ${changesPersist}\n`);

  // Summary
  console.log('=== SUMMARY ===');
  if (changesPersist) {
    console.log('✓ PASS: Export/Reimport cycle works correctly');
    console.log('  - Feed was modified');
    console.log('  - Export contains the change');
    console.log('  - Reimport shows the updated name');
    return true;
  } else {
    console.error('✗ FAIL: Changes do not persist after reimport');
    console.error(`  - Expected: "Gimnasios CAMBIADOS"`);
    console.error(`  - Got: "${reimportedFeed.name}"`);
    return false;
  }
}

runTest().then(success => {
  process.exit(success ? 0 : 1);
}).catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});

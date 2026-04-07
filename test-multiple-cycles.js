#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

/**
 * Multiple cycles test: Verifica que el ciclo export/reimport
 * funcione múltiples veces sin corrupción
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

    const sections = [
      { key: 'hlfeedsquest', data: s.quests },
      { key: 'hlfeedsraid', data: s.raids },
      { key: 'hlfavor', data: s.favs },
      { key: 'hlfeeds', data: s.feeds },
    ];

    const replacements = [];
    const foundRanges = [];

    for (const { key, data } of sections) {
      const keyBytes = enc.encode(key);
      const idx = this.findKeyIndexInBytesWithExclusion(rawDat, keyBytes, foundRanges);

      if (idx === -1) continue;

      const after = rawDat.slice(idx + keyBytes.length);
      let jsonStartOffset = -1;

      for (let i = 0; i < Math.min(50, after.length); i++) {
        if (after[i] === 91 || after[i] === 123) {
          jsonStartOffset = i;
          break;
        }
      }

      if (jsonStartOffset === -1) continue;

      const jsonByteStart = idx + keyBytes.length + jsonStartOffset;
      const jsonBytes = rawDat.slice(jsonByteStart);
      const openChar = jsonBytes[0];
      const closeChar = openChar === 91 ? 93 : 125;

      let depth = 0, inStr = false, escaped = false;
      let jsonEnd = -1;

      for (let i = 0; i < jsonBytes.length; i++) {
        const b = jsonBytes[i];
        if (escaped) { escaped = false; continue; }
        if (b === 92 && inStr) { escaped = true; continue; }
        if (b === 34) { inStr = !inStr; continue; }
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
      foundRanges.push([idx, oldEnd]);
    }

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

async function runTest() {
  console.log('=== MULTIPLE CYCLES TEST ===\n');

  // Load original
  console.log('Loading original .dat...');
  const originalDat = fs.readFileSync(path.join(__dirname, 'public/last_export.dat'));
  console.log(`✓ Loaded ${originalDat.length} bytes\n`);

  // Cycle 1: Edit feeds
  console.log('CYCLE 1: Edit first feed');
  const parser1 = new StateServiceSimulator();
  parser1.parseDat(originalDat);

  const gymIdx = parser1.state.feeds.findIndex(f => f.name === 'Gimnasios 100 IV 35 LV');
  const originalName = parser1.state.feeds[gymIdx].name;
  parser1.state.feeds[gymIdx].name = 'Ciclo 1 Modificado';

  const exported1 = parser1.exportDat();
  console.log(`✓ Exported ${exported1.length} bytes (delta: ${exported1.length - originalDat.length})`);

  // Verify cycle 1
  const parser1_reimport = new StateServiceSimulator();
  parser1_reimport.parseDat(exported1);
  const pass1 = parser1_reimport.state.feeds[gymIdx].name === 'Ciclo 1 Modificado';
  console.log(`${pass1 ? '✓' : '✗'} Change persists after reimport: ${pass1}\n`);

  if (!pass1) {
    console.error('FAIL at cycle 1');
    return false;
  }

  // Cycle 2: Edit raids
  console.log('CYCLE 2: Edit first raid (using cycle 1 export)');
  const parser2 = new StateServiceSimulator();
  parser2.parseDat(exported1);

  const raidIdx = 0;
  const originalRaidName = parser2.state.raids[raidIdx].name;
  parser2.state.raids[raidIdx].name = 'Ciclo 2 Raid Modificado';

  const exported2 = parser2.exportDat();
  console.log(`✓ Exported ${exported2.length} bytes (delta: ${exported2.length - exported1.length})`);

  // Verify cycle 2
  const parser2_reimport = new StateServiceSimulator();
  parser2_reimport.parseDat(exported2);
  const pass2_feed = parser2_reimport.state.feeds[gymIdx].name === 'Ciclo 1 Modificado'; // Keeps cycle 1 change
  const pass2_raid = parser2_reimport.state.raids[raidIdx].name === 'Ciclo 2 Raid Modificado';
  console.log(`${pass2_feed ? '✓' : '✗'} Keeps feed change from cycle 1: ${pass2_feed}`);
  console.log(`${pass2_raid ? '✓' : '✗'} Raid change persists: ${pass2_raid}\n`);

  if (!pass2_feed || !pass2_raid) {
    console.error('FAIL at cycle 2');
    return false;
  }

  // Cycle 3: Edit quests
  console.log('CYCLE 3: Edit first quest (using cycle 2 export)');
  const parser3 = new StateServiceSimulator();
  parser3.parseDat(exported2);

  const questIdx = 0;
  parser3.state.quests[questIdx].name = 'Ciclo 3 Quest Modificada';

  const exported3 = parser3.exportDat();
  console.log(`✓ Exported ${exported3.length} bytes (delta: ${exported3.length - exported2.length})`);

  // Verify cycle 3
  const parser3_reimport = new StateServiceSimulator();
  parser3_reimport.parseDat(exported3);
  const pass3_feed = parser3_reimport.state.feeds[gymIdx].name === 'Ciclo 1 Modificado';
  const pass3_raid = parser3_reimport.state.raids[raidIdx].name === 'Ciclo 2 Raid Modificado';
  const pass3_quest = parser3_reimport.state.quests[questIdx].name === 'Ciclo 3 Quest Modificada';
  console.log(`${pass3_feed ? '✓' : '✗'} Keeps feed change from cycle 1: ${pass3_feed}`);
  console.log(`${pass3_raid ? '✓' : '✗'} Keeps raid change from cycle 2: ${pass3_raid}`);
  console.log(`${pass3_quest ? '✓' : '✗'} Quest change persists: ${pass3_quest}\n`);

  if (!pass3_feed || !pass3_raid || !pass3_quest) {
    console.error('FAIL at cycle 3');
    return false;
  }

  console.log('=== SUMMARY ===');
  console.log('✓ PASS: Multiple cycles work correctly');
  console.log('  - Cycle 1: Feed modification persists');
  console.log('  - Cycle 2: Raid modification persists, feed change is retained');
  console.log('  - Cycle 3: Quest modification persists, previous changes are retained');
  return true;
}

runTest().then(success => {
  process.exit(success ? 0 : 1);
}).catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});

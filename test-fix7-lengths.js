const fs = require('fs');

console.log('=== TEST FIX-7: Validar bytes de longitud ===\n');

const original = fs.readFileSync('public/PVP311004.dat');
console.log('Original:', original.length, 'bytes\n');

// Decodificar para análisis
const text = new TextDecoder('utf-8', { fatal: false }).decode(original);

// Parser funciones
function findKeyIndex(text, key, occupiedRanges = []) {
  let start = 0;
  while (true) {
    const idx = text.indexOf(key, start);
    if (idx === -1) return -1;
    const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
    if (!occupied) return idx;
    start = idx + 1;
  }
}

function findJsonStart(after) {
  const s1 = after.indexOf('['), s2 = after.indexOf('{');
  if (s1 === -1 && s2 === -1) return -1;
  return s1 !== -1 && (s2 === -1 || s1 < s2) ? s1 : s2;
}

function findJsonEnd(str, open) {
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

// Parsear original
const sections = [
  { key: 'hlfeedsquest', field: 'quests' },
  { key: 'hlfeedsraid', field: 'raids' },
  { key: 'hlfavor', field: 'favs' },
  { key: 'hlfeeds', field: 'feeds' }
];

const data = {};
const foundRanges = [];

sections.forEach(({ key, field }) => {
  const idx = findKeyIndex(text, key, foundRanges);
  if (idx === -1) return;

  const after = text.slice(idx + key.length);
  const jsonStart = findJsonStart(after);
  if (jsonStart === -1) return;

  const js = after.slice(jsonStart);
  const end = findJsonEnd(js, js[0]);
  if (end === -1) return;

  try {
    data[field] = JSON.parse(js.slice(0, end + 1));
    foundRanges.push([idx, idx + key.length + jsonStart + end + 1]);
  } catch {}
});

console.log('Datos originales:');
console.log('  feeds:', data.feeds.length);
console.log('  raids:', data.raids.length);
console.log('  favs:', data.favs.length);
console.log('  quests:', data.quests.length);

// Modificar: cambiar nombre de feed a uno MÁS LARGO
data.feeds[0].name = 'ESTE ES UN NOMBRE MUCHO MAS LARGO PARA PROBAR LONGITUD';

console.log('\nDatos modificados:');
console.log('  feeds[0].name:', data.feeds[0].name);

// Función para encontrar key en bytes
function findKeyIndexInBytes(buf, keyBytes, occupiedRanges = []) {
  if (keyBytes.length === 0) return -1;
  let start = 0;
  while (true) {
    let idx = -1;
    outer: for (let i = start; i <= buf.length - keyBytes.length; i++) {
      for (let j = 0; j < keyBytes.length; j++) {
        if (buf[i + j] !== keyBytes[j]) continue outer;
      }
      idx = i;
      break;
    }
    if (idx === -1) return -1;

    const occupied = occupiedRanges.some(([s, e]) => idx >= s && idx < e);
    if (!occupied) return idx;
    start = idx + 1;
  }
}

function findJsonEnd(bytes, startIdx) {
  const openChar = bytes[startIdx];
  const closeChar = openChar === 91 ? 93 : 125;
  let depth = 0, inStr = false, escaped = false;

  for (let i = startIdx; i < bytes.length; i++) {
    const b = bytes[i];
    if (escaped) { escaped = false; continue; }
    if (b === 92 && inStr) { escaped = true; continue; }
    if (b === 34) { inStr = !inStr; continue; }
    if (inStr) continue;
    if (b === openChar) depth++;
    else if (b === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

// Simular FIX-7: Actualizar longitudes
console.log('\n=== SIMULACIÓN FIX-7 ===\n');

const enc = new TextEncoder();
const replacements = [];
const occupiedRanges = [];

sections.forEach(({ key, field }) => {
  const keyBytes = enc.encode(key);
  const idx = findKeyIndexInBytes(original, keyBytes, occupiedRanges);
  if (idx === -1) return;

  const after = original.slice(idx + keyBytes.length);
  let jsonStartOffset = -1;
  for (let i = 0; i < Math.min(50, after.length); i++) {
    if (after[i] === 91 || after[i] === 123) {
      jsonStartOffset = i;
      break;
    }
  }
  if (jsonStartOffset === -1) return;

  const jsonByteStart = idx + keyBytes.length + jsonStartOffset;
  const jsonEnd = findJsonEnd(original, jsonByteStart);
  if (jsonEnd === -1) return;

  const newJsonBytes = enc.encode(JSON.stringify(data[field]));
  const oldEnd = jsonByteStart + jsonEnd + 1;
  const lengthBytePos = idx + keyBytes.length + 1;

  console.log(`${field}:`);
  console.log(`  key position: ${idx}`);
  console.log(`  length byte position: ${lengthBytePos}`);
  console.log(`  original length: ${oldEnd - jsonByteStart}`);
  console.log(`  new length: ${newJsonBytes.length}`);
  console.log(`  delta: ${newJsonBytes.length - (oldEnd - jsonByteStart)}`);

  replacements.push({
    field,
    lengthBytePos,
    oldStart: jsonByteStart,
    oldEnd,
    newJsonBytes
  });
  occupiedRanges.push([idx, oldEnd]);
});

// Aplicar reemplazos
replacements.sort((a, b) => b.oldStart - a.oldStart);

let buf = new Uint8Array(original);
let lengthOffsetAdjustment = 0;

for (const rep of replacements) {
  const oldSize = rep.oldEnd - rep.oldStart;
  const newSize = rep.newJsonBytes.length;
  const sizeDelta = newSize - oldSize;

  // Actualizar longitud
  const lengthPos = rep.lengthBytePos + lengthOffsetAdjustment;
  const lengthHigh = (newSize >> 8) & 0xFF;
  const lengthLow = newSize & 0xFF;

  console.log(`\nAplicando ${rep.field}:`);
  console.log(`  old length bytes: [${buf[lengthPos].toString(16).padStart(2, '0')}, ${buf[lengthPos + 1].toString(16).padStart(2, '0')}]`);
  console.log(`  new length bytes: [${lengthHigh.toString(16).padStart(2, '0')}, ${lengthLow.toString(16).padStart(2, '0')}]`);

  buf[lengthPos] = lengthHigh;
  buf[lengthPos + 1] = lengthLow;

  // Reemplazar JSON
  const oldStart = rep.oldStart + lengthOffsetAdjustment;
  const oldEnd = rep.oldEnd + lengthOffsetAdjustment;

  const before = buf.slice(0, oldStart);
  const after = buf.slice(oldEnd);

  const newBuf = new Uint8Array(before.length + newSize + after.length);
  newBuf.set(before, 0);
  newBuf.set(rep.newJsonBytes, before.length);
  newBuf.set(after, before.length + newSize);

  buf = newBuf;
  lengthOffsetAdjustment += sizeDelta;
}

console.log('\n=== RESULTADO ===');
console.log(`Original: ${original.length} bytes`);
console.log(`Resultado: ${buf.length} bytes`);
console.log(`Delta: ${buf.length - original.length} bytes`);

// Guardar para inspeccionar
fs.writeFileSync('test-fix7-result.dat', buf);
console.log('\n✓ Archivo guardado como test-fix7-result.dat');

// Verificar que se puede reparcsear
const resultText = new TextDecoder('utf-8', { fatal: false }).decode(buf);
const result = {};
const resultRanges = [];

sections.forEach(({ key, field }) => {
  const idx = findKeyIndex(resultText, key, resultRanges);
  if (idx === -1) {
    console.log(`${field}: ❌ NOT FOUND`);
    return;
  }

  const after = resultText.slice(idx + key.length);
  const jsonStart = findJsonStart(after);
  if (jsonStart === -1) return;

  const js = after.slice(jsonStart);
  const end = findJsonEnd(js, js[0]);
  if (end === -1) return;

  try {
    result[field] = JSON.parse(js.slice(0, end + 1));
    console.log(`${field}: ✓ ${result[field].length} items`);

    if (field === 'feeds' && result[field][0]) {
      console.log(`  feeds[0].name: "${result[field][0].name}"`);
    }

    resultRanges.push([idx, idx + key.length + jsonStart + end + 1]);
  } catch (e) {
    console.log(`${field}: ❌ ${e.message}`);
  }
});

console.log('\n=== VALIDACIÓN ===');
if (result.feeds && result.feeds[0] && result.feeds[0].name === data.feeds[0].name) {
  console.log('✅ FIX-7 FUNCIONA: El cambio persiste y longitud está correcta');
} else {
  console.log('❌ FIX-7 FALLA: El cambio no persiste o longitud es incorrecta');
  if (result.feeds && result.feeds[0]) {
    console.log(`  Esperado: "${data.feeds[0].name}"`);
    console.log(`  Obtenido: "${result.feeds[0].name}"`);
  }
}

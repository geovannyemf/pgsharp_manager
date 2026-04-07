const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const origPath = path.join(__dirname, 'public/PVP311004.dat');
const expPath = path.join(__dirname, 'public/last_export.dat');

const original = fs.readFileSync(origPath);
const exported = fs.readFileSync(expPath);

console.log('=== FILE SIZES ===');
console.log(`Original: ${original.length} bytes (0x${original.length.toString(16)})`);
console.log(`Exported: ${exported.length} bytes (0x${exported.length.toString(16)})`);
console.log(`Difference: ${exported.length - original.length} bytes`);

console.log('\n=== CHECKSUMS ===');
console.log(`Original MD5: ${crypto.createHash('md5').update(original).digest('hex')}`);
console.log(`Exported MD5: ${crypto.createHash('md5').update(exported).digest('hex')}`);
console.log(`Original SHA1: ${crypto.createHash('sha1').update(original).digest('hex')}`);
console.log(`Exported SHA1: ${crypto.createHash('sha1').update(exported).digest('hex')}`);

console.log('\n=== BYTE-BY-BYTE COMPARISON ===');
let firstDiff = -1;
let diffCount = 0;

for (let i = 0; i < Math.min(original.length, exported.length); i++) {
  if (original[i] !== exported[i]) {
    if (firstDiff === -1) firstDiff = i;
    diffCount++;
  }
}

console.log(`Total different bytes: ${diffCount}`);
if (firstDiff !== -1) {
  console.log(`First difference at byte offset: ${firstDiff} (0x${firstDiff.toString(16)})`);
}

console.log('\n=== HEX DUMP: FIRST 500 BYTES ===');
console.log('Offset  | Original                         | Exported');
console.log('--------|----------------------------------|---------------------------------');
for (let i = 0; i < 500; i += 16) {
  const origHex = original.slice(i, i + 16).toString('hex').padEnd(32, ' ');
  const expHex = exported.slice(i, i + 16).toString('hex').padEnd(32, ' ');
  const match = origHex === expHex ? '✓' : '✗';
  console.log(`0x${i.toString(16).padStart(6, '0')} | ${origHex} | ${expHex} ${match}`);
}

if (firstDiff !== -1) {
  console.log('\n=== HEX DUMP: AREA AROUND FIRST DIFFERENCE ===');
  const start = Math.max(0, firstDiff - 50);
  const end = Math.min(Math.max(original.length, exported.length), firstDiff + 100);
  
  console.log(`Range: 0x${start.toString(16)} - 0x${end.toString(16)}`);
  console.log('Offset  | Original                         | Exported');
  console.log('--------|----------------------------------|---------------------------------');
  
  for (let i = start; i < end; i += 16) {
    const origSlice = original.slice(i, i + 16);
    const expSlice = exported.slice(i, i + 16);
    const origHex = origSlice.toString('hex').padEnd(32, ' ');
    const expHex = expSlice.toString('hex').padEnd(32, ' ');
    const match = origHex === expHex ? '✓' : '✗';
    console.log(`0x${i.toString(16).padStart(6, '0')} | ${origHex} | ${expHex} ${match}`);
    
    if (i === firstDiff - (firstDiff % 16)) {
      console.log(`              ^ First diff at byte offset ${firstDiff}`);
    }
  }
}

console.log('\n=== JSON SECTION DETECTION ===');
// Try to find JSON-like content (looking for { and })
const origJsonStart = original.indexOf(0x7b); // {
const origJsonEnd = original.lastIndexOf(0x7d); // }
const expJsonStart = exported.indexOf(0x7b);
const expJsonEnd = exported.lastIndexOf(0x7d);

console.log(`Original JSON bounds: 0x${origJsonStart.toString(16)} - 0x${origJsonEnd.toString(16)}`);
console.log(`Exported JSON bounds: 0x${expJsonStart.toString(16)} - 0x${expJsonEnd.toString(16)}`);

// Extract JSON sections to text
try {
  const origJsonText = original.slice(origJsonStart, origJsonEnd + 1).toString('utf-8');
  const expJsonText = exported.slice(expJsonStart, expJsonEnd + 1).toString('utf-8');
  
  console.log(`Original JSON length: ${origJsonText.length}`);
  console.log(`Exported JSON length: ${expJsonText.length}`);
  
  if (origJsonText !== expJsonText) {
    console.log('\n✗ JSON sections differ');
  } else {
    console.log('\n✓ JSON sections are identical');
  }
} catch (e) {
  console.log(`\nCouldn't parse JSON: ${e.message}`);
}

console.log('\n=== TAIL ANALYSIS ===');
const tailSize = 100;
console.log(`Last ${tailSize} bytes of Original:`);
console.log(original.slice(-tailSize).toString('hex'));
console.log(`\nLast ${tailSize} bytes of Exported:`);
console.log(exported.slice(-tailSize).toString('hex'));


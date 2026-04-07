const fs = require('fs');
const path = require('path');

const expPath = path.join(__dirname, 'public/last_export.dat');
const buffer = fs.readFileSync(expPath);

console.log('=== DETAILED STRUCTURE AROUND hlfeeds ===\n');

const hlfeedsIdx = buffer.indexOf('hlfeeds');
console.log(`Found "hlfeeds" at offset: 0x${hlfeedsIdx.toString(16)} (${hlfeedsIdx})\n`);

// Show 30 bytes before and 100 after
const start = hlfeedsIdx - 30;
const window = buffer.slice(start, hlfeedsIdx + 150);

console.log('Hex dump (byte-by-byte):');
for (let i = 0; i < window.length; i++) {
  const b = window[i];
  const offset = start + i;
  const isPrintable = b >= 32 && b <= 126;
  const char = isPrintable ? String.fromCharCode(b) : '.';
  const hex = b.toString(16).padStart(2, '0');
  
  if (i % 16 === 0) process.stdout.write(`\n0x${offset.toString(16).padStart(6, '0')}: `);
  process.stdout.write(`${hex} `);
  
  if (i % 16 === 15) console.log(`  |${[...window.slice(i - 15, i + 1)].map(b => (b >= 32 && b <= 126) ? String.fromCharCode(b) : '.').join('')}|`);
}

console.log('\n\nASCII interpretation of interesting bytes:');
console.log('Byte 0x74 = "t" (string type in Java serialization)');
console.log('Byte 0x5b = "[" (array start)');
console.log('Byte 0x7b = "{" (object start)');

// Focus on what's between the key and the JSON
const afterKey = buffer.slice(hlfeedsIdx + 7); // "hlfeeds" = 7 bytes
console.log('\n=== BYTES IMMEDIATELY AFTER "hlfeeds" ===');
for (let i = 0; i < 20; i++) {
  const b = afterKey[i];
  const isPrint = b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
  console.log(`[${i}] 0x${b.toString(16).padStart(2, '0')} = ${isPrint} (${b})`);
}


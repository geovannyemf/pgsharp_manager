const fs = require('fs');
const path = require('path');

const expPath = path.join(__dirname, 'public/last_export.dat');
const buffer = fs.readFileSync(expPath);

console.log('=== JAVA STRING FORMAT ANALYSIS ===\n');

const keys = [
  { name: 'hlfeeds', offset: 0x2648 },
  { name: 'hlfeedsraid', offset: 0x2648 },
  { name: 'hlfavor', offset: 0x3cc6 },
  { name: 'hlfeedsquest', offset: 0x4175 },
];

for (const key of keys) {
  console.log(`\n--- ${key.name} ---`);
  
  const idx = buffer.indexOf(key.name);
  if (idx === -1) {
    console.log('NOT FOUND');
    continue;
  }
  
  // After the key string, there should be a TC_STRING (0x74) with length
  const keyEnd = idx + key.name.length;
  const after = buffer.slice(keyEnd, keyEnd + 50);
  
  // TC_STRING format in Java serialization:
  // 0x74 followed by 2-byte length (big-endian)
  
  // But looking at the structure, it seems the key is followed by:
  // 0x74 (TC_STRING?) + 2 bytes of length + JSON data
  
  // Let's look for the first '[' or '{' after the key
  let jsonStart = -1;
  for (let i = 0; i < 20; i++) {
    if (after[i] === 0x5b || after[i] === 0x7b) { // [ or {
      jsonStart = i;
      break;
    }
  }
  
  if (jsonStart !== -1) {
    // Get bytes right before JSON start
    const beforeJson = after.slice(Math.max(0, jsonStart - 5), jsonStart);
    
    // The last two bytes before JSON should be length
    const len1 = beforeJson[beforeJson.length - 2];
    const len2 = beforeJson[beforeJson.length - 1];
    const computedLen = (len1 << 8) | len2;
    
    console.log(`  Position in buffer: 0x${idx.toString(16)}`);
    console.log(`  JSON starts at: +${jsonStart} bytes after key`);
    console.log(`  Bytes before JSON: ${beforeJson.toString('hex')}`);
    console.log(`  Length bytes: 0x${len1.toString(16)} 0x${len2.toString(16)} = ${computedLen} (big-endian)`);
    
    // Extract the JSON and measure its actual length
    const jsonStartIdx = keyEnd + jsonStart;
    let depth = 0;
    let jsonEnd = -1;
    const openChar = buffer[jsonStartIdx];
    const closeChar = openChar === 0x5b ? 0x5d : 0x7d;
    
    for (let i = jsonStartIdx; i < buffer.length; i++) {
      const b = buffer[i];
      if (b === openChar) depth++;
      if (b === closeChar) {
        depth--;
        if (depth === 0) {
          jsonEnd = i;
          break;
        }
      }
    }
    
    if (jsonEnd !== -1) {
      const actualLen = jsonEnd - jsonStartIdx + 1;
      console.log(`  Actual JSON length: ${actualLen}`);
      console.log(`  Match: ${computedLen === actualLen ? 'YES ✓' : `NO ✗ (expected ${computedLen}, got ${actualLen})`}`);
    }
  } else {
    console.log(`  Could not find JSON start`);
  }
}

console.log('\n\n=== HYPOTHESIS: Java Serialization Format ===');
console.log(`Each field value is stored as Java String:
  1. TC_STRING marker (0x74)
  2. Length as big-endian short (2 bytes)
  3. String data (UTF-8 encoded JSON)

If this is incorrect, PGSharp might be reading the length fields wrong.`);


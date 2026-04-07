const fs = require('fs');
const path = require('path');

const expPath = path.join(__dirname, 'public/last_export.dat');
const buffer = fs.readFileSync(expPath);

console.log('=== JAVA SERIALIZATION STRUCTURE ===\n');

// Java serialization format:
// magic: 0xaced
// version: 0x0005
// Then TC_OBJECT or other type codes

console.log('First bytes (magic + version):');
console.log(`  Byte 0-1: 0x${buffer.slice(0, 2).toString('hex')} (should be 'aced' for Java serialization)`);
console.log(`  Byte 2-3: 0x${buffer.slice(2, 4).toString('hex')} (version, should be '0005')`);

// Parse the serialization stream
let offset = 4;
console.log(`\nStarting parsing from offset 0x${offset.toString(16)}...\n`);

// tc_object = 0x72
// tc_class = 0x76
// tc_string = 0x74
// tc_array = 0x75

function getTypeName(byte) {
  const types = {
    0x72: 'TC_OBJECT',
    0x76: 'TC_CLASS',
    0x74: 'TC_STRING',
    0x75: 'TC_ARRAY',
    0x77: 'TC_BLOCKDATA',
    0x78: 'TC_ENDBLOCKDATA',
    0x7a: 'TC_RESET',
    0x7b: 'TC_EXCEPTION',
    0x7c: 'TC_PROXYCLASSDESC',
    0x7d: 'TC_REFERENCE',
    0x7e: 'TC_PROXYCLASSDESC_CONTINUED',
    0x7f: 'TC_NULL',
  };
  return types[byte] || `UNKNOWN(0x${byte.toString(16)})`;
}

// Find the first JSON-like content
const jsonStart = buffer.indexOf(0x7b); // {
console.log(`JSON content starts at offset: 0x${jsonStart.toString(16)} (${jsonStart})`);
console.log(`Context before JSON:`);
console.log(`  0x${(jsonStart - 20).toString(16)}: ${buffer.slice(jsonStart - 20, jsonStart).toString('hex')}`);

// Decode the type code before JSON
const typeBeforeJson = buffer[jsonStart - 21];
console.log(`\nByte before JSON (0x${(jsonStart - 21).toString(16)}): 0x${typeBeforeJson.toString(16)} = ${getTypeName(typeBeforeJson)}`);

// The structure: usually tc_string before JSON
// TC_STRING format:
// - tc_string (0x74)
// - length (2 bytes, big-endian)
// - string data

console.log('\n=== LOOKING FOR TC_STRING BEFORE JSON ===');
// Go backwards from JSON to find string length
let scanPos = jsonStart - 1;
while (scanPos > 0) {
  if (buffer[scanPos] === 0x74) { // TC_STRING
    const lenBytes = buffer.slice(scanPos + 1, scanPos + 3);
    const len = (lenBytes[0] << 8) | lenBytes[1];
    const stringData = buffer.slice(scanPos + 3, scanPos + 3 + len);
    
    // Check if this looks right (should lead to our JSON start)
    if (scanPos + 3 + len === jsonStart) {
      console.log(`Found TC_STRING at 0x${scanPos.toString(16)}`);
      console.log(`  Length: ${len} (0x${len.toString(16)})`);
      console.log(`  String content starts: ${stringData.slice(0, 50).toString()}`);
      console.log(`  Ends exactly at JSON start: YES ✓`);
      break;
    }
  }
  scanPos--;
  if (scanPos < jsonStart - 100) break; // Don't search too far
}

console.log('\n=== LOOKING AT FILE END ===');
const fileEnd = buffer.slice(-100);
console.log(`Last 100 bytes (hex):`);
console.log(fileEnd.toString('hex'));
console.log(`\nLast 10 bytes interpretation:`);
const last10 = buffer.slice(-10);
for (let i = 0; i < 10; i++) {
  const byte = last10[i];
  console.log(`  [-${10-i}] 0x${byte.toString(16).padStart(2, '0')} = ${getTypeName(byte)} or ${String.fromCharCode(byte)}`);
}

// Try to understand the structure using known keys
console.log('\n=== KEY POSITIONS IN FILE ===');
const keys = ['hlfeeds', 'hlfeedsraid', 'hlfeedsquest', 'hlfavor'];
for (const key of keys) {
  const idx = buffer.indexOf(key);
  if (idx !== -1) {
    console.log(`  "${key}" at 0x${idx.toString(16)} (${idx})`);
  }
}


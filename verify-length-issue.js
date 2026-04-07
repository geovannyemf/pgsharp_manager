const fs = require('fs');
const path = require('path');

// Simular lo que hace exportDat
const buffer = fs.readFileSync(path.join(__dirname, 'public/PVP311004.dat'));

// Buscar "hlfeeds" (que sería seguido de "raid", luego TC_STRING (0x74), 2 bytes de length, JSON)
const hlfeedsIdx = buffer.indexOf('hlfeeds');
console.log('=== CHECKING EXPORT LOGIC ===\n');
console.log(`"hlfeeds" found at: 0x${hlfeedsIdx.toString(16)}`);

// El código actual busca el inicio del JSON dentro de 50 bytes
const after = buffer.slice(hlfeedsIdx + 'hlfeeds'.length);

console.log('\nSearching for [ or { within first 50 bytes after "hlfeeds":');
for (let i = 0; i < Math.min(50, after.length); i++) {
  if (after[i] === 0x5b || after[i] === 0x7b) {
    console.log(`  Found at position +${i}: byte 0x${after[i].toString(16)} = '${String.fromCharCode(after[i])}'`);
    
    // This is where exportDat thinks the JSON starts
    const jsonStartInBuffer = hlfeedsIdx + 'hlfeeds'.length + i;
    console.log(`  jsonByteStart would be: 0x${jsonStartInBuffer.toString(16)}`);
    
    // But the actual structure includes:
    // [after "hlfeeds"]: "raid" (4 bytes), 0x74 (1 byte), length (2 bytes), then JSON
    // So the JSON really starts here, BUT the length bytes come BEFORE it
    
    // The length bytes are at: jsonStartInBuffer - 2
    const lengthBytes = buffer.slice(jsonStartInBuffer - 2, jsonStartInBuffer);
    const length = (lengthBytes[0] << 8) | lengthBytes[1];
    
    console.log(`  Length bytes at 0x${(jsonStartInBuffer - 2).toString(16)}: 0x${lengthBytes.toString('hex')} = ${length}`);
    console.log(`\n  ⚠️  PROBLEM: When we replace the JSON, we're NOT updating these length bytes!`);
    console.log(`      If the new JSON is a different length, the file becomes invalid.`);
    
    break;
  }
}

console.log('\n=== WHAT exportDat DOES ===');
console.log(`1. Find "hlfeeds" at 0x${hlfeedsIdx.toString(16)}`);
console.log(`2. Search forward for [ or {`);
console.log(`3. Replace from that [ or { to the closing ] or }`);
console.log(`4. ⚠️  But it ignores the 2-byte length field BEFORE the JSON!`);

console.log('\n=== CORRECT APPROACH ===');
console.log(`1. Find "hlfeeds" or other key`);
console.log(`2. Skip to TC_STRING (0x74)`);
console.log(`3. Read 2-byte length`);
console.log(`4. Read JSON from next 2 bytes`);
console.log(`5. When replacing:`);
console.log(`   a. Calculate new JSON length`);
console.log(`   b. Update the 2 length bytes`);
console.log(`   c. Replace the JSON`);


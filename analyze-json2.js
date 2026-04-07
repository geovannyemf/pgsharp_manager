const fs = require('fs');
const path = require('path');

const expPath = path.join(__dirname, 'public/last_export.dat');
const buffer = fs.readFileSync(expPath);

// Find all keys
const keys = ['hlfavor', 'hlfeeds', 'hlfeedsraid', 'hlfeedsquest'];

console.log('=== LOOKING FOR KEYS AND THEIR JSON ===\n');

for (const keyName of keys) {
  const keyIdx = buffer.indexOf(keyName);
  if (keyIdx === -1) {
    console.log(`"${keyName}": NOT FOUND`);
    continue;
  }
  
  console.log(`"${keyName}" at offset 0x${keyIdx.toString(16)} (${keyIdx}):`);
  
  // Show 200 bytes after the key name
  const after = buffer.slice(keyIdx, keyIdx + 200);
  const afterText = after.toString('utf-8', 0, 50);
  
  console.log(`  Context: ${afterText.replace(/\n/g, '\n')}`);
  
  // Try to find the JSON within next 100 bytes
  let foundJson = false;
  for (let i = 0; i < Math.min(100, after.length); i++) {
    if (after[i] === 0x7b || after[i] === 0x5b) { // { or [
      const jsonStart = i;
      // Now find the end
      let depth = 0;
      let end = -1;
      const openChar = after[jsonStart];
      const closeChar = openChar === 0x7b ? 0x7d : 0x5d;
      
      for (let j = jsonStart; j < Math.min(jsonStart + 500, after.length); j++) {
        const b = after[j];
        if (b === openChar) depth++;
        if (b === closeChar) {
          depth--;
          if (depth === 0) {
            end = j;
            break;
          }
        }
      }
      
      if (end !== -1) {
        const jsonBytes = after.slice(jsonStart, end + 1);
        const jsonStr = jsonBytes.toString('utf-8');
        
        // Try to parse
        try {
          const parsed = JSON.parse(jsonStr);
          console.log(`  JSON found: type=${Array.isArray(parsed) ? 'array' : 'object'}, length=${JSON.stringify(parsed).length} bytes`);
          console.log(`  Sample: ${JSON.stringify(parsed).slice(0, 100)}...`);
          foundJson = true;
        } catch (e) {
          console.log(`  JSON found but invalid: ${e.message}`);
        }
      }
      break;
    }
  }
  
  if (!foundJson) {
    console.log(`  ⚠️ No valid JSON found after key`);
  }
  console.log();
}


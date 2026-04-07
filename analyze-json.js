const fs = require('fs');
const path = require('path');

const expPath = path.join(__dirname, 'public/last_export.dat');
const buffer = fs.readFileSync(expPath);

// Find JSON boundaries
const jsonStart = buffer.indexOf(0x7b); // {
const jsonEnd = buffer.lastIndexOf(0x7d); // }

const jsonBytes = buffer.slice(jsonStart, jsonEnd + 1);
const jsonText = jsonBytes.toString('utf-8');

console.log('=== JSON CONTENT ANALYSIS ===\n');

try {
  const data = JSON.parse(jsonText);
  
  console.log('Keys found in JSON:');
  Object.keys(data).forEach(key => {
    const arr = Array.isArray(data[key]) ? data[key] : [];
    console.log(`  "${key}": ${arr.length} items`);
  });
  
  console.log('\n=== SAMPLE DATA ===');
  
  if (data.hlfavor && data.hlfavor.length > 0) {
    console.log('\nFirst favorite:');
    console.log(JSON.stringify(data.hlfavor[0], null, 2).slice(0, 300));
  }
  
  if (data.hlfeeds && data.hlfeeds.length > 0) {
    console.log('\nFirst feed:');
    console.log(JSON.stringify(data.hlfeeds[0], null, 2).slice(0, 300));
  }
  
  if (data.hlfeedsraid && data.hlfeedsraid.length > 0) {
    console.log('\nFirst raid:');
    console.log(JSON.stringify(data.hlfeedsraid[0], null, 2).slice(0, 300));
  }
  
  if (data.hlfeedsquest && data.hlfeedsquest.length > 0) {
    console.log('\nFirst quest:');
    console.log(JSON.stringify(data.hlfeedsquest[0], null, 2).slice(0, 300));
  }
} catch (e) {
  console.log('ERROR parsing JSON:', e.message);
  console.log('\nFirst 500 chars of JSON:');
  console.log(jsonText.slice(0, 500));
}


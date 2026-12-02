const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Standalone CommonJS seed script for `npm run seed`
const DATA_DIR = path.resolve(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Dynamically run via Next/ESM or clear existing JSON files so app auto-seeds cleanly
const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
for (const file of files) {
  fs.unlinkSync(path.join(DATA_DIR, file));
}

console.log('Cleared existing JSON data directory:', DATA_DIR);
console.log('Start the application (`npm run dev`) or call ensureDatabaseSeeded() to initialize fresh demonstration records.');
console.log('Bcrypt sanity check:', bcrypt.hashSync('CraftSureCheck', 4).slice(0, 14) + '...');

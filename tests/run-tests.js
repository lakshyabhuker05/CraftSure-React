const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const bcrypt = require('bcryptjs');

async function runTests() {
  console.log('Running CraftSure AI verification tests...');

  // 1. Verify all 10 reference craft images exist and are readable by sharp
  const craftDir = path.resolve(__dirname, '../public/images/crafts');
  const expectedImages = [
    'banarasi-saree.jpg',
    'channapatna-toys.jpg',
    'madhubani-painting.jpg',
    'blue-pottery.jpg',
    'pashmina-craft.jpg',
    'kanchipuram-silk.jpg',
    'saharanpur-wood.jpg',
    'dhokra-metal.jpg',
    'pochampally-ikat.jpg',
    'kolhapuri-chappal.jpg',
  ];

  for (const img of expectedImages) {
    const p = path.join(craftDir, img);
    assert(fs.existsSync(p), `Missing craft image: ${img}`);
    const meta = await sharp(p).metadata();
    assert(meta.width > 100 && meta.height > 100, `Invalid image dimensions: ${img}`);
  }
  console.log('✓ All 10 craft reference images validated via sharp');

  // 2. Verify zero TypeScript files exist (JavaScript-only requirement)
  const rootDir = path.resolve(__dirname, '..');
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.next', '.git'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        assert(
          !entry.name.endsWith('.ts') && !entry.name.endsWith('.tsx'),
          `Found disallowed TypeScript file: ${full}`
        );
      }
    }
  }
  walk(rootDir);
  console.log('✓ Confirmed pure JavaScript codebase (no .ts/.tsx files)');

  // 3. Verify password hashing works
  const hash = bcrypt.hashSync('Buyer@2026', 6);
  assert(bcrypt.compareSync('Buyer@2026', hash), 'Password hash verification failed');
  assert(!bcrypt.compareSync('WrongPass', hash), 'Password hash accepted wrong password');
  console.log('✓ Bcrypt password hashing verified');

  // 4. Verify vision engine & seed dataset via ESM dynamic import
  const { buildSeedDataset } = await import('../lib/data/seedData.js');
  const { analyzeHandicraftImage } = await import('../lib/ai/visionEngine.js');

  const seed = buildSeedDataset();
  assert(seed.products.length >= 10, 'Seed must contain at least 10 products');
  assert(seed.giRecords.length >= 10, 'Seed must contain GI reference records');

  // Test matching Banarasi Saree photo against reference dataset
  const banarasiBuf = fs.readFileSync(path.join(craftDir, 'banarasi-saree.jpg'));
  const result = await analyzeHandicraftImage(banarasiBuf, {
    products: seed.products,
    giRecords: seed.giRecords,
    odopRecords: seed.odopRecords,
  });

  assert.strictEqual(result.possibleCraftName, 'Banarasi Saree');
  assert(result.visualSimilarityScore >= 76, 'Expected strong similarity for Banarasi Saree');
  assert.strictEqual(result.resultStatus, 'Strong visual match');
  console.log(
    `✓ AI Visual Engine matched Banarasi Saree (${result.visualSimilarityScore}%, ${result.resultStatus})`
  );

  // Test blank low-information image triggers Insufficient evidence
  const blankBuf = await sharp({
    create: { width: 120, height: 120, channels: 3, background: { r: 240, g: 240, b: 240 } },
  })
    .png()
    .toBuffer();

  const blankResult = await analyzeHandicraftImage(blankBuf, {
    products: seed.products,
    giRecords: seed.giRecords,
    odopRecords: seed.odopRecords,
  });
  assert.strictEqual(blankResult.resultStatus, 'Insufficient evidence');
  console.log('✓ AI Visual Engine properly rejected blank image as Insufficient evidence');

  console.log('All verification tests passed!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

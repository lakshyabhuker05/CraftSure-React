const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BRAIN_DIR = 'C:\\Users\\Lakshya\\.gemini\\antigravity\\brain\\89fbdcc4-c26c-4b7d-bd10-a263412255b3';
const OUT_DIR = path.resolve(__dirname, '../public/images/crafts');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const GENERATED_MAP = [
  { prefix: 'banarasi_saree_', target: 'banarasi-saree.jpg' },
  { prefix: 'channapatna_toys_', target: 'channapatna-toys.jpg' },
  { prefix: 'madhubani_painting_', target: 'madhubani-painting.jpg' },
  { prefix: 'blue_pottery_', target: 'blue-pottery.jpg' },
  { prefix: 'pashmina_craft_', target: 'pashmina-craft.jpg' },
  { prefix: 'kanchipuram_silk_', target: 'kanchipuram-silk.jpg' },
  { prefix: 'saharanpur_wood_', target: 'saharanpur-wood.jpg' },
  { prefix: 'dhokra_metal_', target: 'dhokra-metal.jpg' },
  { prefix: 'pochampally_ikat_', target: 'pochampally-ikat.jpg' },
  { prefix: 'kolhapuri_chappal_', target: 'kolhapuri-chappal.jpg' },
];

function buildSaharanpurWoodSvg() {
  let lattice = '';
  for (let x = 250; x <= 710; x += 46) {
    for (let y = 180; y <= 470; y += 46) {
      lattice += `
        <circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#3b1f0e" stroke-width="3.5"/>
        <path d="M${x-14},${y} Q${x},${y-18} ${x+14},${y} Q${x},${y+18} ${x-14},${y}" fill="#241106" opacity="0.72"/>
        <circle cx="${x}" cy="${y}" r="4.5" fill="#9b6639"/>
      `;
    }
  }
  return `<svg width="960" height="720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#f4ead8"/>
        <stop offset="65%" stop-color="#dfcdb2"/>
        <stop offset="100%" stop-color="#b89f7d"/>
      </radialGradient>
      <linearGradient id="rosewood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6e3a1d"/>
        <stop offset="50%" stop-color="#4e2610"/>
        <stop offset="100%" stop-color="#2d1307"/>
      </linearGradient>
      <linearGradient id="brassInlay" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f1d37a"/>
        <stop offset="50%" stop-color="#c99b35"/>
        <stop offset="100%" stop-color="#8a6418"/>
      </linearGradient>
      <filter id="shadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="22" stdDeviation="18" flood-color="#1e120a" flood-opacity="0.38"/>
      </filter>
    </defs>
    <rect width="960" height="720" fill="url(#bg)"/>
    <ellipse cx="480" cy="595" rx="330" ry="38" fill="#422a16" opacity="0.22"/>
    <g filter="url(#shadow)">
      <!-- Carved Rosewood Box Base -->
      <rect x="175" y="135" width="610" height="430" rx="18" fill="url(#rosewood)" stroke="#241005" stroke-width="5"/>
      <rect x="198" y="158" width="564" height="384" rx="10" fill="#5b2e15" stroke="url(#brassInlay)" stroke-width="3"/>
      <!-- Jaali Carved Screen Center -->
      <rect x="225" y="170" width="510" height="325" rx="8" fill="#3a1c0c" stroke="#8b552b" stroke-width="3"/>
      ${lattice}
      <!-- Carved Floral Vine Corner Medallions -->
      <g fill="url(#brassInlay)">
        <circle cx="215" cy="175" r="9"/><circle cx="745" cy="175" r="9"/>
        <circle cx="215" cy="525" r="9"/><circle cx="745" cy="525" r="9"/>
      </g>
      <!-- Brass Clasp -->
      <rect x="446" y="512" width="68" height="36" rx="6" fill="url(#brassInlay)" stroke="#4f360a" stroke-width="2"/>
      <circle cx="480" cy="530" r="6" fill="#2c1607"/>
    </g>
  </svg>`;
}

function buildDhokraMetalSvg() {
  let coils = '';
  for (let i = 0; i < 14; i++) {
    coils += `<ellipse cx="480" cy="${265 + i * 9}" rx="${44 + Math.sin(i * 0.4) * 8}" ry="5" fill="none" stroke="#d49b3b" stroke-width="2.6"/>`;
  }
  return `<svg width="960" height="720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="slateBg" cx="50%" cy="38%" r="70%">
        <stop offset="0%" stop-color="#2c313b"/>
        <stop offset="65%" stop-color="#171b22"/>
        <stop offset="100%" stop-color="#0b0d12"/>
      </radialGradient>
      <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e8be67"/>
        <stop offset="45%" stop-color="#b47d28"/>
        <stop offset="100%" stop-color="#5a3b10"/>
      </linearGradient>
      <filter id="glowShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="20" stdDeviation="16" flood-color="#000000" flood-opacity="0.65"/>
      </filter>
    </defs>
    <rect width="960" height="720" fill="url(#slateBg)"/>
    <!-- Pedestal -->
    <rect x="290" y="540" width="380" height="75" rx="6" fill="#232730" stroke="#39414f" stroke-width="2"/>
    <ellipse cx="480" cy="540" rx="185" ry="18" fill="#2e3440"/>
    <g filter="url(#glowShadow)">
      <!-- Lost-Wax Tribal Figurine / Ritual Lamp Stand -->
      <ellipse cx="480" cy="525" rx="125" ry="22" fill="url(#brass)"/>
      <path d="M415,520 C425,455 445,420 445,390 L515,390 C515,420 535,455 545,520 Z" fill="url(#brass)"/>
      ${coils}
      <!-- Sculpted Head & Halo Spiral -->
      <circle cx="480" cy="215" r="88" fill="none" stroke="url(#brass)" stroke-width="6" stroke-dasharray="10 6"/>
      <circle cx="480" cy="215" r="68" fill="none" stroke="#c89133" stroke-width="3"/>
      <circle cx="480" cy="222" r="38" fill="url(#brass)"/>
      <!-- Crown & Wire Eyes -->
      <path d="M442,192 L462,155 L480,180 L498,155 L518,192 Z" fill="url(#brass)"/>
      <circle cx="466" cy="218" r="5" fill="#2a1a05"/>
      <circle cx="494" cy="218" r="5" fill="#2a1a05"/>
      <path d="M466,238 Q480,248 494,238" fill="none" stroke="#2a1a05" stroke-width="3" stroke-linecap="round"/>
      <!-- Arms holding tribal horn -->
      <path d="M438,285 Q355,305 340,375 Q370,395 435,345" fill="none" stroke="url(#brass)" stroke-width="14" stroke-linecap="round"/>
      <path d="M522,285 Q605,305 620,375 Q590,395 525,345" fill="none" stroke="url(#brass)" stroke-width="14" stroke-linecap="round"/>
      <!-- Coiled Wire Decorative Bells -->
      <circle cx="340" cy="390" r="14" fill="url(#brass)"/>
      <circle cx="620" cy="390" r="14" fill="url(#brass)"/>
    </g>
  </svg>`;
}

function buildPochampallyIkatSvg() {
  let diamonds = '';
  const colors = ['#1b365d', '#b8432b', '#fdfbf7', '#d4a64a'];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 9; col++) {
      const cx = 140 + col * 85 + (row % 2) * 42;
      const cy = 110 + row * 85;
      const c1 = colors[(row + col) % colors.length];
      const c2 = colors[(row + col + 1) % colors.length];
      diamonds += `
        <polygon points="${cx},${cy-36} ${cx+36},${cy} ${cx},${cy+36} ${cx-36},${cy}" fill="${c1}" opacity="0.92"/>
        <polygon points="${cx},${cy-22} ${cx+22},${cy} ${cx},${cy+22} ${cx-22},${cy}" fill="${c2}"/>
        <polygon points="${cx},${cy-9} ${cx+9},${cy} ${cx},${cy+9} ${cx-9},${cy}" fill="#f8f2e4"/>
      `;
    }
  }
  return `<svg width="960" height="720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="clothBase" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#172b4d"/>
        <stop offset="50%" stop-color="#223a63"/>
        <stop offset="100%" stop-color="#11203a"/>
      </linearGradient>
      <filter id="blurIkat">
        <feGaussianBlur stdDeviation="0.9"/>
      </filter>
    </defs>
    <rect width="960" height="720" fill="#efe6d5"/>
    <!-- Folded Ikat Textile -->
    <rect x="65" y="55" width="830" height="610" rx="16" fill="url(#clothBase)"/>
    <g filter="url(#blurIkat)">
      ${diamonds}
    </g>
    <!-- Terracotta Zari Selvedge Border -->
    <rect x="65" y="55" width="830" height="44" fill="#a83b24"/>
    <rect x="65" y="621" width="830" height="44" fill="#a83b24"/>
    <line x1="65" y1="92" x2="895" y2="92" stroke="#e4c36d" stroke-width="4" stroke-dasharray="12 6"/>
    <line x1="65" y1="628" x2="895" y2="628" stroke="#e4c36d" stroke-width="4" stroke-dasharray="12 6"/>
  </svg>`;
}

function buildKolhapuriChappalSvg() {
  return `<svg width="960" height="720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="stoneBg" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stop-color="#f7efe1"/>
        <stop offset="70%" stop-color="#e3d3b8"/>
        <stop offset="100%" stop-color="#c3ad8b"/>
      </radialGradient>
      <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#b96d38"/>
        <stop offset="50%" stop-color="#914d22"/>
        <stop offset="100%" stop-color="#643112"/>
      </linearGradient>
      <linearGradient id="sole" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c6864a"/>
        <stop offset="100%" stop-color="#7c451e"/>
      </linearGradient>
      <filter id="chappalShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#2b190b" flood-opacity="0.35"/>
      </filter>
    </defs>
    <rect width="960" height="720" fill="url(#stoneBg)"/>
    <g filter="url(#chappalShadow)">
      <!-- Left Chappal -->
      <g transform="translate(220, 125) rotate(-7)">
        <path d="M90,15 C145,10 185,55 190,130 C196,210 175,320 160,395 C148,445 65,455 45,400 C25,335 20,210 30,120 C38,55 55,20 90,15 Z" fill="url(#sole)" stroke="#4c250d" stroke-width="5"/>
        <path d="M92,28 C138,24 172,62 176,132 C182,205 162,310 148,384 C138,430 74,438 56,388 C38,328 34,208 42,124 C49,64 64,32 92,28 Z" fill="none" stroke="#e4be8b" stroke-width="2.5" stroke-dasharray="7 5"/>
        <!-- Hand-Braided Upper Strap -->
        <path d="M26,155 Q110,120 192,165 L186,215 Q110,175 28,208 Z" fill="url(#leather)" stroke="#48210a" stroke-width="3"/>
        <path d="M40,172 Q110,145 180,185" fill="none" stroke="#dca86a" stroke-width="4" stroke-dasharray="10 6"/>
        <!-- Toe Ring Loop -->
        <ellipse cx="115" cy="95" rx="22" ry="30" fill="none" stroke="url(#leather)" stroke-width="14"/>
        <path d="M115,125 L115,165" stroke="url(#leather)" stroke-width="14" stroke-linecap="round"/>
      </g>
      <!-- Right Chappal -->
      <g transform="translate(510, 150) rotate(8)">
        <path d="M90,15 C145,10 185,55 190,130 C196,210 175,320 160,395 C148,445 65,455 45,400 C25,335 20,210 30,120 C38,55 55,20 90,15 Z" fill="url(#sole)" stroke="#4c250d" stroke-width="5"/>
        <path d="M92,28 C138,24 172,62 176,132 C182,205 162,310 148,384 C138,430 74,438 56,388 C38,328 34,208 42,124 C49,64 64,32 92,28 Z" fill="none" stroke="#e4be8b" stroke-width="2.5" stroke-dasharray="7 5"/>
        <path d="M26,155 Q110,120 192,165 L186,215 Q110,175 28,208 Z" fill="url(#leather)" stroke="#48210a" stroke-width="3"/>
        <path d="M40,172 Q110,145 180,185" fill="none" stroke="#dca86a" stroke-width="4" stroke-dasharray="10 6"/>
        <ellipse cx="75" cy="95" rx="22" ry="30" fill="none" stroke="url(#leather)" stroke-width="14"/>
        <path d="M75,125 L82,165" stroke="url(#leather)" stroke-width="14" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`;
}

const FALLBACK_SVGS = {
  'saharanpur-wood.jpg': buildSaharanpurWoodSvg,
  'dhokra-metal.jpg': buildDhokraMetalSvg,
  'pochampally-ikat.jpg': buildPochampallyIkatSvg,
  'kolhapuri-chappal.jpg': buildKolhapuriChappalSvg,
};

async function run() {
  const files = fs.existsSync(BRAIN_DIR) ? fs.readdirSync(BRAIN_DIR) : [];
  for (const item of GENERATED_MAP) {
    const match = files.find((f) => f.startsWith(item.prefix) && f.endsWith('.jpg'));
    const outPath = path.join(OUT_DIR, item.target);
    if (match) {
      await sharp(path.join(BRAIN_DIR, match))
        .resize(960, 720, { fit: 'cover' })
        .jpeg({ quality: 88 })
        .toFile(outPath);
      console.log('Optimized generated photo:', item.target);
    } else if (FALLBACK_SVGS[item.target]) {
      const svgBuffer = Buffer.from(FALLBACK_SVGS[item.target](), 'utf-8');
      await sharp(svgBuffer).jpeg({ quality: 90 }).toFile(outPath);
      console.log('Rendered studio plate:', item.target);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

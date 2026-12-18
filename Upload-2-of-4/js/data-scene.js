/* Spot the Difference — scene settings and SVG element palette (deterministic, offline) */
const SCENE_W = 480, SCENE_H = 340;

function sceneRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SCENE_R = (lo, hi, R) => lo + Math.floor(R() * (hi - lo + 1));
const SCENE_PICK = (arr, R) => arr[Math.floor(R() * arr.length)];

/* ---- SVG element builders: draw at (x,y), size (w,h), colour c ---- */
const PAL = {
  tree: (x, y, w, h, c) => `<rect x="${x + w * 0.42}" y="${y + h * 0.45}" width="${w * 0.16}" height="${h * 0.55}" fill="#8A5A2B"/><circle cx="${x + w / 2}" cy="${y + h * 0.32}" r="${w * 0.34}" fill="${c}"/>`,
  flower: (x, y, w, h, c) => `<rect x="${x + w * 0.45}" y="${y + h * 0.4}" width="${w * 0.1}" height="${h * 0.6}" fill="#3E7A1E"/><circle cx="${x + w * 0.5}" cy="${y + h * 0.28}" r="${w * 0.2}" fill="${c}"/><circle cx="${x + w * 0.3}" cy="${y + h * 0.38}" r="${w * 0.14}" fill="${c}"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.38}" r="${w * 0.14}" fill="${c}"/>`,
  ball: (x, y, w, h, c) => `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w * 0.42}" fill="${c}"/><path d="M${x + w / 2} ${y + h * 0.08} Q${x + w * 0.75} ${y + h / 2} ${x + w / 2} ${y + h * 0.92} Q${x + w * 0.25} ${y + h / 2} ${x + w / 2} ${y + h * 0.08}" fill="none" stroke="#fff" stroke-width="2"/>`,
  bird: (x, y, w, h, c) => `<path d="M${x} ${y + h * 0.5} Q${x + w * 0.3} ${y} ${x + w * 0.5} ${y + h * 0.5} Q${x + w * 0.7} ${y} ${x + w} ${y + h * 0.5}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
  cloud: (x, y, w, h, c) => `<ellipse cx="${x + w / 2}" cy="${y + h * 0.55}" rx="${w * 0.34}" ry="${h * 0.3}" fill="${c}"/><ellipse cx="${x + w * 0.3}" cy="${y + h * 0.62}" rx="${w * 0.24}" ry="${h * 0.24}" fill="${c}"/><ellipse cx="${x + w * 0.7}" cy="${y + h * 0.62}" rx="${w * 0.24}" ry="${h * 0.24}" fill="${c}"/>`,
  window: (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="#5B4A3A" stroke-width="2"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#5B4A3A" stroke-width="2"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#5B4A3A" stroke-width="2"/>`,
  person: (x, y, w, h, c) => `<circle cx="${x + w / 2}" cy="${y + h * 0.16}" r="${w * 0.22}" fill="#FFD9A8"/><rect x="${x + w * 0.22}" y="${y + h * 0.32}" width="${w * 0.56}" height="${h * 0.5}" rx="${w * 0.28}" fill="${c}"/><rect x="${x + w * 0.3}" y="${y + h * 0.8}" width="${w * 0.16}" height="${h * 0.2}" fill="#3B3355"/><rect x="${x + w * 0.54}" y="${y + h * 0.8}" width="${w * 0.16}" height="${h * 0.2}" fill="#3B3355"/>`,
  car: (x, y, w, h, c) => `<rect x="${x}" y="${y + h * 0.35}" width="${w}" height="${h * 0.4}" rx="${h * 0.2}" fill="${c}"/><rect x="${x + w * 0.18}" y="${y + h * 0.12}" width="${w * 0.5}" height="${h * 0.3}" rx="6" fill="${c}"/><circle cx="${x + w * 0.25}" cy="${y + h * 0.78}" r="${w * 0.1}" fill="#3B3355"/><circle cx="${x + w * 0.75}" cy="${y + h * 0.78}" r="${w * 0.1}" fill="#3B3355"/>`,
  sun: (x, y, w, h, c) => `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w * 0.3}" fill="${c}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="${x + w / 2 + w * 0.38 * Math.cos(a * Math.PI / 180)}" y1="${y + h / 2 + w * 0.38 * Math.sin(a * Math.PI / 180)}" x2="${x + w / 2 + w * 0.5 * Math.cos(a * Math.PI / 180)}" y2="${y + h / 2 + w * 0.5 * Math.sin(a * Math.PI / 180)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('')}`,
  bench: (x, y, w, h, c) => `<rect x="${x}" y="${y + h * 0.3}" width="${w}" height="${h * 0.15}" fill="${c}"/><rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.12}" fill="${c}"/><rect x="${x + w * 0.06}" y="${y + h * 0.3}" width="${w * 0.06}" height="${h * 0.7}" fill="#8A6D3B"/><rect x="${x + w * 0.88}" y="${y + h * 0.3}" width="${w * 0.06}" height="${h * 0.7}" fill="#8A6D3B"/>`,
  kite: (x, y, w, h, c) => `<polygon points="${x + w / 2},${y} ${x + w},${y + h * 0.45} ${x + w / 2},${y + h * 0.75} ${x},${y + h * 0.45}" fill="${c}"/><path d="M${x + w / 2} ${y + h * 0.75} L${x + w * 0.3} ${y + h}" fill="none" stroke="#8A6D3B" stroke-width="2"/>`,
  flagpole: (x, y, w, h, c) => `<rect x="${x + w * 0.45}" y="${y}" width="${w * 0.08}" height="${h}" fill="#8A6D3B"/><polygon points="${x + w * 0.55},${y + h * 0.05} ${x + w},${y + h * 0.15} ${x + w * 0.55},${y + h * 0.28}" fill="${c}"/>`,
  balloon: (x, y, w, h, c) => `<ellipse cx="${x + w / 2}" cy="${y + h * 0.35}" rx="${w * 0.32}" ry="${h * 0.34}" fill="${c}"/><path d="M${x + w / 2} ${y + h * 0.7} q${w * 0.12} ${h * 0.15} 0 ${h * 0.3}" fill="none" stroke="#8A6D3B" stroke-width="2"/>`,
  star: (x, y, w, h, c) => { const cx = x + w / 2, cy = y + h / 2, r1 = w * 0.45, r2 = w * 0.2; let pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = Math.PI * i / 5 - Math.PI / 2; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return `<polygon points="${pts.join(' ')}" fill="${c}"/>`; },
  bird2: (x, y, w, h, c) => PAL.bird(x, y, w, h, c),
  sign: (x, y, w, h, c) => `<rect x="${x + w * 0.42}" y="${y + h * 0.25}" width="${w * 0.14}" height="${h * 0.75}" fill="#8A6D3B"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.32}" rx="6" fill="${c}"/>`,
  fish: (x, y, w, h, c) => `<ellipse cx="${x + w * 0.42}" cy="${y + h / 2}" rx="${w * 0.34}" ry="${h * 0.26}" fill="${c}"/><polygon points="${x + w * 0.74},${y + h / 2} ${x + w},${y + h * 0.22} ${x + w},${y + h * 0.78}" fill="${c}"/><circle cx="${x + w * 0.22}" cy="${y + h * 0.42}" r="${w * 0.045}" fill="#fff"/>`
};

/* ---- settings: background painter + item palette + colours ---- */
const SCENE_SETTINGS = {
  playground: {
    label: 'The Playground',
    bg: `<rect width="480" height="340" fill="#CDEBFF"/><rect y="230" width="480" height="110" fill="#9ED672"/><rect y="230" width="480" height="8" fill="#B8E08A"/>`,
    palette: ['tree', 'flower', 'ball', 'bench', 'bird', 'cloud', 'person', 'kite', 'balloon', 'star'],
    ground: 1
  },
  school: {
    label: 'The School',
    bg: `<rect width="480" height="340" fill="#D6EFFF"/><rect y="250" width="480" height="90" fill="#A8B8C8"/><rect x="60" y="80" width="360" height="180" rx="8" fill="#E8D5B7"/><rect x="180" y="130" width="120" height="130" rx="4" fill="#7A6A55"/>`,
    palette: ['window', 'person', 'tree', 'cloud', 'bird', 'flagpole', 'ball', 'flower', 'sign', 'star'],
    ground: 0
  },
  supermarket: {
    label: 'The Supermarket',
    bg: `<rect width="480" height="340" fill="#EAF4F4"/><rect y="260" width="480" height="80" fill="#C8CDD4"/><rect x="40" y="90" width="400" height="170" rx="10" fill="#F4EFE6"/><rect x="150" y="60" width="180" height="46" rx="8" fill="#4A90D9"/>`,
    palette: ['window', 'person', 'sign', 'car', 'tree', 'cloud', 'star', 'flower', 'balloon', 'bird'],
    ground: 0
  },
  shop: {
    label: 'The Shop',
    bg: `<rect width="480" height="340" fill="#DFF1F6"/><rect y="255" width="480" height="85" fill="#B0A99A"/><rect x="80" y="100" width="320" height="155" rx="8" fill="#F7E9D2"/><rect x="110" y="240" width="90" height="115" fill="#8A6D3B"/><rect x="290" y="240" width="90" height="115" fill="#8A6D3B"/>`,
    palette: ['window', 'sign', 'person', 'flower', 'cloud', 'bird', 'star', 'tree', 'ball', 'balloon'],
    ground: 0
  },
  bus: {
    label: 'The Bus',
    bg: `<rect width="480" height="340" fill="#CDEBFF"/><rect y="270" width="480" height="70" fill="#6E7B8A"/><rect x="70" y="140" width="340" height="110" rx="14" fill="#E85D5D"/>`,
    palette: ['window', 'person', 'car', 'tree', 'cloud', 'bird', 'sign', 'flower', 'star', 'ball'],
    ground: 0
  },
  train: {
    label: 'The Train',
    bg: `<rect width="480" height="340" fill="#D8EDD9"/><rect y="265" width="480" height="75" fill="#8A7F72"/><rect y="265" width="480" height="6" fill="#6E655B"/><rect x="60" y="160" width="400" height="100" rx="10" fill="#4A90D9"/>`,
    palette: ['window', 'person', 'cloud', 'bird', 'tree', 'sign', 'star', 'flower', 'balloon', 'car'],
    ground: 0
  },
  airplane: {
    label: 'The Aeroplane',
    bg: `<rect width="480" height="340" fill="#BBDDF5"/><ellipse cx="240" cy="330" rx="260" ry="46" fill="#9CCB86"/>`,
    palette: ['cloud', 'bird', 'sun', 'balloon', 'star', 'person', 'kite', 'tree', 'flower', 'ball'],
    ground: 0
  },
  airport: {
    label: 'The Airport',
    bg: `<rect width="480" height="340" fill="#CFE3F0"/><rect y="250" width="480" height="90" fill="#9AA7B4"/><rect x="300" y="60" width="16" height="190" fill="#8A93A0"/><rect x="150" y="80" width="300" height="70" rx="10" fill="#E4EBF2"/>`,
    palette: ['window', 'cloud', 'person', 'car', 'sign', 'bird', 'tree', 'star', 'flower', 'balloon'],
    ground: 0
  },
  office: {
    label: 'The Office',
    bg: `<rect width="480" height="340" fill="#E9EEF4"/><rect x="100" y="50" width="280" height="200" rx="6" fill="#D7DEE8"/><rect x="130" y="150" width="220" height="100" fill="#C4CDD8"/>`,
    palette: ['window', 'person', 'sign', 'tree', 'cloud', 'star', 'flower', 'bird', 'ball', 'balloon'],
    ground: 0
  },
  cricket: {
    label: 'The Cricket Pitch',
    bg: `<rect width="480" height="340" fill="#CDEBFF"/><rect y="210" width="480" height="130" fill="#8FCB6B"/><rect x="190" y="210" width="100" height="130" fill="#D9EBB9"/><rect x="212" y="196" width="6" height="16" fill="#F5F0E6"/><rect x="252" y="196" width="6" height="16" fill="#F5F0E6"/><rect x="212" y="182" width="46" height="4" fill="#E8E0D0"/>`,
    palette: ['person', 'tree', 'cloud', 'bird', 'ball', 'bench', 'flower', 'flagpole', 'sign', 'star'],
    ground: 1
  },
  football: {
    label: 'The Football Pitch',
    bg: `<rect width="480" height="340" fill="#CDEBFF"/><rect y="215" width="480" height="125" fill="#7FBF68"/><rect y="215" width="480" height="5" fill="#fff"/><circle cx="240" cy="277" r="3" fill="#fff"/><rect x="70" y="230" width="90" height="95" fill="none" stroke="#fff" stroke-width="3"/><rect x="320" y="230" width="90" height="95" fill="none" stroke="#fff" stroke-width="3"/>`,
    palette: ['person', 'ball', 'cloud', 'tree', 'bird', 'bench', 'flower', 'flagpole', 'sign', 'star'],
    ground: 1
  },
  pool: {
    label: 'The Swimming Pool',
    bg: `<rect width="480" height="340" fill="#CDEBFF"/><rect y="220" width="480" height="120" fill="#8ECDE0"/><rect x="40" y="240" width="400" height="80" rx="18" fill="#5FBAD9"/>`,
    palette: ['person', 'ball', 'cloud', 'bird', 'sun', 'tree', 'bench', 'sign', 'star', 'flower'],
    ground: 0
  },
  city: {
    label: 'The Buildings',
    bg: `<rect width="480" height="340" fill="#D9E8F7"/><rect y="280" width="480" height="60" fill="#A9B4BE"/><rect x="40" y="90" width="110" height="200" fill="#B9C4CE"/><rect x="180" y="50" width="120" height="240" fill="#CBD4DD"/><rect x="330" y="120" width="110" height="170" fill="#B9C4CE"/>`,
    palette: ['window', 'cloud', 'bird', 'car', 'tree', 'sign', 'person', 'star', 'flower', 'balloon'],
    ground: 0
  }
};

/* scene plan: level -> [setting keys] (5 scenes per level, 25 total) */
const SCENE_PLAN = {
  1: ['playground', 'shop', 'bus', 'school', 'football'],
  2: ['train', 'supermarket', 'cricket', 'office', 'city'],
  3: ['airplane', 'pool', 'city', 'school', 'football'],
  4: ['airport', 'office', 'bus', 'cricket', 'train'],
  5: ['pool', 'supermarket', 'airplane', 'cricket', 'city']
};

/* Build a deterministic scene: kind + level + index -> items + diffs */
function buildScene(kind, level, sceneIndex) {
  const setting = SCENE_SETTINGS[kind];
  const R = sceneRng(level * 613 + sceneIndex * 89 + 17);
  const items = [];
  const count = SCENE_R(14, 18, R);
  for (let i = 0; i < count; i++) {
    const p = SCENE_PICK(setting.palette, R);
    const w = SCENE_R(34, 70, R), h = SCENE_R(30, 62, R);
    const x = SCENE_R(10, SCENE_W - w - 10, R);
    const yMax = setting.ground ? SCENE_H - 90 : SCENE_H - 60;
    const y = SCENE_R(setting.ground ? 220 : 15, yMax, R);
    const colors = ['#E85D5D', '#4A90D9', '#FFC93C', '#7BC950', '#B07FD8', '#E46A9B', '#5BB5B8', '#FF8A3D'];
    items.push({ p, x, y, w, h, c: SCENE_PICK(colors, R) });
  }
  // choose diffCount = level distinct items as differences, spread apart
  const diffIdx = [];
  const minDist = 90;
  let guard = 0;
  while (diffIdx.length < level && guard < 300) {
    guard++;
    const i = Math.floor(R() * items.length);
    if (diffIdx.includes(i)) continue;
    const it = items[i];
    if (diffIdx.some(j => Math.hypot(items[j].x - it.x, items[j].y - it.y) < minDist)) continue;
    diffIdx.push(i);
  }
  while (diffIdx.length < level) {  // fallback: fill
    for (let i = 0; i < items.length && diffIdx.length < level; i++) if (!diffIdx.includes(i)) diffIdx.push(i);
  }
  // mutation per diff
  const mutations = ['remove', 'recolor', 'shrink', 'grow'];
  const diffs = diffIdx.map((i, di) => {
    const m = level <= 2 ? 'remove' : mutations[Math.floor(R() * mutations.length)];
    return { i, m, to: ['#3B3355', '#E8E0D0', '#2EC4B6', '#FF8A3D', '#7BC950', '#B07FD8'][Math.floor(R() * 6)] };
  });
  return { setting, items, diffs };
}

/* render scene SVG (left = original, right = modified) */
function sceneSVG(scene, modified, circles) {
  let inner = scene.setting.bg;
  scene.items.forEach((it, idx) => {
    let draw = true, x = it.x, y = it.y, w = it.w, h = it.h, c = it.c;
    if (modified) {
      const d = scene.diffs.find(dd => dd.i === idx);
      if (d) {
        if (d.m === 'remove') draw = false;
        else if (d.m === 'recolor') c = d.to;
        else if (d.m === 'grow') { w *= 1.55; h *= 1.55; }
        else if (d.m === 'shrink') { w *= 0.5; h *= 0.5; }
      }
    }
    if (draw) inner += PAL[it.p](x, y, w, h, c);
  });
  (circles || []).forEach(cc => {
    inner += `<circle cx="${cc.x}" cy="${cc.y}" r="${cc.r}" fill="none" stroke="#FF4D4D" stroke-width="4" stroke-dasharray="2 0" class="found-ring"/>`;
  });
  return `<svg viewBox="0 0 ${SCENE_W} ${SCENE_H}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
}

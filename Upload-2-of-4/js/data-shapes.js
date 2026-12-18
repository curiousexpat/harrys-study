// Shapes data — all shapes drawn as SVG in a 100x100 viewBox
function polyPts(cx, cy, r, n, rot) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2 + (rot || 0);
    pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
  }
  return pts.join(' ');
}
const SHAPE_DRAW = {
  circle: '<circle cx="50" cy="50" r="38" fill="#4A90D9"/>',
  oval: '<ellipse cx="50" cy="50" rx="42" ry="26" fill="#4A90D9"/>',
  square: '<rect x="14" y="14" width="72" height="72" rx="4" fill="#F2A93B"/>',
  rectangle: '<rect x="8" y="30" width="84" height="40" rx="4" fill="#F2A93B"/>',
  triangle: '<polygon points="' + polyPts(50, 56, 40, 3) + '" fill="#7BC950"/>',
  diamond: '<polygon points="50,8 92,50 50,92 8,50" fill="#7BC950"/>',
  pentagon: '<polygon points="' + polyPts(50, 50, 40, 5) + '" fill="#B07FD8"/>',
  hexagon: '<polygon points="' + polyPts(50, 50, 40, 6) + '" fill="#B07FD8"/>',
  heptagon: '<polygon points="' + polyPts(50, 50, 40, 7) + '" fill="#E46A9B"/>',
  octagon: '<polygon points="' + polyPts(50, 50, 40, 8) + '" fill="#E46A9B"/>',
  star: '<polygon points="' + polyPts(50, 50, 42, 5, -Math.PI / 2).split(' ').map((p, i) => {
    const [x, y] = p.split(',').map(Number);
    const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    const r = i % 2 ? 18 : 42;
    return ((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
  }).join(' ') + '" fill="#FFD43B"/>',
  heart: '<path d="M50 86 C10 60 12 22 34 22 C44 22 50 32 50 38 C50 32 56 22 66 22 C88 22 90 60 50 86 Z" fill="#E85D5D"/>',
  crescent: '<path d="M62 8 A42 42 0 1 0 62 92 A34 34 0 1 1 62 8 Z" fill="#F2C14E"/>',
  cross: '<path d="M38 12 H62 V38 H88 V62 H62 V88 H38 V62 H12 V38 H38 Z" fill="#5BB5B8"/>',
  arrow: '<path d="M10 42 H60 V26 L92 50 L60 74 V58 H10 Z" fill="#5BB5B8"/>',
  trapezium: '<polygon points="30,22 70,22 88,78 12,78" fill="#C97BAF"/>',
  parallelogram: '<polygon points="28,24 88,24 72,76 12,76" fill="#C97BAF"/>',
  cube: '<polygon points="50,10 86,30 86,70 50,90 14,70 14,30" fill="#8FB8DE"/><polygon points="50,10 86,30 50,50 14,30" fill="#B7D3EE"/><polygon points="14,30 50,50 50,90 14,70" fill="#6D9CC9"/>',
  cylinder: '<ellipse cx="50" cy="22" rx="32" ry="12" fill="#B7D3EE"/><rect x="18" y="22" width="64" height="56" fill="#8FB8DE"/><path d="M18 78 A32 12 0 0 0 82 78 L82 22" fill="none"/>',
  cone: '<polygon points="50,10 84,80 16,80" fill="#F2B279"/><ellipse cx="50" cy="80" rx="34" ry="11" fill="#E09A5F"/>',
  sphere: '<circle cx="50" cy="50" r="40" fill="#7FC8A9"/><ellipse cx="38" cy="36" rx="12" ry="7" fill="#B8E6D2"/>',
  pyramid: '<polygon points="50,12 90,86 10,86" fill="#E8C170"/><polygon points="50,12 90,86 50,86" fill="#C89B4B"/>',
  kite: '<polygon points="50,6 84,40 50,64 16,40" fill="#EE88B0"/><line x1="50" y1="64" x2="38" y2="92" stroke="#EE88B0" stroke-width="3"/>',
  semicircle: '<path d="M10 52 A40 40 0 0 1 90 52 Z" fill="#6FBF73"/>',
  ring: '<circle cx="50" cy="50" r="40" fill="none" stroke="#6FBF73" stroke-width="16"/>',
  shield: '<path d="M50 8 L88 22 V52 C88 74 70 88 50 94 C30 88 12 74 12 52 V22 Z" fill="#7A9CC6"/>',
  spiral: '<path d="M50 50 m0 -4 a4 4 0 0 1 4 4 a8 8 0 0 1 -8 8 a12 12 0 0 1 -12 -12 a16 16 0 0 1 16 -16 a20 20 0 0 1 20 20 a24 24 0 0 1 -24 24 a28 28 0 0 1 -28 -28" fill="none" stroke="#9B7ED8" stroke-width="6" stroke-linecap="round"/>',
  prism: '<polygon points="20,30 80,30 92,80 8,80" fill="#D3A5E8"/><line x1="20" y1="30" x2="20" y2="80" stroke="#9B7ED8" stroke-width="3"/><line x1="80" y1="30" x2="80" y2="80" stroke="#9B7ED8" stroke-width="3"/>'
};
// Questions per level. Each: {shapes:[ids], answer, options} — options are shape names
const SHAPES_LEVELS = {
  1: [
    { shapes: ['circle'], answer: 'Circle', options: ['Circle', 'Square', 'Triangle', 'Star'] },
    { shapes: ['square'], answer: 'Square', options: ['Circle', 'Square', 'Heart', 'Oval'] },
    { shapes: ['triangle'], answer: 'Triangle', options: ['Triangle', 'Circle', 'Star', 'Diamond'] },
    { shapes: ['star'], answer: 'Star', options: ['Star', 'Circle', 'Heart', 'Square'] },
    { shapes: ['heart'], answer: 'Heart', options: ['Heart', 'Star', 'Circle', 'Oval'] },
    { shapes: ['oval'], answer: 'Oval', options: ['Oval', 'Circle', 'Square', 'Heart'] },
    { shapes: ['rectangle'], answer: 'Rectangle', options: ['Rectangle', 'Square', 'Oval', 'Star'] },
    { shapes: ['diamond'], answer: 'Diamond', options: ['Diamond', 'Square', 'Triangle', 'Star'] },
    { shapes: ['crescent'], answer: 'Crescent', options: ['Crescent', 'Circle', 'Oval', 'Ring'] }
  ],
  2: [
    { shapes: ['pentagon'], answer: 'Pentagon', options: ['Pentagon', 'Hexagon', 'Octagon', 'Circle'] },
    { shapes: ['hexagon'], answer: 'Hexagon', options: ['Hexagon', 'Pentagon', 'Octagon', 'Diamond'] },
    { shapes: ['cross'], answer: 'Cross', options: ['Cross', 'Plus', 'Star', 'Square'] },
    { shapes: ['arrow'], answer: 'Arrow', options: ['Arrow', 'Cross', 'Kite', 'Diamond'] },
    { shapes: ['octagon'], answer: 'Octagon', options: ['Octagon', 'Hexagon', 'Pentagon', 'Circle'] },
    { shapes: ['trapezium'], answer: 'Trapezium', options: ['Trapezium', 'Parallelogram', 'Rectangle', 'Diamond'] },
    { shapes: ['parallelogram'], answer: 'Parallelogram', options: ['Parallelogram', 'Trapezium', 'Rectangle', 'Kite'] },
    { shapes: ['kite'], answer: 'Kite', options: ['Kite', 'Diamond', 'Triangle', 'Arrow'] },
    { shapes: ['semicircle'], answer: 'Semicircle', options: ['Semicircle', 'Crescent', 'Circle', 'Oval'] },
    { shapes: ['ring'], answer: 'Ring', options: ['Ring', 'Circle', 'Oval', 'Spiral'] }
  ],
  3: [
    { shapes: ['cube'], answer: 'Cube', options: ['Cube', 'Square', 'Box', 'Prism'] },
    { shapes: ['cylinder'], answer: 'Cylinder', options: ['Cylinder', 'Circle', 'Cone', 'Sphere'] },
    { shapes: ['cone'], answer: 'Cone', options: ['Cone', 'Triangle', 'Cylinder', 'Pyramid'] },
    { shapes: ['sphere'], answer: 'Sphere', options: ['Sphere', 'Circle', 'Ring', 'Oval'] },
    { shapes: ['pyramid'], answer: 'Pyramid', options: ['Pyramid', 'Cone', 'Triangle', 'Prism'] },
    { shapes: ['prism'], answer: 'Prism', options: ['Prism', 'Cube', 'Cylinder', 'Pyramid'] },
    { shapes: ['heptagon'], answer: 'Heptagon', options: ['Heptagon', 'Hexagon', 'Octagon', 'Pentagon'] },
    { shapes: ['shield'], answer: 'Shield', options: ['Shield', 'Pentagon', 'Kite', 'Heart'] },
    { shapes: ['spiral'], answer: 'Spiral', options: ['Spiral', 'Ring', 'Crescent', 'Circle'] },
    { shapes: ['crescent'], answer: 'Crescent', options: ['Crescent', 'Semicircle', 'Ring', 'Oval'] }
  ],
  4: [
    { shapes: ['square', 'triangle'], answer: 'Square and Triangle', options: ['Square and Triangle', 'Circle and Triangle', 'Square and Star', 'Rectangle and Triangle'] },
    { shapes: ['circle', 'star'], answer: 'Circle and Star', options: ['Circle and Star', 'Oval and Star', 'Circle and Heart', 'Circle and Cross'] },
    { shapes: ['heart', 'diamond'], answer: 'Heart and Diamond', options: ['Heart and Diamond', 'Heart and Square', 'Star and Diamond', 'Heart and Kite'] },
    { shapes: ['pentagon', 'hexagon'], answer: 'Pentagon and Hexagon', options: ['Pentagon and Hexagon', 'Hexagon and Octagon', 'Pentagon and Octagon', 'Hexagon and Circle'] },
    { shapes: ['cube', 'cylinder'], answer: 'Cube and Cylinder', options: ['Cube and Cylinder', 'Cube and Cone', 'Box and Cylinder', 'Cube and Sphere'] },
    { shapes: ['cone', 'sphere'], answer: 'Cone and Sphere', options: ['Cone and Sphere', 'Triangle and Circle', 'Cone and Ring', 'Pyramid and Sphere'] },
    { shapes: ['trapezium', 'parallelogram'], answer: 'Trapezium and Parallelogram', options: ['Trapezium and Parallelogram', 'Rectangle and Diamond', 'Parallelogram and Trapezium', 'Rectangle and Rhombus'] },
    { shapes: ['arrow', 'cross'], answer: 'Arrow and Cross', options: ['Arrow and Cross', 'Cross and Star', 'Arrow and Kite', 'Plus and Arrow'] },
    { shapes: ['kite', 'ring'], answer: 'Kite and Ring', options: ['Kite and Ring', 'Diamond and Circle', 'Kite and Circle', 'Diamond and Ring'] },
    { shapes: ['pyramid', 'prism'], answer: 'Pyramid and Prism', options: ['Pyramid and Prism', 'Pyramid and Cube', 'Cone and Prism', 'Pyramid and Cylinder'] }
  ],
  5: [
    { shapes: ['square', 'square', 'triangle', 'triangle'], answer: '4', options: ['4', '3', '5', '6'], count: 'How many shapes can you see?' },
    { shapes: ['circle', 'star', 'circle', 'heart', 'circle'], answer: '3', options: ['3', '2', '4', '5'], count: 'How many circles can you see?' },
    { shapes: ['triangle', 'triangle', 'triangle', 'square'], answer: '3', options: ['3', '2', '4', '5'], count: 'How many triangles can you see?' },
    { shapes: ['star', 'star', 'heart', 'heart', 'heart'], answer: '3', options: ['3', '2', '4', '5'], count: 'How many hearts can you see?' },
    { shapes: ['pentagon', 'hexagon', 'pentagon', 'octagon', 'pentagon'], answer: '3', options: ['3', '2', '4', '5'], count: 'How many pentagons can you see?' },
    { shapes: ['circle', 'triangle', 'circle', 'triangle', 'circle', 'triangle'], answer: '3', options: ['3', '2', '4', '6'], count: 'How many triangles can you see?' },
    { shapes: ['square', 'square', 'square', 'square', 'star'], answer: '4', options: ['4', '3', '5', '6'], count: 'How many squares can you see?' },
    { shapes: ['cone', 'cone', 'cylinder', 'cylinder', 'cone'], answer: '3', options: ['3', '2', '4', '5'], count: 'How many cones can you see?' },
    { shapes: ['cube', 'sphere', 'cube', 'sphere', 'cube', 'sphere'], answer: '3', options: ['3', '2', '4', '6'], count: 'How many cubes can you see?' },
    { shapes: ['crescent', 'crescent', 'crescent', 'crescent', 'ring'], answer: '4', options: ['4', '3', '5', '6'], count: 'How many crescents can you see?' }
  ]
};

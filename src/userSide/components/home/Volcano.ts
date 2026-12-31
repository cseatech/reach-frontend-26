// Paints a shaded volcano pixel by pixel (no image file). Canvas space is 1627 x 909.
type Pt = [number, number];
// desktop size by default; phones get their own tall drawing
let H = 909;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// precomputed gradient table keeps the drawing fast
const GX = new Float32Array(1024);
const GY = new Float32Array(1024);
for (let i = 0; i < 1024; i += 1) {
  const a = hash(i, 7) * Math.PI * 2;
  GX[i] = Math.cos(a);
  GY[i] = Math.sin(a);
}
const grad = (xi: number, yi: number, dx: number, dy: number) => {
  const k = (Math.imul(xi, 374761393) + Math.imul(yi, 668265263)) >>> 22;
  return GX[k] * dx + GY[k] * dy;
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const n0 = grad(xi, yi, xf, yf);
  const n1 = grad(xi + 1, yi, xf - 1, yf);
  const n2 = grad(xi, yi + 1, xf, yf - 1);
  const n3 = grad(xi + 1, yi + 1, xf - 1, yf - 1);
  const a = n0 + (n1 - n0) * u;
  return 0.5 + 0.7 * (a + (n2 + (n3 - n2) * u - a) * v);
};
// ridged noise: sharp crests, like weathered basalt
const ridged = (x: number, y: number) => {
  let sum = 0;
  let amp = 0.55;
  for (let i = 0; i < 5; i += 1) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1);
    sum += n * n * amp;
    const px = x;
    x = (px * 0.8 - y * 0.6) * 2.1 + 17; // rotate each octave so no stripes form
    y = (px * 0.6 + y * 0.8) * 2.1 + 9;
    amp *= 0.5;
  }
  return sum;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));

const at = (line: Pt[], x: number) => {
  if (x < line[0][0] || x > line[line.length - 1][0]) return H + 50;
  let i = 1;
  while (line[i][0] < x) i += 1;
  const [ax, ay] = line[i - 1];
  const [bx, by] = line[i];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};

// back to front: ridge line and haze amount
const LAYERS: { line: Pt[]; haze: number }[] = [
  // distant ridges with the two side vents
  { haze: 0.35, line: [[0, 835], [190, 790], [350, 728], [395, 742], [440, 726], [610, 830], [813, 850], [1010, 830], [1180, 732], [1224, 746], [1270, 724], [1440, 800], [1627, 830]] },
  // inner back wall of the crater
  { haze: 0.5, line: [[500, 800], [600, 668], [655, 648], [720, 678], [813, 690], [900, 674], [968, 644], [1032, 666], [1135, 800]] },
  // main cone with the broken front lip
  { haze: 0, line: [[120, 930], [340, 852], [480, 770], [595, 668], [642, 684], [710, 732], [813, 748], [905, 730], [985, 682], [1035, 662], [1145, 752], [1290, 846], [1510, 930]] },
];

// lava rivers: path, width, and the layer they run on
const RIVERS: { layer: number; width: number; path: Pt[] }[] = [
  { layer: 0, width: 4, path: [[392, 744], [360, 775], [300, 800], [250, 850]] },
  { layer: 0, width: 4, path: [[1228, 748], [1265, 775], [1330, 800], [1390, 850]] },
  { layer: 2, width: 12, path: [[730, 735], [700, 770], [655, 800], [650, 840], [590, 875], [560, 915]] },
  { layer: 2, width: 5, path: [[815, 750], [800, 790], [822, 830], [795, 870], [805, 915]] },
  { layer: 2, width: 11, path: [[895, 732], [925, 768], [970, 795], [985, 840], [1055, 875], [1085, 915]] },
  { layer: 2, width: 4, path: [[612, 680], [575, 735], [520, 775], [470, 840], [420, 880]] },
  { layer: 2, width: 4, path: [[1018, 674], [1060, 730], [1105, 770], [1165, 830], [1230, 870]] },
];

const distance = (x: number, y: number, p: Pt[]) => {
  let best = 1e9;
  for (let i = 1; i < p.length; i += 1) {
    const [ax, ay] = p[i - 1];
    const dx = p[i][0] - ax;
    const dy = p[i][1] - ay;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
};

export function drawVolcano(canvas: HTMLCanvasElement, mobile = false) {
  const W = mobile ? 600 : 1627;
  H = mobile ? 1136 : 909;
  const TOP = mobile ? 580 : 620;
  const kx = mobile ? 0.55 : 1; // narrower cone on phones
  const ky = mobile ? 2.2 : 1; // and much taller
  const cx = mobile ? 300 : 813;
  const mx = (x: number) => cx + (x - 813) * kx;
  // soften the rim horns on the tall phone drawing
  const soft = (y: number) => (mobile && y < 750 ? 750 - (750 - y) * 0.5 : y);
  const my = (y: number) => H - (909 - soft(y)) * ky;
  const map = (p: Pt[]) => p.map(([x, y]): Pt => [mx(x), my(y)]);
  const layers = LAYERS.map((l) => ({ haze: l.haze, line: map(l.line) }));
  const flows = RIVERS.map((v) => ({ ...v, path: map(v.path) }));
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const rocks = document.createElement('canvas');
  rocks.width = W;
  rocks.height = H - TOP;
  const r = rocks.getContext('2d');
  if (!g || !r) return;

  const img = r.createImageData(W, H - TOP);
  const data = img.data;

  layers.forEach((layer, li) => {
    const rivers = flows.filter((v) => v.layer === li);
    for (let x = 0; x < W; x += 1) {
      const base = at(layer.line, x);
      if (base > H) continue;
      const top = base + (ridged(x / 60, li * 7) - 0.55) * 30 + (noise(x / 9, li) - 0.5) * (mobile ? 16 : 7);
      for (let y = Math.max(TOP, Math.floor(top)); y < H; y += 1) {
        const depth = y - top;
        // gullies fan outward from the crater as they run downhill
        const warp = (noise(x / 80, y / 80) - 0.5) * 1.2;
        const u = (x - (x - cx) * clamp(depth / (300 * ky)) * 0.6) / 34 + li * 31 + warp;
        const v = y / 90 + warp;
        const e = ridged(u, v);
        const nx = (e - ridged(u + 0.06, v)) * 7;
        const ny = (e - ridged(u, v + 0.06)) * 7;
        const toCrater = Math.max(-1, Math.min(1, (cx - x) / (220 * kx)));
        const lit = clamp(nx * toCrater * 0.8 - ny * 0.6);
        const heat = clamp(1 - Math.hypot((x - cx) / (620 * kx), (y - my(760)) / (240 * ky)));
        const grain = (noise(x / 2.5, y / 2.5) - 0.5) * 10;
        const rim = clamp(1 - depth / 14) * (0.25 + heat * 0.6);
        let red = 6 + e * e * 30 + lit * (40 + heat * 130) + rim * 120 + grain;
        let green = 4 + e * e * 21 + lit * (19 + heat * 38) + rim * 40 + grain * 0.7;
        let blue = 4 + e * e * 19 + lit * 13 + rim * 12 + grain * 0.6;

        const haze = layer.haze * clamp(1 - depth / (130 * ky));
        red += (125 - red) * haze;
        green += (42 - green) * haze;
        blue += (14 - blue) * haze;

        const wx = x + (noise(x / 17, y / 17) - 0.5) * 18;
        const wy = y + (noise(y / 17, x / 17) - 0.5) * 14;
        rivers.forEach((river) => {
          const d = distance(wx, wy, river.path);
          const half = river.width * (0.45 + noise(x / 23, y / 23) * 0.9);
          if (d > half * 5) return;
          const spill = clamp(1 - (d - half) / (half * 4)) ** 2;
          red += spill * (60 + lit * 150);
          green += spill * (14 + lit * 40);
          if (d < half) {
            const core = clamp((1 - d / half) * 1.5);
            const crust = noise(wx / 7, wy / 4);
            const hot = clamp(core * (0.35 + crust * 1.05));
            const mix = clamp((half - d) / 2);
            red += (110 + 145 * clamp(hot * 2) - red) * mix;
            green += (18 + 200 * hot * hot - green) * mix;
            blue += (4 + 90 * hot ** 4 - blue) * mix;
          }
        });

        const i = ((y - TOP) * W + x) * 4;
        const a = clamp(depth + 0.5);
        data[i] += (red - data[i]) * (data[i + 3] ? a : 1);
        data[i + 1] += (green - data[i + 1]) * (data[i + 3] ? a : 1);
        data[i + 2] += (blue - data[i + 2]) * (data[i + 3] ? a : 1);
        data[i + 3] = Math.max(data[i + 3], a * 255);
      }
    }
  });
  r.putImageData(img, 0, 0);

  const glow = (x: number, y: number, radius: number, rgb: string, a: number) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(${rgb},${a})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  glow(cx, my(710), 470 * kx, '165,58,12', 0.5);
  g.drawImage(rocks, 0, TOP);
  g.globalCompositeOperation = 'lighter';
  glow(mx(395), my(740), 60, '220,90,20', 0.55);
  glow(mx(1224), my(744), 60, '220,90,20', 0.55);
  // molten lake sitting inside the crater rim
  g.save();
  g.translate(cx, my(734));
  g.scale(kx + (mobile ? 0.15 : 0), 1);
  g.scale(1, 0.34);
  glow(0, 0, 190, '255,125,20', 0.95);
  glow(0, 0, 100, '255,225,120', 0.9);
  g.restore();
  g.globalCompositeOperation = 'source-over';
}
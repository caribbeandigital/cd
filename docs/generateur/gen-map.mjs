// Generates the Lesser Antilles arc map geometry (SVG paths) from rough lon/lat outlines.
// Equirectangular projection corrected for latitude (cos 16.3°). Output: map.json
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const K = 120;                       // units per degree of latitude
const KX = K * Math.cos(16.3 * Math.PI / 180);
const LON0 = -63.55, LAT0 = 18.42, PAD = 12;
const P = ([lon, lat]) => [(lon - LON0) * KX + PAD, (LAT0 - lat) * K + PAD];
const W = Math.round((-60.70 - LON0) * KX + 2 * PAD), H = Math.round((LAT0 - 14.32) * K + 2 * PAD);

const ellipse = (lon, lat, rx, ry, n = 10, rot = 0) => Array.from({ length: n }, (_, i) => {
  const a = i / n * 2 * Math.PI, x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [lon + x * Math.cos(rot) - y * Math.sin(rot), lat + x * Math.sin(rot) + y * Math.cos(rot)];
});

const pulse = {
  sxm: [[-63.153, 18.062], [-63.12, 18.07], [-63.09, 18.072], [-63.07, 18.09], [-63.06, 18.11], [-63.03, 18.12], [-63.01, 18.116], [-62.99, 18.10], [-62.97, 18.085], [-62.975, 18.06], [-63.0, 18.04], [-63.02, 18.022], [-63.05, 18.016], [-63.09, 18.026], [-63.12, 18.036], [-63.148, 18.05]],
  sbh: [[-62.88, 17.905], [-62.86, 17.92], [-62.84, 17.925], [-62.82, 17.92], [-62.80, 17.916], [-62.79, 17.905], [-62.80, 17.89], [-62.82, 17.882], [-62.845, 17.886], [-62.87, 17.891]],
  glp: [[-61.74, 16.35], [-61.66, 16.33], [-61.60, 16.30], [-61.56, 16.27], [-61.53, 16.33], [-61.535, 16.39], [-61.52, 16.45], [-61.48, 16.505], [-61.44, 16.50], [-61.40, 16.45], [-61.36, 16.39], [-61.34, 16.335], [-61.28, 16.29], [-61.22, 16.265], [-61.18, 16.255], [-61.22, 16.245], [-61.28, 16.24], [-61.38, 16.215], [-61.47, 16.205], [-61.53, 16.225], [-61.56, 16.215], [-61.57, 16.17], [-61.58, 16.08], [-61.60, 16.02], [-61.66, 15.975], [-61.72, 15.985], [-61.76, 16.05], [-61.78, 16.14], [-61.79, 16.22], [-61.79, 16.30]],
  mtq: [[-61.18, 14.875], [-61.12, 14.87], [-61.06, 14.83], [-60.98, 14.79], [-60.95, 14.76], [-60.93, 14.75], [-60.88, 14.775], [-60.83, 14.775], [-60.88, 14.757], [-60.93, 14.725], [-60.90, 14.67], [-60.86, 14.62], [-60.83, 14.55], [-60.82, 14.46], [-60.86, 14.395], [-60.88, 14.43], [-60.93, 14.45], [-60.98, 14.455], [-61.03, 14.46], [-61.08, 14.47], [-61.10, 14.50], [-61.06, 14.54], [-61.03, 14.58], [-61.0, 14.60], [-61.07, 14.605], [-61.12, 14.66], [-61.17, 14.74], [-61.22, 14.80], [-61.23, 14.84]],
};
// Small islands drawn slightly larger around their own centre so they stay visible and tappable.
const zoom = { sxm: 1.5, sbh: 1.8, glp: 1, mtq: 1 };
const centres = { sxm: [-63.06, 18.07], sbh: [-62.835, 17.905], glp: [-61.55, 16.25], mtq: [-61.0, 14.64] };

const context = {
  anguilla: [[-63.17, 18.165], [-63.10, 18.205], [-63.03, 18.235], [-62.97, 18.275], [-63.0, 18.245], [-63.07, 18.20], [-63.13, 18.17]],
  saba: ellipse(-63.235, 17.632, 0.022, 0.02, 8),
  statia: ellipse(-62.98, 17.49, 0.035, 0.028, 8, -0.6),
  stkitts: [[-62.86, 17.37], [-62.80, 17.41], [-62.72, 17.36], [-62.70, 17.30], [-62.66, 17.25], [-62.62, 17.22], [-62.64, 17.21], [-62.70, 17.26], [-62.76, 17.29], [-62.84, 17.33]],
  nevis: ellipse(-62.59, 17.15, 0.05, 0.055, 9),
  barbuda: ellipse(-61.80, 17.63, 0.07, 0.1, 9, 0.3),
  antigua: [[-61.90, 17.10], [-61.86, 17.16], [-61.78, 17.17], [-61.69, 17.13], [-61.67, 17.06], [-61.74, 17.00], [-61.84, 17.01], [-61.89, 17.04]],
  montserrat: ellipse(-62.19, 16.745, 0.05, 0.075, 9, 0.2),
  desirade: [[-61.12, 16.30], [-61.08, 16.32], [-61.0, 16.34], [-60.99, 16.33], [-61.07, 16.305]],
  mariegalante: ellipse(-61.26, 15.94, 0.085, 0.075, 10),
  saintes: ellipse(-61.6, 15.865, 0.035, 0.025, 7),
  dominica: [[-61.47, 15.63], [-61.38, 15.64], [-61.25, 15.52], [-61.25, 15.38], [-61.30, 15.22], [-61.37, 15.20], [-61.43, 15.27], [-61.48, 15.40], [-61.49, 15.55]],
};

// Closed Catmull-Rom spline -> cubic Bézier path
function smooth(pts, t = 0.5) {
  const n = pts.length, f = v => +v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
const out = { W, H, pulse: {}, centre: {}, context: [] };
for (const [k, pts] of Object.entries(pulse)) {
  const c = P(centres[k]);
  const xy = pts.map(P).map(([x, y]) => [c[0] + (x - c[0]) * zoom[k], c[1] + (y - c[1]) * zoom[k]]);
  out.pulse[k] = smooth(xy);
  out.centre[k] = c.map(v => +v.toFixed(1));
}
for (const pts of Object.values(context)) out.context.push(smooth(pts.map(P)));
const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(here, 'map.json'), JSON.stringify(out, null, 1));
console.log('viewBox 0 0', W, H, 'centres', JSON.stringify(out.centre));

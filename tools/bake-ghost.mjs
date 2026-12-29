// Sculpts the ghost's head and arm as distance fields and bakes them to public/ghost.bin.  node tools/bake-ghost.mjs
import fs from 'node:fs';
const { sqrt, min, max, abs, sin, cos, hypot, floor } = Math;
const cl = (x, a, b) => min(max(x, a), b), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / rx / rx, y / ry / ry, z / rz / rz); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, a, b, r1, r2 = r1) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); return hypot(px - bx * t, py - by * t, pz - bz * t) - mix(r1, r2, t); };
const hsh = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), u = ss(0, 1, x - i), v = ss(0, 1, y - j), w = ss(0, 1, z - k); const L = (a, b) => mix(mix(hsh(i, j + a, k + b), hsh(i + 1, j + a, k + b), u), 0, 0); return mix(mix(L(0, 0), L(1, 0), v), mix(L(0, 1), L(1, 1), v), w) * 2 - 1; };

function head(X, y, z) {
  const x = abs(X);
  let d = ell(x, y, z, 0, .24, -.06, .37, .43, .46);
  d = smin(d, ell(x, y, z, 0, -.04, .13, .27, .38, .29), .14);
  d = smin(d, cap(x, y, z, [.2, -.045, .33], [.3, -.01, .08], .045), .07);            // cheekbone
  d = smin(d, cap(x, y, z, [.05, .175, .405], [.27, .15, .29], .042), .07);           // brow
  d = smin(d, cap(x, y, z, [.27, -.12, .02], [.12, -.8, .16], .06, .05), .1);         // jaw bone, wide open
  d = smin(d, ell(x, y, z, 0, -.82, .2, .16, .09, .11), .1);                          // chin
  d = smin(d, cap(x, y, z, [.2, -.18, .26], [.155, -.72, .23], .035), .09);           // skin stretched over the open mouth
  d = smin(d, cap(x, y, z, [0, -.3, -.14], [0, -1.4, -.2], .15, .14), .12);           // neck
  d = smin(d, cap(x, y, z, [.13, -.35, -.02], [.05, -1.35, -.04], .03), .05);         // tendon
  d = smax(d, -ell(x, y, z, .31, -.4, .24, .07, .2, .15), .09);                       // hollow cheek
  d = smax(d, -ell(x, y, z, .28, .24, .36, .07, .12, .1), .1);                        // temple
  d = smax(d, -ell(x, y, z, .145, .055, .43, .115, .1, .16), .06);                    // eye socket
  d = smin(d, cap(x, y, z, [0, .1, .4], [0, -.09, .455], .026, .036), .045);          // nose
  d = smax(d, -ell(x, y, z, .025, -.13, .47, .02, .032, .05), .015);                  // nostril
  d = smax(d, -ell(X * 1 + sin(y * 9) * .008, y, z, 0, -.47, .33, .15, .285, .36), .035); // mouth
  d += .006 * noise(X * 9, y * 9, z * 9) + .0028 * noise(X * 26, y * 26, z * 26);
  d += .0016 * sin(y * 60 + 8 * x + 3 * noise(X * 6, y * 6, z * 6)) * ss(.2, .32, y) * ss(.2, .35, z);  // forehead creases
  d += .005 * sin(x * 95 + 4 * noise(X * 5, y * 5, z * 5)) * ss(-.22, -.35, y) * ss(-.78, -.6, y) * ss(.1, .2, z); // stretched skin
  return d;
}
const F = [[-.05, .02], [-.017, 0], [.017, -.002], [.047, .012]];
function arm(x, y, z) { // metres, shoulder at the origin, reaching along +z
  let d = cap(x, y, z, [0, 0, 0], [.02, -.03, .33], .03, .022); d = smin(d, hypot(x - .02, y + .03, z - .33) - .029, .02);
  d = smin(d, cap(x, y, z, [.02, -.03, .33], [0, .02, .66], .024, .015), .02); d = smin(d, hypot(x - .004, y - .025, z - .655) - .02, .02);
  d = smin(d, ell(x, y, z, 0, .018, .715, .04, .015, .055), .025);
  F.forEach(([fx, lag], i) => { const l = [.95, 1.08, 1.12, .95][i], s = fx * 1.5; const a = [fx * .75, .02, .75 - lag], b = [s * 1.15, .045, a[2] + .068 * l], c = [s * 1.45, .03, b[2] + .058 * l], e = [s * 1.6, -.008, c[2] + .045 * l], g = [s * 1.65, -.04, e[2] + .022];
    let q = cap(x, y, z, a, b, .0098, .008); q = smin(q, cap(x, y, z, b, c, .0085, .0072), .006); q = smin(q, cap(x, y, z, c, e, .0075, .0062), .006); q = smin(q, cap(x, y, z, e, g, .006, .0012), .004); for (const k of [b, c]) q = smin(q, hypot(x - k[0], y - k[1], z - k[2]) - .0105, .007); d = smin(d, q, .01); });
  { const a = [-.03, .01, .69], b = [-.085, .005, .735], c = [-.115, -.012, .785], e = [-.125, -.04, .82]; let q = cap(x, y, z, a, b, .012, .009); q = smin(q, cap(x, y, z, b, c, .009, .007), .006); q = smin(q, cap(x, y, z, c, e, .006, .0012), .004); d = smin(d, q, .012); }
  return d + .0013 * noise(x * 60, y * 60, z * 60) + .0015 * sin(x * 260) * ss(.4, .5, z) * ss(.66, .6, z);
}
function nets(f, lo, hi, h, paint) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [A, B] = n, id = (i, j, k) => i + A * (j + B * k), V = new Float32Array(A * B * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) V[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const cell = new Int32Array(V.length).fill(-1), P = [], N = [], C = [], I = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
    let c = 0, s = [0, 0, 0]; const e = (a, b) => { const va = V[id(i + a[0], j + a[1], k + a[2])], vb = V[id(i + b[0], j + b[1], k + b[2])]; if ((va < 0) === (vb < 0)) return; const t = va / (va - vb); c++; for (let q = 0; q < 3; q++) s[q] += a[q] + (b[q] - a[q]) * t; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e([0, a, b], [1, a, b]); e([a, 0, b], [a, 1, b]); e([a, b, 0], [a, b, 1]); }
    if (!c) continue; const p = [lo[0] + (i + s[0] / c) * h, lo[1] + (j + s[1] / c) * h, lo[2] + (k + s[2] / c) * h], g = h * .5;
    const m = [f(p[0] + g, p[1], p[2]) - f(p[0] - g, p[1], p[2]), f(p[0], p[1] + g, p[2]) - f(p[0], p[1] - g, p[2]), f(p[0], p[1], p[2] + g) - f(p[0], p[1], p[2] - g)], l = hypot(...m) || 1; for (let q = 0; q < 3; q++) m[q] /= l;
    let ao = 0; for (let q = 1; q <= 5; q++) { const r = q * h * 2.2; ao += max(0, r - f(p[0] + m[0] * r, p[1] + m[1] * r, p[2] + m[2] * r)) / r / q; } ao = cl(1 - ao * .62, .03, 1);
    cell[id(i, j, k)] = P.length / 3; P.push(...p); N.push(...m); C.push(...paint(p, m, ao));
  }
  const quad = (a, b, c, d, flip) => { if (min(a, b, c, d) < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) { const v = V[id(i, j, k)] < 0;
    if (v !== V[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !v);
    if (v !== V[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !v);
    if (v !== V[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !v); }
  return { P: new Float32Array(P), N: new Float32Array(N), C: new Float32Array(C), I: new Uint32Array(I) };
}
const skin = (p, ao, s) => { const n = noise(p[0] * 5 * s, p[1] * 5 * s, p[2] * 5 * s), v = 1 - ss(0, .09, abs(noise(p[0] * 7 * s + 9, p[1] * 7 * s, p[2] * 7 * s))); let c = [.60 + n * .05, .63 + n * .04, .60 + n * .05]; c = [mix(c[0], .22, v * .5), mix(c[1], .25, v * .5), mix(c[2], .34, v * .5)]; const a = ao ** 1.5; return [c[0] * a, c[1] * a, c[2] * a]; };
const H = nets(head, [-.52, -1.35, -.62], [.52, .76, .62], .0165, (p, n, ao) => { const c = skin(p, ao, 1), x = abs(p[0]);
  const eye = 1 - ss(.1, .24, hypot((x - .145) * .95, p[1] - .035, (p[2] - .36) * .5)), mouth = 1 - ss(.9, 1.35, hypot(p[0] / .16, (p[1] + .47) / .3, p[2] < .1 ? 0 : 0)) , inM = mouth * ss(-.3, -.2, p[2] + (p[1] < -.72 ? -.2 : 0));
  const tear = (1 - ss(.012, .035, abs(x - .15 - .02 * sin(p[1] * 14 + (p[0] > 0 ? 1 : 3))))) * ss(-.62, -.3, p[1]) * ss(.06, .0, p[1]) * ss(.1, .2, p[2]); const k = max(eye * .93, inM * .9, tear * .85);
  const nk = 1 - .75 * ss(-.8, -1.15, p[1]); if (inM > .4) { const w = 1 - ss(.4, .95, inM); return [.02 * w + .0012, .003 * w + .0004, .004 * w + .0004]; } return [mix(c[0], .022, k) * nk, mix(c[1], .008, k) * nk, mix(c[2], .01, k) * nk]; });
const A = nets(arm, [-.16, -.09, -.05], [.13, .09, .99], .0052, (p, n, ao) => { const c = skin(p, ao, 5), k = ss(.72, .95, p[2]) * .85; return [mix(c[0], .03, k), mix(c[1], .025, k), mix(c[2], .03, k)]; });
const parts = [H, A], head4 = new Uint32Array(parts.flatMap(m => [m.P.length / 3, m.I.length])), out = [Buffer.from(head4.buffer)];
for (const m of parts) { const q = m === H ? 20000 : 30000; out.push(Buffer.from(Int16Array.from(m.P, v => Math.round(v * q)).buffer), Buffer.from(Int16Array.from(m.N, v => Math.round(v * 32000)).buffer), Buffer.from(Uint16Array.from(m.C, v => Math.round(cl(v, 0, 1) * 65535)).buffer)); while (out.reduce((s, b) => s + b.length, 0) % 4) out.push(Buffer.alloc(2)); out.push(Buffer.from(m.I.buffer)); }
fs.writeFileSync(new URL('../public/ghost.bin', import.meta.url), Buffer.concat(out)); console.log('head/arm verts, indices', ...head4);

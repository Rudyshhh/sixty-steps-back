// Builds the whole stepwell out of a few kinds of carved block, each drawn once and repeated many times.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { N, F, RISE, RUN, LAND, W, STEPS, DEEP, FL, SEG, LEN, SHAFT, landX, landY, stepX, stepTop, pillars, COLX, COLZ } from './plan.js'; import { stone, plain, water, quality } from './mats.js'; import { top } from './top.js';
const SH = N * RISE, HW = W / 2, rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const bx = (x, y, z, sx, sy, sz) => new T.BoxGeometry(sx, sy, sz).translate(x, y, z), clean = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal'].includes(k)) n.deleteAttribute(k); return n; }, join = l => mergeGeometries(l.map(clean));
const lathe = (p, n = 8) => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), n);

// one storey of a carved pillar: square foot, eight-sided shaft, ring mouldings, bracket capital
function pillarGeo() { const h = 2.4;
  const l = [bx(0, .09, 0, .50, .18, .50), bx(0, .24, 0, .42, .12, .42), bx(0, .52, 0, .34, .44, .34)];
  l.push(lathe([[.17, .74], [.215, .78], [.215, .84], [.165, .88], [.165, 1.16], [.205, 1.19], [.205, 1.25], [.16, 1.29], [.155, 1.52], [.20, 1.56], [.225, 1.62], [.18, 1.70]], quality.lite ? 10 : 16));
  for (const a of [0, 1, 2, 3]) { const t = a * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); l.push(bx(c * .175, .54, s * .175, .20 - Math.abs(c) * .16, .26, .20 - Math.abs(s) * .16)); }   // niches on the foot
  l.push(bx(0, 1.74, 0, .44, .09, .44)); for (const a of [0, 1, 2, 3]) { const t = a * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); for (let i = 0; i < 4; i++) { const r = .20 + i * .075; l.push(bx(c * r, 1.82 + i * .045, s * r, .10 + Math.abs(s) * .10, .075, .10 + Math.abs(c) * .10)); } }
  l.push(bx(0, (1.98 + h - .26) / 2 + .01, 0, .30, h - .26 - 1.96, .30)); return join(l).scale(1, SH / h, 1);
}
// beam between pillars with a hanging cusp row, unit length along x
const beamGeo = L => { const l = [bx(0, -.13, 0, L, .26, .30), bx(0, -.02, 0, L, .05, .38), bx(0, -.245, 0, L, .035, .34)]; const n = Math.round(L / .17); for (let i = 0; i < n; i++) l.push(new T.ConeGeometry(.052, .10, 4).rotateX(Math.PI).translate(-L / 2 + (i + .5) * L / n, -.305, 0)); return join(l); };
// a band of carving for the walls: lotus lozenges between two fillets. 1 m long
function bandGeo() { const l = [bx(0, .17, 0, 1, .045, .075), bx(0, -.17, 0, 1, .045, .075), bx(0, 0, -.012, 1, .30, .03)]; for (let i = 0; i < 4; i++) { const x = -.375 + i * .25; l.push(new T.CylinderGeometry(.05, .085, .05, 4, 1, true).rotateX(Math.PI / 2).translate(x, 0, .02), new T.ConeGeometry(.05, .05, 4, 1, true).rotateX(Math.PI / 2).translate(x, 0, .065)); for (const s of [-1, 1]) l.push(new T.ConeGeometry(.026, .03, 4, 1, true).rotateX(Math.PI / 2).translate(x + .125, s * .09, .015)); } return join(l); }
// a jharokha: the little carved window with a canopy and a figure's niche, faces +z
function nicheGeo() { const l = [bx(0, -.06, .07, 1.06, .12, .26), bx(0, -.16, .05, .86, .10, .18), bx(0, -.25, .03, .62, .09, .12)];
  for (const s of [-1, 1]) { l.push(bx(s * .40, .44, .11, .12, .88, .12), bx(s * .40, .05, .11, .17, .10, .17), bx(s * .40, .82, .11, .18, .08, .18), bx(s * .28, .42, .035, .05, .80, .05)); }
  l.push(bx(0, .93, .10, 1.06, .12, .26), bx(0, 1.02, .13, 1.22, .05, .34)); for (let i = 0; i < 4; i++) l.push(bx(0, 1.09 + i * .085, .07, .86 - i * .19, .085, .20 - i * .03)); l.push(new T.SphereGeometry(.06, 10, 8).translate(0, 1.47, .06));
  for (let k = -4; k <= 4; k++) { const a = k / 4; l.push(bx(a * .29, .80 - .16 * Math.abs(a) ** 2, .05, .085, .07, .05)); } return join(l); }
const latticeGeo = () => { const l = [bx(0, 0, 0, .04, .84, .05)]; for (let i = -3; i <= 3; i++) { l.push(bx(0, i * .12, 0, .60, .025, .035), bx(i * .09, 0, 0, .025, .84, .035)); } return join(l); };

export function makeWell(o = {}) {
  const G = new T.Group(), r = rnd(7), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), C = new T.Color();
  const body = stone({}), carved = stone({ young: 0xe2ab6c, youngDark: 0xb87a40, old: 0xa7997f, oldDark: 0x6a5f4d, bump: .7 }), painted = stone({ young: 0xe2ab6c, youngDark: 0xb87a40, old: 0xa7997f, oldDark: 0x6a5f4d, bump: .7, paint: .62 });
  const tread = stone({ young: 0xcf9a5c, youngDark: 0xa06a38, old: 0xa29682, oldDark: 0x6d6353, bump: .9 }), sand = stone({ old: 0xc9a774, oldDark: 0xa27d4c, young: 0xc9a774, youngDark: 0xa27d4c, age: 1, bump: 1.4, field: 1 });
  // many copies of one block. Long lists are cut into sections along the stair, so that what is behind you or far below is skipped, and near things are drawn first
  const inst = (geo, mat, list, { cast = true, recv = true } = {}) => { const cut = list.length > 24 ? SEG : 1e9, bins = new Map(); for (const e of list) { const k = Math.floor(e[0] / cut); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(e); }
    for (const l of bins.values()) { const c = new T.Vector3(); l.forEach(e => c.add(new T.Vector3(e[0], e[1], e[2]))); c.divideScalar(l.length); const m = new T.InstancedMesh(geo, mat, l.length); m.position.copy(c); l.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0, t = 1], i) => { Q.setFromEuler(E.set(0, ry, rz)); M.compose(new T.Vector3(x - c.x, y - c.y, z - c.z), Q, new T.Vector3(sx, sy, sz)); m.setMatrixAt(i, M); m.setColorAt(i, C.setScalar(t)); }); m.castShadow = cast; m.receiveShadow = recv; m.computeBoundingSphere(); m.matrixAutoUpdate = false; m.updateMatrix(); G.add(m); } };
  const cube = new T.BoxGeometry(1, 1, 1), tint = k => 1 - k / 2 + r() * k;
  // 1. steps: each tread laid from worn stones of different widths, with a thin nosing
  const T1 = [], nose = []; for (let i = 0; i < STEPS; i++) { const x = stepX(i), y = stepTop(i); let z = -HW; while (z < HW - .01) { let w = .55 + r() * .6; if (HW - z - w < .4) w = HW - z; T1.push([x + RUN / 2, y - .16 + (r() - .5) * .008, z + w / 2, RUN + .012, .32, w - .008, 0, 0, tint(.26)]); z += w; } nose.push([x + .012, y - .022, 0, .035, .04, W]); }
  // landings and the floor of the shaft, paved
  for (let k = 0; k < F; k++) for (let x = 0; x < LAND - .01; x += LAND / 5) for (let z = -HW; z < HW - .01; z += W / 6) T1.push([landX(k) + x + LAND / 10, landY(k) - .16, z + W / 12, LAND / 5 - .01, .32, W / 6 - .01, 0, 0, tint(.26)]);
  for (let x = -6; x < -.01; x += .75) for (let z = -HW - 3; z < HW + 3 - .01; z += .74) T1.push([x + .375, -.06 + (r() - .5) * .012, z + .37, .74, .12, .73, 0, 0, tint(.34)]);
  inst(cube, tread, T1); inst(cube, carved, nose, { cast: false });
  // 2. side walls: courses of big blocks from the ground down past the steps
  const wall = [], courses = Math.ceil((DEEP + 1.2) / .60); for (const s of [-1, 1]) for (let c = 0; c < courses; c++) { const y = -c * .60 - .30; let x = -.2 - (c % 2) * .5; while (x < LEN) { const w = .95 + r() * .75, fl = x < 0 ? 0 : -((x + w) / SEG) * SH; if (y > fl - 1.6) wall.push([x + w / 2, y, s * (HW + .25 + r() * .014), w - .010, .592, .5, 0, 0, tint(.34)]); x += w; } }
  inst(cube, body, wall, { cast: false });
  // 3. pillars, beams, and the floors they hold up. Storey s hangs over landing k
  inst(pillarGeo(), painted, pillars.map(([x, z, y]) => [x, y, z, 1, 1, 1, 0, 0, tint(.10)]));
  const bxL = COLX[1] - COLX[0], bX = [], bZ = [], bZw = [], slab = [], par = [], kn = []; for (let k = 0; k < F; k++) for (let s = 0; s <= k; s++) { const y = landY(k) + (s + 1) * SH, x0 = landX(k), top = s === k;
    for (const z of COLZ) for (const g of [-1, 1]) bX.push([x0 + LAND / 2, y - .02, g * z]); for (const cx of COLX) { bZ.push([x0 + cx, y - .02, 0, 1, 1, 1, Math.PI / 2]); for (const g of [-1, 1]) bZw.push([x0 + cx, y - .02, g * (COLZ[0] + COLZ[1]) / 2, 1, 1, 1, Math.PI / 2]); }
    slab.push([x0 + LAND / 2, y + .07, 0, LAND + .34, .14, W]); par.push([x0 - .14, y + .04, 0, .10, .09, W]); par.push([x0 + LAND + .14, y + .04, 0, .10, .09, W]);
    for (const e of [0, 1]) { const x = x0 + e * LAND + (e ? .02 : -.02); if (!top) { par.push([x, y + .50, 0, .16, .62, W]); par.push([x, y + .83, 0, .26, .07, W]); for (let z = -HW + .2; z < HW; z += .4) kn.push([x + (e ? .09 : -.09), y + .50, z]); } } }
  inst(beamGeo(bxL), carved, bX); inst(beamGeo(COLZ[0] * 2), carved, bZ); inst(beamGeo(COLZ[1] - COLZ[0]), carved, bZw); inst(cube, body, slab); inst(cube, carved, par); inst(new T.CylinderGeometry(.10, .14, .05, 4).rotateZ(Math.PI / 2), carved, kn, { cast: false });
  // 4. carved bands that step down with the stair, and windows with canopies
  const bands = [], niches = [], latt = []; for (const s of [-1, 1]) { const ry = s > 0 ? Math.PI : 0, zz = s * (HW - .03); for (let k = 0; k < F; k++) for (let lv = 0; lv <= k; lv++) { const y = landY(k) + lv * SH + SH; for (let x = 0; x < LAND; x++) bands.push([landX(k) + x * (LAND / 4) * 1.02 + .5, y - .78, zz, LAND / 4, 1, 1, ry]); }
    for (let k = 0; k < F; k++) for (let lv = 0; lv <= k; lv++) { const xc = landX(k) - FL / 2, y = landY(k) + SH * (lv + .5) + .62 + (lv ? -.2 : .5); if (y + 1.3 < .2) { niches.push([xc, y, zz, 1, 1, 1, ry]); latt.push([xc, y + .42, zz + s * .015, 1, 1, 1, ry]); } } }
  inst(bandGeo(), carved, bands, { cast: false }); inst(nicheGeo(), painted, niches); inst(latticeGeo(), carved, latt, { cast: false }); inst(cube, plain(0x140d08), latt.map(([x, y, z, , , , ry]) => [x, y, z + Math.sign(z) * .035, .62, .86, .02]), { cast: false });
  // 5. the well shaft at the far end: a drum of stone, open to the sky, with ring galleries
  const ring = [], rb = [], rp = [], R = SHAFT.r, sx = SHAFT.x, na = 44; const gap = a => Math.cos(a) < -.80;  // the side that opens to the stair
  for (let c = 0; c < Math.ceil((DEEP + 2.4) / .6); c++) { const y = -c * .6 - .30; for (let i = 0; i < na; i++) { const a = (i + (c % 2) * .5) / na * Math.PI * 2; if (gap(a)) continue; ring.push([sx + Math.cos(a) * (R + .25), y, Math.sin(a) * (R + .25), .5, .592, Math.PI * 2 * (R + .25) / na - .010, -a, 0, tint(.34)]); } }
  for (let l = 0; l <= F; l++) { const y = -l * SH; for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2; if (gap(a)) continue; rb.push([sx + Math.cos(a) * (R - .02), y - .30, Math.sin(a) * (R - .02), Math.PI * 2 * R / na + .02, 1, 1, -a - Math.PI / 2]); rp.push([sx + Math.cos(a) * (R - .12), y - .02, Math.sin(a) * (R - .12), .42, .10, Math.PI * 2 * R / na + .01, -a]); if (i % 4 === 2 && l < F) { const b = -a - Math.PI / 2; niches.length && shaftN.push([sx + Math.cos(a) * (R + .0), y - 2.15, Math.sin(a) * (R + .0), .9, .9, .9, b]); } } }
  inst(cube, body, ring, { cast: true }); inst(bandGeo(), carved, rb, { cast: false }); inst(cube, carved, rp); inst(nicheGeo(), painted, shaftN, { cast: false }); inst(cube, plain(0x140d08), shaftN.map(([x, y, z, , , , b]) => [x - Math.sin(b) * .0 + (x - sx) * .004, y + .40, z * 1.004, .54, .76, .05, b]), { cast: false });
  // walls joining the last landing to the drum, and the floor below the water
  for (const s of [-1, 1]) inst(cube, body, Array.from({ length: courses }, (_, c) => [LEN + .55, -c * .6 - .30, s * (HW + .25), 1.5, .592, .5, 0, 0, tint(.12)]), { cast: false });
  inst(cube, tread, [[SHAFT.x - .6, -DEEP - 1.4, 0, SHAFT.r * 2 + 4, .2, SHAFT.r * 2 + 2]], { cast: false });
  const lip = []; for (let i = 0; i < 4; i++) lip.push([LEN + .20 + i * .36, -DEEP - .12 - i * .22 - .4, 0, .38, .8, W]); inst(cube, tread, lip);
  // 6. the ground above, the parapet, the small pavilions on the rim
  const gnd = (x0, x1, z0, z1) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0, 30, 30).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.min(1, Math.max(0, (Math.max(-x - 6, Math.abs(z) - HW - 1, x - SHAFT.x - R - 1)) / 12)); p.setY(i, -.03 + e * (.35 * Math.sin(x * .21 + z * .13) + .22 * Math.sin(z * .33 - x * .09))); } g.computeVertexNormals(); const m = new T.Mesh(g, sand); m.receiveShadow = true; G.add(m); };
  gnd(-70, -6, -70, 70); for (const s of [-1, 1]) { const a = HW + .5; s > 0 ? gnd(-6, LEN + 1.2, a, 70) : gnd(-6, LEN + 1.2, -70, -a); s > 0 ? gnd(LEN + 1.2, SHAFT.x + R + .5, R + .5, 70) : gnd(LEN + 1.2, SHAFT.x + R + .5, -70, -R - .5); } gnd(SHAFT.x + R + .5, 110, -70, 70);
  for (const s of [-1, 1]) for (const q of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(R + .5, 0); sh.absarc(0, 0, R + .5, 0, Math.PI / 2); }   // corners are covered by the kerb below
  const kerb = []; for (const s of [-1, 1]) { kerb.push([LEN / 2, .26, s * (HW + .26), LEN + .4, .52, .42]); kerb.push([LEN / 2, .56, s * (HW + .26), LEN + .5, .08, .54]); for (let x = .5; x < LEN; x += .8) kerb.push([x, .68, s * (HW + .26), .26, .18, .30]); } for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2; if (gap(a)) continue; const L = Math.PI * 2 * (R + .3) / na; kerb.push([sx + Math.cos(a) * (R + .3), .30, Math.sin(a) * (R + .3), .46, .62, L, -a]); kerb.push([sx + Math.cos(a) * (R + .3), .64, Math.sin(a) * (R + .3), .58, .08, L + .03, -a]); if (i % 2) kerb.push([sx + Math.cos(a) * (R + .3), .76, Math.sin(a) * (R + .3), .28, .18, .24, -a]); } inst(cube, carved, kerb);
  const cor = new T.Shape(); cor.moveTo(LEN + 1.1, -R - .6); cor.lineTo(sx + R + .6, -R - .6); cor.lineTo(sx + R + .6, R + .6); cor.lineTo(LEN + 1.1, R + .6); cor.closePath(); const hole = new T.Path(); hole.absarc(sx, 0, R + .3, 0, Math.PI * 2); cor.holes.push(hole); { const g = new T.ShapeGeometry(cor, 40).rotateX(Math.PI / 2); g.translate(0, -.02, 0); const m = new T.Mesh(g, sand); m.material.side = T.DoubleSide; m.receiveShadow = true; G.add(m); }
  // two chhatris at the mouth: four pillars and a dome
  const dome = lathe([[.0, 1.02], [.05, .98], [.05, .86], [.11, .80], [.42, .70], [.74, .46], [.92, .16], [.98, 0], [1.12, -.04], [1.12, -.12], [0, -.12]], 28), dm = [], cp = [], cs = []; for (const s of [-1, 1]) { const x = -1.35, z = s * (HW + .75); dm.push([x, SH + .30, z]); for (const a of [-1, 1]) for (const b of [-1, 1]) cp.push([x + a * .66, 0, z + b * .66, .78, 1, .78]); cs.push([x, SH + .09, z, 1.86, .18, 1.86], [x, -.0, z, 2.0, .16, 2.0]); } inst(dome, carved, dm); inst(pillarGeo(), painted, cp); inst(cube, body, cs);
  inst(cube, tread, [[-3, -.22, 0, 6.2, .2, 11.6]], { cast: false }); inst(cube, carved, [-1, 1].flatMap(s => [[LEN + .62, -DEEP / 2 - .6, s * (HW + .40), .9, DEEP + 1.4, .62], [LEN + .12, -DEEP / 2 - .6, s * (HW + .06), .62, DEEP + 1.4, .62], [LEN + .12, -.10, s * (HW + .06), .78, .12, .78]]), { cast: false });
  // earth behind the stones, so that no sun leaks through the joints
  const earth = plain(0x2c1d12); { const l = []; for (const s of [-1, 1]) l.push([LEN / 2 + .4, -DEEP / 2 - .8, s * (HW + .25 + .35), LEN + 1.6, DEEP + 1.5, .22]); for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2; if (Math.cos(a) < -.66) continue; l.push([sx + Math.cos(a) * (R + .62), -DEEP / 2 - .8, Math.sin(a) * (R + .62), .22, DEEP + 1.5, Math.PI * 2 * (R + .7) / na + .04, -a]); } inst(cube, earth, l); }
  // roofs: small stepped pyramids over the landings
  const rf = [], fin = []; for (let k = 0; k < F; k++) { const xc = landX(k) + LAND / 2, y = .16, n = k === F - 1 ? 7 : 5; for (let i = 0; i < n; i++) { const q = 1 - i / n; rf.push([xc, y + .11 + i * .22, 0, (LAND - .5) * q + .25, .22, (W - 1.3) * q + .3]); rf.push([xc, y + .205 + i * .22, 0, (LAND - .5) * q + .36, .05, (W - 1.3) * q + .42]); } fin.push([xc, y + n * .22, 0]); } inst(cube, body, rf); inst(lathe([[.20, 0], [.24, .06], [.14, .12], [.17, .2], [.2, .28], [.13, .37], [.04, .42], [.06, .48], [0, .62]], 16), carved, fin);
  const grass = top(G, stone, inst, plain);
  // 7. water
  const wm = water(), wg = new T.CircleGeometry(R + .1, 64).rotateX(-Math.PI / 2).translate(sx, 0, 0), pool = new T.Group(); const flood = new T.PlaneGeometry(LEN + 1, W).rotateX(-Math.PI / 2).translate((LEN + 1) / 2 - 1, 0, 0);
  const A = new T.Mesh(wg, wm), B = new T.Mesh(flood, wm); pool.add(A, B); B.visible = false; G.add(pool); pool.position.y = -DEEP - .10;
  return { G, grass, pool, flood: B, wm, mats: { body, carved, painted, tread, sand }, stones: T1.length + wall.length + ring.length };
}
const shaftN = [];

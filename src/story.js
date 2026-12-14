// What happens at each landing, who is there, and how the well comes back to life.
import * as T from 'three'; import { F, FL, LEN, DEEP, landX, landY, smoothY, SHAFT } from './plan.js'; import { time } from './mats.js'; import { person, living } from './people.js'; import { stands, lampAt, flame, years } from './things.js';
export const TEXT = {
  start: ['2026', 'Nobody has drawn water here for a long time. Take the lamp down. Every step is fifteen years back.'],
  0: ['1801', 'In the years ahead, British officials will call wells like this unclean, and put in pipes and pumps. People will stop coming down.'],
  1: ['1576', 'Caravans rest here on the trade road. At Adalaj, Queen Rudabai’s well is not yet eighty years old. Its stone says it cost 500,111 coins.'],
  2: ['1351', 'Women come down for water. It is cooler here than in the sun, so they stay to talk, and to pray.'],
  3: ['1126', 'The stone is new. The paint is fresh. Take the pot, and fill it.'],
  fill: ['', 'Now pour it on the step.'],
  pour: ['', 'Walk back up. This time, people looked after it.'],
  end: ['2026', 'Look back. India still has thousands of stepwells. Some have been restored, and give water again.'],
};
// a person walking to and fro on the stair, or staying on a landing. Gives x, z, direction, bob
const walk = (a, b, z, ph, v = .5) => t => { const L = b - a, T_ = L / v + 1.6, q = (t + ph) % (2 * T_), back = q > T_, u = Math.min(1, (back ? q - T_ : q) * v / L), s = back ? 1 - u : u, x = a + L * s, k = Math.min(1, (back ? q - T_ : q) / .8); return [x, z, (back ? 0 : Math.PI) + k * Math.PI, Math.abs(Math.sin(x * 5.2)) * .022 * (u < 1 ? 1 : 0)]; };
const stay = (x, z, ry, sway = 0) => t => [x, z, ry + Math.sin(t * .5 + x) * sway, 0];
const X = landX, CAST = [
  [0, 'sitting', null, stay(X(0) + 2.9, -1.5, 2.7, .05)], [0, 'man', {}, walk(X(0) + .2, X(0) + FL + 2.5, -.45, 9, .42)],
  [1, 'man', {}, walk(X(0) + 1.0, X(1) + 2.9, .45, 2)], [1, 'sitting', null, stay(X(1) + 2.6, 1.55, 3.6, .05)], [1, 'man', { staff: 1, bundle: 0 }, stay(X(1) + 2.95, -1.5, 2.8, .08)], [1, 'woman', { pots: 0, arm: 0 }, stay(X(1) + 2.45, -.15, 3.0, .06)], [1, 'shade', null, stay(X(1) + 2.95, .05, 3.0, .03)], [1, 'man', { bundle: 1, staff: 0 }, walk(X(0) + 2, X(1) + 1.2, -.55, 14)],
  [2, 'woman', { pots: 2 }, walk(X(1) + 1.4, X(2) + 2.6, .5, 1)], [2, 'woman', { pots: 1 }, walk(X(1) + 1.8, X(2) + 2.2, -.55, 11, .46)], [2, 'sitting', null, stay(X(2) + 2.7, 1.5, 3.7, .06)], [2, 'sitting', null, stay(X(2) + 2.75, .62, 2.1, .06)], [2, 'child', null, stay(X(2) + 2.1, -.2, 3.3, .2)], [2, 'woman', { pots: 2 }, walk(X(1) + 2.6, X(2) + 1.6, .05, 19, .44)],
  [3, 'carver', null, stay(X(3) + .62, -1.5, .8, .05)], [3, 'woman', { pots: 2 }, walk(X(2) + 1.2, X(3) + 2.9, -.45, 4)], [3, 'carver', null, stay(X(3) + 2.35, 1.45, .6, .05)], [3, 'sitting', null, stay(X(3) + .55, 1.95, -.5, .04)],
  [4, 'child', {}, stay(-1.9, .9, 1.1, .25), [0xd8a51e, 0xc4452a, 0xe0632a]], [4, 'woman', { pots: 2 }, walk(-3.8, X(0) + 1.5, -.5, 3), [0xa8231c, 0x2f5d3a, 0xd9901a]], [4, 'man', { staff: 1, bundle: 0 }, stay(-2.7, 1.9, .35, .06), [0xe9dfc9, 0xe9dfc9, 0xc2321f]], [4, 'woman', { pots: 1 }, walk(-2.9, X(0) + 2.4, .5, 12), [0x1f3f86, 0xc77a1a, 0x2a9aa0]], [4, 'woman', { pots: 0, arm: 0 }, stay(-1.7, -2.3, .5, .08), [0x7a1f5c, 0xd9b04a, 0xb8327a]], [4, 'child', {}, walk(-3.5, 2.5, .1, 6, .8), [0x2b7f78, 0xe0b040, 0xd8466a]],
];
export function makeStory(st, font) {
  const G = new T.Group(); st.scene.add(G); stands(G); years(G, font);
  const dishG = new T.LatheGeometry([[0, 0], [.05, .005], [.085, .035], [.078, .037], [.05, .018], [0, .014]].map(a => new T.Vector2(...a)), 24), dishM = new T.MeshStandardMaterial({ color: 0xb5623a, roughness: .9 });
  const lamps = Array.from({ length: F }, (_, k) => { const p = lampAt(k), f = flame(1.5); f.position.set(p[0], p[1] + .93, p[2]); f.visible = false; G.add(f); const d = new T.Mesh(dishG, dishM); d.position.set(p[0], p[1] + .90, p[2]); G.add(d); return { f, p: new T.Vector3(p[0], p[1] + .97, p[2]), on: 0, want: 0 }; });
  // rows of little lamps on the landings and on the water, lit as the well wakes
  const small = []; for (let k = 0; k < F; k++) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) small.push([X(k) + .5 + i * .8, landY(k) + .04, s * 2.42]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2, r = 1.2 + (i % 4) * .7; small.push([SHAFT.x + Math.cos(a) * r, -DEEP, Math.sin(a) * r]); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(small.flat(), 3)); const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: time.uT, uHeal: time.uHeal, uPx: { value: 900 } },
    vertexShader: 'uniform float uT,uHeal,uPx;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position+vec3(0.,.04,0.),1.);a=smoothstep(0.,.6,uHeal-position.y)*(.8+.2*sin(uT*13.+position.x*9.));gl_Position=projectionMatrix*m;gl_PointSize=uPx*.16/-m.z;}',
    fragmentShader: 'varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float c=smoothstep(.10,.0,length(q*vec2(1.,.5)));gl_FragColor=vec4((vec3(1.,.50,.14)*pow(max(0.,1.-d*2.),3.)*.8+vec3(1.,.85,.5)*c)*a,1.);\n#include <colorspace_fragment>\n}' }); const sp = new T.Points(sg, sm); sp.frustumCulled = false; G.add(sp);
  const people = CAST.map(([k, kind, opt, at, dye]) => { const g = dye ? living(kind, opt, dye) : person(kind, opt || undefined); G.add(g); return { k, g, at, on: 0 }; });
  const S = { G, lamps, people, sp, healed: -99, water: -DEEP - .10, waterT: -DEEP - .10,
    light(k) { lamps[k].want = 1; }, show(k) { return k < F ? lamps[k].want : S.healed > .35 ? 1 : 0; },
    update(dt, t, snap = 0) { time.uT.value = t; const e = r => snap ? 1 : 1 - Math.exp(-r * dt);
      lamps.forEach((l, i) => { l.on += (l.want - l.on) * e(2.2); l.f.visible = l.on > .02; l.f.scale.setScalar(1.5 * l.on); l.f.userData.m.material.uniforms.uT.value = t + i; time.uL.value[i].set(l.p.x, l.p.y + .1, l.p.z, l.on * (1.7 + .2 * Math.sin(t * 9 + i * 2) + .12 * Math.sin(t * 23 + i))); });
      S.water += (S.waterT - S.water) * e(.6); time.uHeal.value = S.healed; { const g = Math.min(1, Math.max(0, S.healed / 5)); st.well.grass?.color.setRGB(.58 - .40 * g, .37 - .06 * g, .11 - .06 * g); } time.uWater.value = S.water; st.well.pool.position.y = S.water; st.well.flood.visible = S.water > -DEEP - .05; { const p = sg.attributes.position; for (let i = F * 8; i < small.length; i++) p.setY(i, S.water + .01 + .01 * Math.sin(t + i)); p.needsUpdate = true; }
      for (const p of people) { const [x, z, ry, b] = p.at(t), w = S.show(p.k) && smoothY(x) > S.water - .02 ? 1 : 0; p.on += (w - p.on) * e(1.1); p.g.visible = p.on > .01; if (p.g.visible) { p.g.position.set(x, smoothY(x) + b, z); p.g.rotation.y = -ry; p.g.userData.u.uOn.value = p.on; } } },
    // the lamp in your hand and the two nearest others, for the light version
    pick(p) { const L = time.uL.value, M = time.uM.value, d = i => (L[i].x - p.x) ** 2 + (L[i].y - p.y) ** 2, o = lamps.map((_, i) => i).sort((a, b) => d(a) - d(b)); M[0].copy(L[6]); M[1].copy(L[o[0]]); M[2].copy(L[o[1]]); },
    px(h, fov) { const v = h / (2 * Math.tan(fov * Math.PI / 360)); sm.uniforms.uPx.value = v; people.forEach(p => { p.g.userData.u.uPx.value = v * 1.1; }); } };
  return S;
}

// The well as numbers. x runs down into the earth, y is up, z is across. Metres.
export const N = 15, F = 4, RISE = .2, RUN = .33, LAND = 3.4, W = 5.2, STEPS = N * F, DEEP = STEPS * RISE, YEARS = 15, NOW = 2026;
export const FL = N * RUN, SEG = FL + LAND, LEN = F * SEG, SHAFT = { x: LEN + 3.6, r: 4.3 };
export const landX = k => k * SEG + FL;            // where landing k (0-based) begins
export const landY = k => -(k + 1) * N * RISE;
export const stepTop = i => -(i + 1) * RISE;       // the top of step i, 0..59
export const stepX = i => Math.floor(i / N) * SEG + (i % N) * RUN;
export function groundY(x) { if (x <= 0) return 0; if (x >= LEN) return -DEEP; const k = Math.floor(x / SEG), u = x - k * SEG; return u >= FL ? landY(k) : -(k * N + Math.min(N, Math.floor(u / RUN) + 1)) * RISE; }
export function smoothY(x) { if (x <= 0) return 0; if (x >= LEN) return -DEEP; const k = Math.floor(x / SEG), u = x - k * SEG; return u >= FL ? landY(k) : -(k * N + u / RUN) * RISE; }
export const yearAt = y => Math.round(NOW + Math.min(0, Math.max(-DEEP, y)) / RISE * YEARS);
// pillars: [x, z, storey bottom y, height]
export const COLX = [.35, LAND - .35], COLZ = [.95, 2.15];
export const pillars = []; for (let k = 0; k < F; k++) for (let s = 0; s <= k; s++) for (const cx of COLX) for (const z of COLZ) for (const g of [-1, 1]) pillars.push([landX(k) + cx, g * z, landY(k) + s * N * RISE, N * RISE]);

/* Independent checks for the winter stretch of the programme (1 Dec 2026 – 10 Jan 2027): the answer of every puzzle is recomputed
   by a different route, and every algorithm problem is compared with a brute force on small random inputs. */

const N = 400_000;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export const winterMc: Record<string, () => number> = {
  'cask-quaternary': () => { let n = 0; while (5 ** n < 1000) n++; return n; },
  'trailing-zeros-2026': () => { let f = 1n; for (let i = 2n; i <= 2026n; i++) f *= i; const s = f.toString(); return s.length - s.replace(/0+$/, '').length; },
  'three-eggs': () => { const k = (e: number, d: number): number => (e === 0 || d === 0 ? 0 : k(e - 1, d - 1) + k(e, d - 1) + 1); let d = 0; while (k(3, d) < 100) d++; return d; },
  'nim-winning-moves': () => { const h = [12, 21, 30, 17]; let c = 0; for (let i = 0; i < 4; i++) for (let t = 0; t < h[i]; t++) if (h.reduce((x, v, j) => x ^ (j === i ? t : v), 0) === 0) c++; return c; },
  'divisors-of-factorial': () => { const f = 3628800; let c = 0; for (let i = 1; i <= f; i++) if (f % i === 0) c++; return c; },
  'expected-max-dice': () => { let s = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) s += Math.max(a, b); return s / 36; },
  'coupon-eight-sided': () => { const E = new Array<number>(9).fill(0); for (let k = 7; k >= 0; k--) E[k] = (1 + ((8 - k) / 8) * E[k + 1]) / (1 - k / 8); return E[0]; },
  'coprime-to-thirty': () => { let c = 0; for (let i = 1; i <= 1000; i++) if (gcd(i, 30) === 1) c++; return c; },
  'sum-of-gcds': () => { let s = 0; for (let k = 1; k <= 100; k++) s += gcd(k, 100); return s; },
  'th-before-hh': () => { // probability that TH is seen before HH, by dynamic programming over the last toss
    let p: Record<string, number> = { '': 1 }, th = 0;
    for (let n = 0; n < 60; n++) { const q: Record<string, number> = {}; for (const [last, pr] of Object.entries(p)) for (const t of 'HT') { const pair = last + t; if (pair === 'TH') th += pr / 2; else if (pair === 'HH') continue; else q[t] = (q[t] ?? 0) + pr / 2; } p = q; }
    return th; },
  'biased-hh': () => { const pr = 0.6; let e0 = 0, e1 = 0; for (let i = 0; i < 5000; i++) { const n0 = 1 + pr * e1 + (1 - pr) * e0, n1 = 1 + (1 - pr) * e0; e0 = n0; e1 = n1; } return e0; },
  'parenthesize-eight': () => { const b = [0, 1]; for (let n = 2; n <= 8; n++) { let s = 0; for (let k = 1; k < n; k++) s += b[k] * b[n - k]; b.push(s); } return b[8]; },
  'binomial-mod-seven': () => { let c = 1n; for (let i = 1n; i <= 50n; i++) c = (c * (100n - i + 1n)) / i; return Number(c % 7n); },
  'bishops-eight': () => { // bishops are independent iff they use distinct diagonals of both directions: a maximum bipartite matching
    const diagOf: number[] = [], antiOf: number[] = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { diagOf.push(r - c + 7); antiOf.push(r + c); }
    const adj: number[][] = Array.from({ length: 15 }, () => []); diagOf.forEach((d, i) => adj[d].push(antiOf[i]));
    const matchR = new Array<number>(15).fill(-1); const tryK = (u: number, seen: boolean[]): boolean => { for (const v of adj[u]) { if (seen[v]) continue; seen[v] = true; if (matchR[v] < 0 || tryK(matchR[v], seen)) { matchR[v] = u; return true; } } return false; };
    let m = 0; for (let u = 0; u < 15; u++) if (tryK(u, new Array<boolean>(15).fill(false))) m++; return m; },
  'distinct-faces': () => { let tot = 0; for (let m = 0; m < 6 ** 6; m++) { let x = m; const seen = new Set<number>(); for (let i = 0; i < 6; i++) { seen.add(x % 6); x = Math.floor(x / 6); } tot += seen.size; } return tot / 6 ** 6; },
  'divisibility-chain': () => { const best = new Array<number>(101).fill(1); for (let i = 1; i <= 100; i++) for (let j = 2 * i; j <= 100; j += i) best[j] = Math.max(best[j], best[i] + 1); return Math.max(...best); },
  'quicksort-five': () => { // exact average over the 120 orders and every pivot choice, by explicit recursion on the values
    const exp = (a: number[]): number => { if (a.length <= 1) return 0; let t = 0; for (const p of a) t += a.length - 1 + exp(a.filter((x) => x < p)) + exp(a.filter((x) => x > p)); return t / a.length; };
    return exp([1, 2, 3, 4, 5]); },
  'stick-fifth': () => { let c = 0; for (let i = 0; i < N; i++) { const a = Math.random(), b = Math.random(), x = Math.min(a, b), y = Math.max(a, b); if (x >= 0.2 && y - x >= 0.2 && 1 - y >= 0.2) c++; } return c / N; },
  'josephus-every-third': () => { const q = Array.from({ length: 41 }, (_, i) => i + 1); let idx = 0; while (q.length > 1) { idx = (idx + 2) % q.length; q.splice(idx, 1); } return q[0]; },
  'cover-time-cycle': () => { // exact expected cover time of the 10-cycle by value iteration over (visited set, position)
    const n = 10, full = (1 << n) - 1; const E = Array.from({ length: 1 << n }, () => new Array<number>(n).fill(0));
    for (let it = 0; it < 4000; it++) for (let m = full - 1; m > 0; m--) for (let p = 0; p < n; p++) if (m >> p & 1) { const l = (p + n - 1) % n, r = (p + 1) % n; E[m][p] = 1 + 0.5 * E[m | 1 << l][l] + 0.5 * E[m | 1 << r][r]; }
    const v = E[1][0]; return Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v; },
  'digit-sum-power-of-two': () => (2n ** 1000n).toString().split('').reduce((a, b) => a + Number(b), 0),
  'lattice-points-circle': () => { let c = 0; for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) if (x * x + y * y <= 100) c++; return c; },
  'hanoi-four-pegs': () => { // breadth-first search over the 4^8 positions (peg of every disk, disk 0 the smallest)
    const D = 8, P = 4, start = 0; let goal = 0; for (let d = 0; d < D; d++) goal += (P - 1) * P ** d;
    const dist = new Int16Array(P ** D).fill(-1); dist[start] = 0; let frontier = [start];
    const peg = (s: number, d: number) => Math.floor(s / P ** d) % P;
    while (frontier.length && dist[goal] < 0) { const next: number[] = []; for (const s of frontier) { const top = new Array<number>(P).fill(-1); for (let d = D - 1; d >= 0; d--) top[peg(s, d)] = d;
      for (let a = 0; a < P; a++) { const d = top[a]; if (d < 0) continue; for (let b = 0; b < P; b++) if (b !== a && (top[b] < 0 || top[b] > d)) { const t = s + (b - a) * P ** d; if (dist[t] < 0) { dist[t] = dist[s] + 1; next.push(t); } } } } frontier = next; }
    return dist[goal]; },
  'no-three-zeros': () => { let c = 0; for (let m = 0; m < 1 << 12; m++) if (!/000/.test(m.toString(2).padStart(12, '0'))) c++; return c; },
  'bounded-solutions': () => { let c = 0; for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) for (let d = 0; d <= 8; d++) { const e = 20 - a - b - d; if (e >= 0 && e <= 8) c++; } return c; },
  'adjacent-swaps': () => { const a = [6, 2, 9, 4, 8, 1, 7, 3, 5]; let swaps = 0; for (let i = 0; i < a.length; i++) for (let j = 0; j + 1 < a.length - i; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; } return swaps; },
  'fixed-points-second-moment': () => { // exhaustive over the permutations of 7 (the value is the same for every n >= 2)
    let tot = 0, cnt = 0; const rec = (cur: number[], rest: number[]) => { if (!rest.length) { const x = cur.filter((v, i) => v === i).length; tot += x * x; cnt++; return; } rest.forEach((v, i) => rec([...cur, v], rest.filter((_, k) => k !== i))); };
    rec([], Array.from({ length: 7 }, (_, i) => i)); return tot / cnt; },
  'envelopes-three-correct': () => { let c = 0; const rec = (cur: number[], rest: number[]) => { if (!rest.length) { if (cur.filter((v, i) => v === i).length === 3) c++; return; } rest.forEach((v, i) => rec([...cur, v], rest.filter((_, k) => k !== i))); }; rec([], Array.from({ length: 8 }, (_, i) => i)); return c; },
  'draws-to-exceed-one': () => { let s = 0; for (let i = 0; i < N; i++) { let t = 0, n = 0; while (t <= 1) { t += Math.random(); n++; } s += n; } return s / N; },
  // Reinforcement learning and contest essentials
  'cycle-policy-evaluation': () => { let v = [0, 0, 0]; const rw = [1, 2, 4]; for (let it = 0; it < 200; it++) v = v.map((_, i) => rw[i] + 0.5 * v[(i + 1) % 3]); return v[0]; },
  'greedy-lock-in': () => { const pA = 0.75, pB = 0.5; let pick = 0; for (const a of [0, 1]) for (const b of [0, 1]) { const pr = (a ? pA : 1 - pA) * (b ? pB : 1 - pB); pick += pr * (b > a ? 1 : b === a ? 0.5 : 0); } return pick; },
  'average-reward-chain': () => { const P = [[0, 1, 0], [0.5, 0, 0.5], [1, 0, 0]], r = [3, 1, 6]; let pi = [1 / 3, 1 / 3, 1 / 3]; for (let it = 0; it < 5000; it++) { const n = [0, 0, 0]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) n[b] += pi[a] * P[a][b]; pi = n; } return pi.reduce((t, x, i) => t + x * r[i], 0); },
  'gae-constant-errors': () => { let s = 0, f = 1; for (let k = 0; k < 2000; k++) { s += f; f *= 0.9 * 0.8; } return s; },
  'dash-or-walk': () => { const E = new Array<number>(11).fill(0); for (let sweep = 0; sweep < 2000; sweep++) for (let d = 1; d <= 10; d++) E[d] = Math.min(1 + E[d - 1], 1 + (2 / 3) * E[Math.max(d - 2, 0)] + (1 / 3) * E[d]); return E[10]; },
  'last-two-digits-power': () => { let r = 1; for (let i = 0; i < 2026; i++) r = (r * 7) % 100; return r; },
  'lattice-triangle-interior': () => { const P = [[0, 0], [9, 4], [4, 11]]; const cr = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let c = 0; for (let x = 0; x <= 12; x++) for (let y = 0; y <= 12; y++) { const q = [x, y]; if (cr(P[0], P[1], q) > 0 && cr(P[1], P[2], q) > 0 && cr(P[2], P[0], q) > 0) c++; } return c; },
  'spanning-trees-grid': () => { // Kirchhoff: determinant of the Laplacian with one row and column removed
    const n = 9, L = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (const [a, b] of [[0, 1], [1, 0]]) { const x = i + a, y = j + b; if (x < 3 && y < 3) { const u = i * 3 + j, v = x * 3 + y; L[u][u]++; L[v][v]++; L[u][v]--; L[v][u]--; } }
    const M = L.slice(1).map((row) => row.slice(1)); let det = 1; const m = M.length;
    for (let i = 0; i < m; i++) { let p = i; for (let q = i; q < m; q++) if (Math.abs(M[q][i]) > Math.abs(M[p][i])) p = q; if (p !== i) { [M[p], M[i]] = [M[i], M[p]]; det = -det; } det *= M[i][i]; for (let q = i + 1; q < m; q++) { const f = M[q][i] / M[i][i]; for (let c = i; c < m; c++) M[q][c] -= f * M[i][c]; } }
    return Math.round(det); },
  'return-variance': () => { let m = 0, m2 = 0; for (const a of [1, 3]) for (const b of [0, 4]) { const g = a + 0.5 * b; m += g / 4; m2 += g * g / 4; } return m2 - m * m; },
  'effective-sample-size': () => { const w = [1, 1, 2, 4]; return w.reduce((a, b) => a + b, 0) ** 2 / w.reduce((a, b) => a + b * b, 0); },
  'epsilon-greedy-first-explore': () => { let s = 0; for (let i = 0; i < N; i++) { let n = 0; for (;;) { n++; if (Math.random() < 0.1 && Math.floor(Math.random() * 5) !== 0) break; } s += n; } return s / N; },
  'one-armed-bandit-three-pulls': () => { const v = (n: number, a: number, b: number): number => { if (n === 0) return 0; const p = a / (a + b); return Math.max(0.55 + v(n - 1, a, b), p * (1 + v(n - 1, a + 1, b)) + (1 - p) * v(n - 1, a, b + 1)); }; return v(3, 1, 1); },
};

/* ---- Algorithm problems: each entry builds a small random input and the answer a brute force gives for it ---- */
type Rng = ReturnType<typeof import('../src/lib/rng').rng>;
const MODP = 1_000_000_007;
const distinctInts = (r: Rng, n: number, lo: number, hi: number) => { const s = new Set<number>(); while (s.size < n) s.add(r.int(lo, hi)); return [...s]; };
const comps = (n: number, es: number[][]) => { const p = Array.from({ length: n + 1 }, (_, i) => i); const f = (x: number): number => (p[x] === x ? x : (p[x] = f(p[x]))); let c = n; for (const [u, v] of es) { const a = f(u), b = f(v); if (a !== b) { p[a] = b; c--; } } return c; };

export const winterBrute: Record<string, (r: Rng) => [string, string]> = {
  'odd-xor': (r) => { const l = r.int(1, 60), h = r.int(l, 70); let x = 0; for (let v = l; v <= h; v++) if (v % 2) x ^= v; return [`1\n${l} ${h}\n`, String(x)]; },
  'longest-divisible-stretch': (r) => { const n = r.int(1, 10), k = r.int(1, 8); const a = Array.from({ length: n }, () => r.int(-9, 9)); let best = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = i; j < n; j++) { s += a[j]; if (s % k === 0) best = Math.max(best, j - i + 1); } } return [`${n} ${k}\n${a.join(' ')}\n`, String(best)]; },
  'leftover-staircase': (r) => { const n = r.int(1, 300); let s = 0; for (let i = 1; i <= n; i++) s += n % i; return [`1\n${n}\n`, String(s % MODP)]; },
  'radar-cover': (r) => { const n = r.int(1, 8), k = r.int(1, n); const x = distinctInts(r, n, 0, 30).sort((a, b) => a - b);
    const f = Array.from({ length: n + 1 }, () => new Array<number>(k + 1).fill(Infinity)); f[0][0] = 0;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= k; j++) for (let p = 0; p < i; p++) f[i][j] = Math.min(f[i][j], Math.max(f[p][j - 1], x[i - 1] - x[p]));
    return [`${n} ${k}\n${distinctInts(r, 0, 0, 0).concat(x.slice().reverse()).join(' ')}\n`, String(Math.min(...f[n]))]; },
  'diagonal-paths': (r) => { const h = r.int(1, 5), w = r.int(1, 5); const g = Array.from({ length: h }, () => Array.from({ length: w }, () => (r.next() < 0.25 ? '#' : '.')).join(''));
    const f = (i: number, j: number): number => (i >= h || j >= w || g[i][j] === '#' ? 0 : i === h - 1 && j === w - 1 ? 1 : f(i + 1, j) + f(i, j + 1) + f(i + 1, j + 1));
    return [`${h} ${w}\n${g.join('\n')}\n`, String(f(0, 0))]; },
  'few-distinct-count': (r) => { const k = r.int(1, 4), n = r.int(1, 14); const s = Array.from({ length: n }, () => 'abcde'[r.int(0, 4)]).join(''); let c = 0; for (let i = 0; i < n; i++) for (let j = i; j < n; j++) if (new Set(s.slice(i, j + 1)).size <= k) c++; return [`${k}\n${s}\n`, String(c)]; },
  'coin-ways': (r) => { const n = r.int(1, 4), X = r.int(1, 25); const c = distinctInts(r, n, 1, 9); const rec = (i: number, left: number): number => { if (i === n) return left === 0 ? 1 : 0; let t = 0; for (let q = 0; q * c[i] <= left; q++) t += rec(i + 1, left - q * c[i]); return t; }; return [`${n} ${X}\n${c.join(' ')}\n`, String(rec(0, X) % MODP)]; },
  'cheapest-clusters': (r) => { const n = r.int(1, 6), m = r.int(0, 7), k = r.int(1, n); const es = Array.from({ length: m }, () => [r.int(1, n), r.int(1, n), r.int(1, 9)]); let best = Infinity;
    for (let mask = 0; mask < 1 << m; mask++) { const sel = es.filter((_, i) => mask >> i & 1); if (sel.some(([u, v]) => u === v)) continue; if (comps(n, sel) !== k || comps(n, sel) + sel.length !== n) continue; best = Math.min(best, sel.reduce((t, e) => t + e[2], 0)); }
    return [`${n} ${m} ${k}\n${es.map((e) => e.join(' ')).join('\n')}\n`, String(best === Infinity ? -1 : best)]; },
};

Object.assign(winterBrute, {
  'majority-vote': (r: Rng) => { const n = r.int(1, 9); const a = Array.from({ length: n }, () => r.int(1, 3)); let ans = -1; for (const v of new Set(a)) if (a.filter((x) => x === v).length * 2 > n) ans = v; return [`${n}\n${a.join(' ')}\n`, String(ans)]; },
  'kth-ancestor': (r: Rng) => { const n = r.int(1, 10), q = 6; const par = Array.from({ length: n - 1 }, (_, i) => r.int(1, i + 1)); const lines = [`${n} ${q}`, par.join(' ')]; const exp: number[] = [];
    for (let i = 0; i < q; i++) { const v = r.int(1, n), k = r.int(1, n); lines.push(`${v} ${k}`); let x = v; for (let s = 0; s < k && x > 0; s++) x = x === 1 ? 0 : par[x - 2]; exp.push(x > 0 ? x : -1); }
    return [lines.join('\n') + '\n', exp.join(' ')]; },
  'median-cost': (r: Rng) => { const n = r.int(1, 9); const a = Array.from({ length: n }, () => r.int(-20, 20)); let best = Infinity; for (let x = -20; x <= 20; x++) best = Math.min(best, a.reduce((s, v) => s + Math.abs(v - x), 0)); return [`${n}\n${a.join(' ')}\n`, String(best)]; },
  'sliding-window-max': (r: Rng) => { const n = r.int(1, 12), k = r.int(1, n); const a = Array.from({ length: n }, () => r.int(-9, 9)); const exp: number[] = []; for (let i = 0; i + k <= n; i++) exp.push(Math.max(...a.slice(i, i + k))); return [`${n} ${k}\n${a.join(' ')}\n`, exp.join(' ')]; },
  'sparse-range-min': (r: Rng) => { const n = r.int(1, 12), q = 8; const a = Array.from({ length: n }, () => r.int(-9, 9)); const lines = [`${n} ${q}`, a.join(' ')]; const exp: number[] = []; for (let i = 0; i < q; i++) { const l = r.int(1, n), h = r.int(l, n); lines.push(`${l} ${h}`); exp.push(Math.min(...a.slice(l - 1, h))); } return [lines.join('\n') + '\n', exp.join(' ')]; },
  'rect-sum-2d': (r: Rng) => { const h = r.int(1, 5), w = r.int(1, 5), q = 6; const g = Array.from({ length: h }, () => Array.from({ length: w }, () => r.int(-9, 9))); const lines = [`${h} ${w} ${q}`, ...g.map((x) => x.join(' '))]; const exp: number[] = [];
    for (let i = 0; i < q; i++) { const a = r.int(1, h), b = r.int(a, h), c = r.int(1, w), d = r.int(c, w); lines.push(`${a} ${c} ${b} ${d}`); let s = 0; for (let x = a; x <= b; x++) for (let y = c; y <= d; y++) s += g[x - 1][y - 1]; exp.push(s); }
    return [lines.join('\n') + '\n', exp.join(' ')]; },
  'interval-scheduling': (r: Rng) => { const n = r.int(1, 9); const iv = Array.from({ length: n }, () => { const l = r.int(0, 12); return [l, l + r.int(1, 5)]; }); let best = 0;
    for (let m = 0; m < 1 << n; m++) { const sel = iv.filter((_, i) => m >> i & 1).sort((a, b) => a[0] - b[0]); if (sel.every((s, i) => i === 0 || sel[i - 1][1] <= s[0])) best = Math.max(best, sel.length); }
    return [`${n}\n${iv.map((e) => e.join(' ')).join('\n')}\n`, String(best)]; },
  'fibonacci-huge': (r: Rng) => { const qs = Array.from({ length: 5 }, () => r.int(0, 300)); const f = [0n, 1n]; for (let i = 2; i <= 300; i++) f.push(f[i - 1] + f[i - 2]); return [`5\n${qs.join('\n')}\n`, qs.map((x) => String(f[x] % BigInt(MODP))).join(' ')]; },
  'max-xor-pair': (r: Rng) => { const n = r.int(2, 9); const a = Array.from({ length: n }, () => r.int(0, 40)); let best = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) best = Math.max(best, a[i] ^ a[j]); return [`${n}\n${a.join(' ')}\n`, String(best)]; },
  'dag-longest-path': (r: Rng) => { const n = r.int(1, 7), m = r.int(0, 10); const es: number[][] = []; for (let i = 0; i < m && n > 1; i++) { const a = r.int(1, n - 1), b = r.int(a + 1, n); es.push([a, b]); }
    const best = new Array<number>(n + 1).fill(0); for (let v = 1; v <= n; v++) for (const [a, b] of es) if (b === v) best[v] = Math.max(best[v], best[a] + 1); // edges go from small to large labels
    return [`${n} ${es.length}\n${es.map((e) => e.join(' ')).join('\n')}\n`, String(Math.max(...best.slice(1)))]; },
});

Object.assign(winterBrute, {
  'shortest-period': (r: Rng) => { const n = r.int(1, 12); const s = Array.from({ length: n }, () => 'ab'[r.int(0, 1)]).join(''); let p = n; for (let q = 1; q <= n; q++) { let ok = true; for (let i = 0; i + q < n; i++) if (s[i] !== s[i + q]) { ok = false; break; } if (ok) { p = q; break; } } return [`${s}\n`, String(p)]; },
  'divisor-count-queries': (r: Rng) => { const qs = Array.from({ length: 5 }, () => r.int(1, 300)); return [`5\n${qs.join('\n')}\n`, qs.map((n) => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; }).join(' ')]; },
  'subset-sum-count': (r: Rng) => { const n = r.int(1, 10); const a = Array.from({ length: n }, () => r.int(1, 12)); const set = new Set<number>(); for (let m = 0; m < 1 << n; m++) { let s = 0; for (let i = 0; i < n; i++) if (m >> i & 1) s += a[i]; set.add(s); } return [`${n}\n${a.join(' ')}\n`, String(set.size)]; },
  'ends-game': (r: Rng) => { const n = r.int(1, 11); const a = Array.from({ length: n }, () => r.int(1, 20)); const pre = [0]; for (const x of a) pre.push(pre[pre.length - 1] + x); const sum = (l: number, h: number) => pre[h + 1] - pre[l];
    const best = (l: number, h: number): number => (l === h ? a[l] : Math.max(a[l] + sum(l + 1, h) - best(l + 1, h), a[h] + sum(l, h - 1) - best(l, h - 1))); // the most the player to move can collect
    return [`${n}\n${a.join(' ')}\n`, String(2 * best(0, n - 1) - sum(0, n - 1))]; },
  'distinct-substrings-length': (r: Rng) => { const n = r.int(1, 14), L = r.int(1, n); const s = Array.from({ length: n }, () => 'abc'[r.int(0, 2)]).join(''); const set = new Set<string>(); for (let i = 0; i + L <= n; i++) set.add(s.slice(i, i + L)); return [`${n} ${L}\n${s}\n`, String(set.size)]; },
  'kth-pair-sum': (r: Rng) => { const n = r.int(1, 6), m = r.int(1, 6); const a = Array.from({ length: n }, () => r.int(-9, 9)), b = Array.from({ length: m }, () => r.int(-9, 9)); const all: number[] = []; for (const x of a) for (const y of b) all.push(x + y); all.sort((p, q) => p - q); const k = r.int(1, n * m); return [`${n} ${m} ${k}\n${a.join(' ')}\n${b.join(' ')}\n`, String(all[k - 1])]; },
  'assignment-bitmask': (r: Rng) => { const n = r.int(1, 6); const c = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(0, 20))); let best = Infinity; const rec = (i: number, used: number, cost: number) => { if (i === n) { best = Math.min(best, cost); return; } for (let j = 0; j < n; j++) if (!(used >> j & 1)) rec(i + 1, used | 1 << j, cost + c[i][j]); }; rec(0, 0, 0); return [`${n}\n${c.map((x) => x.join(' ')).join('\n')}\n`, String(best)]; },
  'linear-congruence': (r: Rng) => { const qs = Array.from({ length: 6 }, () => [r.int(0, 30), r.int(0, 30), r.int(1, 30)]); return [`6\n${qs.map((q) => q.join(' ')).join('\n')}\n`, qs.map(([a, b, m]) => { for (let x = 0; x < m; x++) if ((a * x - b) % m === 0) return x; return -1; }).join(' ')]; },
  'bridges-count': (r: Rng) => { const n = r.int(1, 7), m = n > 1 ? r.int(0, 9) : 0; const es: number[][] = []; for (let i = 0; i < m; i++) { const u = r.int(1, n); let v = r.int(1, n); while (v === u) v = r.int(1, n); es.push([u, v]); } const base = comps(n, es); let c = 0; for (let i = 0; i < m; i++) if (comps(n, es.filter((_, j) => j !== i)) > base) c++; return [`${n} ${m}\n${es.map((e) => e.join(' ')).join('\n')}\n`, String(c)]; },
  'meet-in-the-middle': (r: Rng) => { const n = r.int(1, 12); const a = Array.from({ length: n }, () => r.int(1, 9)); const S = r.int(1, 30); let c = 0; for (let m = 0; m < 1 << n; m++) { let s = 0; for (let i = 0; i < n; i++) if (m >> i & 1) s += a[i]; if (s === S) c++; } return [`${n} ${S}\n${a.join(' ')}\n`, String(c)]; },
  'scc-count': (r: Rng) => { const n = r.int(1, 7), m = r.int(0, 10); const es = Array.from({ length: m }, () => [r.int(1, n), r.int(1, n)]); const reach = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === j)); for (const [u, v] of es) reach[u][v] = true;
    for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (reach[i][k] && reach[k][j]) reach[i][j] = true;
    const seen = new Array<boolean>(n + 1).fill(false); let cnt = 0, big = 0; for (let i = 1; i <= n; i++) if (!seen[i]) { cnt++; let sz = 0; for (let j = 1; j <= n; j++) if (reach[i][j] && reach[j][i]) { seen[j] = true; sz++; } big = Math.max(big, sz); }
    return [`${n} ${m}\n${es.map((e) => e.join(' ')).join('\n')}\n`, `${cnt} ${big}`]; },
});

Object.assign(winterBrute, {
  'gae-advantages': (r: Rng) => { const n = r.int(1, 8), b = r.int(1, 9), d = r.int(1, 9), a = r.int(0, b), c = r.int(0, d); const rw = Array.from({ length: n }, () => r.int(-9, 9)), v = Array.from({ length: n }, () => r.int(-9, 9)), dn = Array.from({ length: n }, (_, i) => (i === n - 1 || r.next() < 0.3 ? 1 : 0));
    const Pm = 998244353n, pwm = (x: bigint, e: bigint): bigint => { let o = 1n; x %= Pm; while (e) { if (e & 1n) o = o * x % Pm; x = x * x % Pm; e >>= 1n; } return o; }; const iv = (x: bigint) => pwm(x, Pm - 2n); const mm = (x: bigint) => ((x % Pm) + Pm) % Pm;
    const g = BigInt(a) * iv(BigInt(b)) % Pm, l = BigInt(c) * iv(BigInt(d)) % Pm; const delta = (j: number) => mm(BigInt(rw[j]) + (dn[j] ? 0n : g * BigInt(v[j + 1])) - BigInt(v[j]));
    const exp: string[] = []; for (let t = 0; t < n; t++) { let s2 = 0n, f = 1n; for (let j = t; j < n; j++) { s2 = mm(s2 + f * delta(j)); f = f * g % Pm * l % Pm; if (dn[j]) break; } exp.push(String(s2)); }
    return [`${n} ${a} ${b} ${c} ${d}\n${rw.join(' ')}\n${v.join(' ')}\n${dn.join(' ')}\n`, exp.join(' ')]; },
  'finite-horizon-plan': (r: Rng) => { const n = r.int(1, 4), H = r.int(1, 6); const acts: number[][] = []; for (let s = 1; s <= n; s++) acts.push([s, r.int(1, n), r.int(-9, 9)]); for (let i = 0; i < r.int(0, 4); i++) acts.push([r.int(1, n), r.int(1, n), r.int(-9, 9)]);
    const rec = (s: number, left: number): number => { if (!left) return 0; let best = -Infinity; for (const [u, v, w] of acts) if (u === s) best = Math.max(best, w + rec(v, left - 1)); return best; };
    return [`${n} ${acts.length} ${H}\n${acts.map((e) => e.join(' ')).join('\n')}\n`, String(rec(1, H))]; },
  'categorical-sampling': (r: Rng) => { const n = r.int(1, 8), q = 8; const w = Array.from({ length: n }, () => r.int(1, 6)); const W = w.reduce((x, y) => x + y, 0); const us = Array.from({ length: q }, () => r.int(0, W - 1));
    const exp = us.map((u) => { let acc = 0; for (let i = 0; i < n; i++) { acc += w[i]; if (acc > u) return i + 1; } return -1; }); return [`${n} ${q}\n${w.join(' ')}\n${us.join(' ')}\n`, exp.join(' ')]; },
  'windowed-return': (r: Rng) => { const n = r.int(1, 8), q = 6, b = r.int(1, 9), a = r.int(0, b); const rw = Array.from({ length: n }, () => r.int(-9, 9)); const Pm = 998244353n;
    const pwm = (x: bigint, e: bigint): bigint => { let o = 1n; x %= Pm; while (e) { if (e & 1n) o = o * x % Pm; x = x * x % Pm; e >>= 1n; } return o; }; const g = BigInt(a) * pwm(BigInt(b), Pm - 2n) % Pm;
    const lines = [`${n} ${q} ${a} ${b}`, rw.join(' ')]; const exp: string[] = []; for (let i = 0; i < q; i++) { const l = r.int(1, n), h = r.int(l, n); lines.push(`${l} ${h}`); let s2 = 0n; for (let j = l; j <= h; j++) s2 = (s2 + pwm(g, BigInt(j - l)) * BigInt(rw[j - 1])) % Pm; exp.push(String(((s2 % Pm) + Pm) % Pm)); }
    return [lines.join('\n') + '\n', exp.join(' ')]; },
  'dag-policy-value': (r: Rng) => { const n = r.int(1, 6), m = n > 1 ? r.int(0, 9) : 0, b = r.int(1, 9), a = r.int(0, b); const es: number[][] = []; for (let i = 0; i < m; i++) { const u = r.int(1, n - 1), v = r.int(u + 1, n); es.push([u, v, r.int(1, 5), r.int(-9, 9)]); }
    const Pm = 998244353n, pwm = (x: bigint, e: bigint): bigint => { let o = 1n; x %= Pm; while (e) { if (e & 1n) o = o * x % Pm; x = x * x % Pm; e >>= 1n; } return o; }; const iv = (x: bigint) => pwm(x, Pm - 2n); const g = BigInt(a) * iv(BigInt(b)) % Pm; const memo = new Map<number, bigint>();
    const V = (s: number): bigint => { if (memo.has(s)) return memo.get(s)!; const out = es.filter((e) => e[0] === s); let res = 0n; if (out.length) { const W = BigInt(out.reduce((t, e) => t + e[2], 0)); let acc = 0n; for (const [, v, w, rho] of out) acc += BigInt(w) * (BigInt(rho) + g * V(v)); res = (((acc % Pm) + Pm) % Pm) * iv(W) % Pm; } memo.set(s, res); return res; };
    return [`${n} ${es.length} ${a} ${b}\n${es.map((e) => e.join(' ')).join('\n')}\n`, Array.from({ length: n }, (_, i) => String(V(i + 1))).join(' ')]; },
  'convex-hull-area': (r: Rng) => { const n = r.int(1, 8); const pts = Array.from({ length: n }, () => [r.int(-4, 4), r.int(-4, 4)]); const key = (p: number[]) => `${p[0]},${p[1]}`; const u = [...new Map(pts.map((p) => [key(p), p])).values()];
    if (u.length === 1) return [`${n}\n${pts.map((p) => p.join(' ')).join('\n')}\n`, '1 0']; const cr = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const inSeg = (a: number[], b: number[], c: number[]) => Math.min(a[0], b[0]) <= c[0] && c[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= c[1] && c[1] <= Math.max(a[1], b[1]);
    const verts = new Set<string>(); let area2 = 0; for (const a of u) for (const b of u) { if (a === b) continue; if (u.every((c) => { const x = cr(a, b, c); return x > 0 || (x === 0 && inSeg(a, b, c)); })) { verts.add(key(a)); verts.add(key(b)); area2 += a[0] * b[1] - a[1] * b[0]; } }
    return [`${n}\n${pts.map((p) => p.join(' ')).join('\n')}\n`, `${verts.size} ${Math.abs(area2)}`]; },
  'range-add-range-sum': (r: Rng) => { const n = r.int(1, 8), q = 10; const a = Array.from({ length: n }, () => r.int(0, 9)); const lines = [`${n} ${q}`, a.join(' ')]; const exp: number[] = [];
    for (let i = 0; i < q; i++) { const l = r.int(1, n), h = r.int(l, n); if (r.next() < 0.5) { const x = r.int(1, 9); lines.push(`1 ${l} ${h} ${x}`); for (let j = l; j <= h; j++) a[j - 1] += x; } else { lines.push(`2 ${l} ${h}`); exp.push(a.slice(l - 1, h).reduce((s2, v) => s2 + v, 0)); } }
    return [lines.join('\n') + '\n', exp.join(' ')]; },
  'bipartite-matching': (r: Rng) => { const n = r.int(1, 6), m = r.int(1, 6), e = r.int(0, 12); const es = Array.from({ length: e }, () => [r.int(1, n), r.int(1, m)]); const matchR = new Array<number>(m + 1).fill(0);
    const kuhn = (u: number, seen: boolean[]): boolean => { for (const [s, p] of es) if (s === u && !seen[p]) { seen[p] = true; if (!matchR[p] || kuhn(matchR[p], seen)) { matchR[p] = u; return true; } } return false; };
    let c = 0; for (let u = 1; u <= n; u++) if (kuhn(u, new Array<boolean>(m + 1).fill(false))) c++; return [`${n} ${m} ${e}\n${es.map((x) => x.join(' ')).join('\n')}\n`, String(c)]; },
  'greedy-arm-tracker': (r: Rng) => { const K = r.int(1, 4), T2 = r.int(1, 10); const cnt = new Array<number>(K + 1).fill(0), sum = new Array<number>(K + 1).fill(0); const lines = [`${K} ${T2}`]; const exp: number[] = [];
    for (let i = 0; i < T2; i++) { const k = r.int(1, K), x = r.int(-5, 5); lines.push(`${k} ${x}`); cnt[k]++; sum[k] += x; let best = 0; for (let j = 1; j <= K; j++) if (cnt[j] && (!best || sum[j] / cnt[j] > sum[best] / cnt[best] + 1e-12)) best = j; exp.push(best); }
    return [lines.join('\n') + '\n', exp.join(' ')]; },
  'minimax-tree': (r: Rng) => { const n = r.int(1, 9); const par = Array.from({ length: n - 1 }, (_, i) => r.int(1, i + 1)); const val = Array.from({ length: n }, () => r.int(-9, 9)); const kids = (v: number) => par.map((p, i) => [p, i + 2]).filter(([p]) => p === v).map(([, c]) => c);
    const solve = (v: number, depth: number): number => { const ch = kids(v); if (!ch.length) return val[v - 1]; const vs = ch.map((c) => solve(c, depth + 1)); return depth % 2 === 0 ? Math.max(...vs) : Math.min(...vs); };
    return [`${n}\n${par.join(' ')}\n${val.join(' ')}\n`, String(solve(1, 0))]; },
  'options-zero-one': (r: Rng) => { const n = r.int(1, 7), m = r.int(1, 10); const es = Array.from({ length: m }, () => [r.int(1, n), r.int(1, n), r.int(0, 1)]); const d = new Array<number>(n + 1).fill(Infinity); d[1] = 0; for (let k = 0; k < n + 1; k++) for (const [u, v, c] of es) if (d[u] + c < d[v]) d[v] = d[u] + c;
    return [`${n} ${m}\n${es.map((e) => e.join(' ')).join('\n')}\n`, d.slice(1).map((x) => (x === Infinity ? -1 : x)).join(' ')]; },
  'top-k-replay': (r: Rng) => { const n = r.int(1, 12), W = r.int(1, n), k = r.int(1, n); const p = Array.from({ length: n }, () => r.int(1, 9)); const exp: number[] = []; for (let i = 0; i < n; i++) { const w = p.slice(Math.max(0, i - W + 1), i + 1).sort((x, y) => y - x); exp.push(w.slice(0, k).reduce((s2, v) => s2 + v, 0)); } return [`${n} ${W} ${k}\n${p.join(' ')}\n`, exp.join(' ')]; },
});

/* The layout of the winter stretch: what must appear on which day (day 36 is 1 December 2026). */
export function winterLayoutChecks(dailyId: (s: 'math' | 'code' | 'papers', d: number) => string, fail: (m: string) => void) {
  const day = (month: number, d: number) => Math.round((Date.UTC(2026, month - 1, d) - Date.UTC(2026, 9, 26)) / 86_400_000);
  const expect: [number, number, 'math' | 'code' | 'papers', string][] = [
    [12, 12, 'code', 'gae-advantages'], [12, 16, 'code', 'dag-policy-value'], [12, 17, 'code', 'convex-hull-area'], [12, 19, 'code', 'bipartite-matching'],
    [12, 12, 'math', 'cycle-policy-evaluation'], [12, 16, 'math', 'dash-or-walk'], [12, 17, 'math', 'last-two-digits-power'], [12, 19, 'math', 'spanning-trees-grid'],
    [12, 12, 'papers', 'van-hasselt-2016'], [12, 16, 'papers', 'haarnoja-2018'], [12, 17, 'papers', 'knuth-1977'], [12, 19, 'papers', 'dijkstra-1959'],
    [12, 1, 'code', 'majority-vote'], [12, 1, 'math', 'cask-quaternary'], [12, 1, 'papers', 'cook-1971'],
    [12, 11, 'code', 'diagonal-paths'], [12, 20, 'code', 'fibonacci-huge'], [12, 23, 'code', 'dag-longest-path'], [12, 23, 'math', 'distinct-faces'], [12, 23, 'papers', 'kingma-2013'],
    // The interview stretch, 24 December – 10 January 2027.
    [12, 24, 'code', 'meeting-rooms'], [12, 26, 'code', 'prefix-count'], [12, 31, 'code', 'lru-cache'], [1, 3, 'code', 'alien-dictionary'], [1, 10, 'code', 'kth-pair-sum'],
    [12, 24, 'math', 'night-bridge'], [12, 31, 'math', 'two-jugs'], [1, 4, 'math', 'lost-boarding-pass'], [1, 10, 'math', 'twelve-coins'],
    [12, 24, 'papers', 'bloom-1970'], [12, 31, 'papers', 'lamport-2001'], [1, 4, 'papers', 'chang-2006'], [1, 10, 'papers', 'corbett-2012'],
  ];
  for (const [m, d, sec, id] of expect) {
    const n = day(m, d) + (m === 1 ? 365 : 0);
    if (dailyId(sec, n) !== id) fail(`schedule: ${sec} on ${d}/${m} should be ${id}, not ${dailyId(sec, n)}`);
  }
}

/* Independent checks for the interview-classics stretch (24 Dec 2026 – 10 Jan 2027): every new puzzle answer is recomputed by a different route,
   and every new algorithm problem is compared with a brute force on small random inputs. */

type Rng = ReturnType<typeof import('../src/lib/rng').rng>;
const MODP = 1_000_000_007;
const rw = (r: Rng, n: number, sigma: number, alphabet = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: n }, () => alphabet[r.int(0, sigma - 1)]).join('');
const N = 400_000;

export const googleMc: Record<string, () => number> = {
  'night-bridge': () => { // Dijkstra over (set of people on the far side, torch side)
    const t = [1, 2, 5, 10], dist = new Map<string, number>([['0,0', 0]]);
    const queue: [number, number, number][] = [[0, 0, 0]];
    let best = Infinity;
    while (queue.length) {
      queue.sort((a, b) => a[0] - b[0]);
      const [d, far, side] = queue.shift()!;
      if (far === 15) { best = Math.min(best, d); continue; }
      if (d > (dist.get(`${far},${side}`) ?? Infinity)) continue;
      const here = side === 0 ? ~far & 15 : far;
      for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) {
        if (!(here >> i & 1) || !(here >> j & 1)) continue;
        const mv = (1 << i) | (1 << j), nf = side === 0 ? far | mv : far & ~mv, nd = d + Math.max(t[i], t[j]), k = `${nf},${1 - side}`;
        if (nd < (dist.get(k) ?? Infinity)) { dist.set(k, nd); queue.push([nd, nf, 1 - side]); }
      }
    }
    return best;
  },
  'thousand-doors': () => { const open = new Array<boolean>(1001).fill(false); for (let k = 1; k <= 1000; k++) for (let i = k; i <= 1000; i += k) open[i] = !open[i]; return open.filter(Boolean).length; },
  'pirate-coins': () => { // backward induction: a proposer with n pirates left needs ceil(n/2) votes, and buys the cheapest others with (their payoff next round) + 1
    let share = [100]; // payoffs of the pirates in order of seniority, when only the last pirates are left
    for (let n = 2; n <= 5; n++) {
      const need = Math.ceil(n / 2) - 1; // votes to buy besides the proposer's own
      const next = share; // the payoffs if the proposer is thrown overboard (indexed 0.. for the remaining n-1 pirates)
      const order = next.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
      const s = new Array<number>(n).fill(0);
      let spent = 0;
      for (let k = 0; k < need; k++) { s[order[k][1] + 1] = order[k][0] + 1; spent += order[k][0] + 1; }
      s[0] = 100 - spent;
      share = s;
    }
    return share[0];
  },
  'two-jugs': () => { const A = 8, B = 5, seen = new Map<string, number>([['0,0', 0]]); const q: [number, number][] = [[0, 0]]; for (let h = 0; h < q.length; h++) { const [x, y] = q[h], d = seen.get(`${x},${y}`)!; if (x === 4 || y === 4) return d; const p1 = Math.min(x, B - y), p2 = Math.min(y, A - x); for (const s of [[A, y], [x, B], [0, y], [x, 0], [x - p1, y + p1], [x + p2, y - p2]] as [number, number][]) if (!seen.has(`${s}`)) { seen.set(`${s}`, d + 1); q.push(s); } } return -1; },
  'clock-perpendicular': () => { let c = 0; // the minute hand gains 5.5 degrees per minute on the hour hand: count the times t in [0, 1440) with 5.5 t = 90 or 270 (mod 360)
    for (const target of [90, 270]) for (let k = 0; (target + 360 * k) / 5.5 < 1440; k++) c++;
    return c; },
  'hexagon-ants': () => { let ok = 0; for (let mask = 0; mask < 64; mask++) { // bit i = 1: ant i walks to i+1, otherwise to i-1
    let fine = true; for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; if ((mask >> i & 1) === 1 && (mask >> j & 1) === 0) fine = false; } if (fine) ok++; } return ok / 64; },
  'monty-hundred': () => { let w = 0; const T = N; for (let i = 0; i < T; i++) { const car = Math.floor(Math.random() * 100), pick = Math.floor(Math.random() * 100); /* the host leaves closed the car's door if it is not the pick, otherwise a random other door */ const other = pick === car ? (pick + 1 + Math.floor(Math.random() * 99)) % 100 : car; if (other === car) w++; } return w / T; },
  'twelve-coins': () => { // exhaustive search for the largest n solvable in 3 weighings (state: unknown, maybe-heavy, maybe-light coins)
    const memo = new Map<string, boolean>();
    const solve = (n: number, k: number, a: number, h: number, l: number): boolean => {
      if (a === 0 && h + l <= 1) return true;
      if (k === 0 || 2 * a + h + l > 3 ** k) return false;
      const key = `${n},${k},${a},${h},${l}`; const hit = memo.get(key); if (hit !== undefined) return hit;
      const gc = n - a - h - l; let res = false;
      for (let a1 = 0; a1 <= a && !res; a1++) for (let a2 = 0; a2 <= a - a1 && !res; a2++) for (let h1 = 0; h1 <= h && !res; h1++) for (let h2 = 0; h2 <= h - h1 && !res; h2++) for (let l1 = 0; l1 <= l && !res; l1++) for (let l2 = 0; l2 <= l - l1; l2++) {
        const L = a1 + h1 + l1, R = a2 + h2 + l2;
        if (L + R === 0 || Math.abs(L - R) > gc) continue;
        if (solve(n, k - 1, 0, a1 + h1, a2 + l2) && solve(n, k - 1, 0, a2 + h2, a1 + l1) && solve(n, k - 1, a - a1 - a2, h - h1 - h2, l - l1 - l2)) { res = true; break; }
      }
      memo.set(key, res); return res;
    };
    let best = 0; for (let n = 1; n <= 14; n++) if (solve(n, 3, n, 0, 0)) best = n; return best;
  },
  'fair-from-biased': () => { let flips = 0; const T = N; for (let i = 0; i < T; i++) { for (;;) { const x = Math.random() < 1 / 3, y = Math.random() < 1 / 3; flips += 2; if (x !== y) break; } } return flips / T; },
  'staircase-ten': () => { const f = [1]; for (let n = 1; n <= 10; n++) f.push((f[n - 1] ?? 0) + (f[n - 2] ?? 0) + (f[n - 3] ?? 0)); return f[10]; },
  'lost-boarding-pass': () => { let w = 0; const T = N / 4; for (let t = 0; t < T; t++) { const taken = new Array<boolean>(100).fill(false); let ok = true; for (let p = 0; p < 100; p++) { let seat = p; if (p === 0 || taken[p]) { do seat = Math.floor(Math.random() * 100); while (taken[seat]); } taken[seat] = true; if (p === 99 && seat !== 99) ok = false; } if (ok) w++; } return w / T; },
  'count-ones-thousand': () => { let c = 0; for (let n = 1; n <= 1000; n++) c += String(n).split('1').length - 1; return c; },
  'cake-cuts': () => { let pieces = 1; for (let n = 1; n <= 5; n++) pieces += 1 + ((n - 1) * n) / 2; return pieces; }, // the n-th plane is cut by the others into 1 + (n-1)n/2 regions, each splitting one piece
  'train-and-fly': () => { let gap = 180, dist = 0; const vf = 90, v1 = 20, v2 = 40; // the fly goes from the slow train towards the fast one, then back, and so on
    let towardsFast = true; for (let i = 0; i < 200; i++) { const t = towardsFast ? gap / (vf + v2) : gap / (vf + v1); dist += vf * t; gap -= (v1 + v2) * t; towardsFast = !towardsFast; } return Math.round(dist); },
  'squares-on-board': () => { let c = 0; for (let k = 1; k <= 8; k++) for (let i = 0; i + k <= 8; i++) for (let j = 0; j + k <= 8; j++) c++; return c; },
  'semicircle-points': () => { let ok = 0; const T = N; for (let i = 0; i < T; i++) { const a = [0, 1, 2].map(() => Math.random() * 2 * Math.PI).sort((x, y) => x - y); const gaps = [a[1] - a[0], a[2] - a[1], 2 * Math.PI - (a[2] - a[0])]; if (Math.max(...gaps) >= Math.PI) ok++; } return ok / T; },
  'noncrossing-handshakes': () => { const f = (people: number[]): number => { if (!people.length) return 1; let t = 0; for (let j = 1; j < people.length; j += 2) t += f(people.slice(1, j)) * f(people.slice(j + 1)); return t; }; return f(Array.from({ length: 12 }, (_, i) => i)); },
  'first-six-wins': () => { let p = 0, alive = 1; for (let t = 0; t < 2000; t++) { if (t % 2 === 0) p += alive / 6; alive *= 5 / 6; } return p; },
};

export const googleBrute: Record<string, (r: Rng) => [string, string]> = {
  'meeting-rooms': (r) => { const n = r.int(1, 8); const iv = Array.from({ length: n }, () => { const s = r.int(0, 15); return [s, s + r.int(1, 6)]; }); let best = 0; for (let x = 0; x <= 25; x++) best = Math.max(best, iv.filter(([s, e]) => s <= x && x < e).length); return [`${n}\n${iv.map((e) => e.join(' ')).join('\n')}\n`, String(best)]; },
  'longest-free-gap': (r) => { const T = r.int(1, 25), n = r.int(1, 5); const iv = Array.from({ length: n }, () => { const l = r.int(0, T - 1); return [l, r.int(l + 1, T)]; }); const busy = new Array<boolean>(T).fill(false); for (const [l, h] of iv) for (let x = l; x < h; x++) busy[x] = true; let best = 0, run = 0; for (const b of busy) { run = b ? 0 : run + 1; best = Math.max(best, run); } return [`${n} ${T}\n${iv.map((e) => e.join(' ')).join('\n')}\n`, String(best)]; },
  'word-ladder': (r) => { const L = r.int(1, 3), n = r.int(1, Math.min(8, 3 ** L)); const dict = new Set<string>(); while (dict.size < n) dict.add(rw(r, L, 3, 'abc')); const d = [...dict]; let a = rw(r, L, 3, 'abc'), b = r.next() < 0.7 ? d[r.int(0, n - 1)] : rw(r, L, 3, 'abc'); let guard = 0; while (a === b && guard++ < 50) a = rw(r, L, 3, 'abc'); if (a === b) { a = d[0] === b ? (b[0] === 'a' ? 'b' : 'a') + b.slice(1) : d[0]; }
    const nodes = [...new Set([a, ...d])]; const adj = (x: string, y: string) => { let c = 0; for (let i = 0; i < L; i++) if (x[i] !== y[i]) c++; return c === 1; };
    const dist = new Map<string, number>([[a, 1]]); const q = [a]; for (let h = 0; h < q.length; h++) for (const y of nodes) if (!dist.has(y) && adj(q[h], y)) { dist.set(y, dist.get(q[h])! + 1); q.push(y); }
    const ans = dict.has(b) && dist.has(b) ? dist.get(b)! : 0; return [`${n} ${L}\n${a} ${b}\n${d.join('\n')}\n`, String(ans)]; },
  'alien-dictionary': (r) => { const sigma = r.int(1, 5), n = r.int(1, 6); let w = Array.from({ length: n }, () => rw(r, r.int(1, 3), sigma, 'abcde')); if (r.next() < 0.6) { const perm = 'abcde'.slice(0, sigma).split(''); for (let i = sigma - 1; i > 0; i--) { const j = r.int(0, i); [perm[i], perm[j]] = [perm[j], perm[i]]; } const rank = (c: string) => perm.indexOf(c); w = w.sort((x, y) => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return rank(x[i]) - rank(y[i]); return x.length - y.length; }); }
    const letters = [...new Set(w.join(''))].sort(); const sortedBy = (perm: string[]) => { const rank = new Map(perm.map((c, i) => [c, i])); for (let i = 0; i + 1 < w.length; i++) { const x = w[i], y = w[i + 1]; let k = 0; while (k < x.length && k < y.length && x[k] === y[k]) k++; if (k === x.length) continue; if (k === y.length) return false; if (rank.get(x[k])! > rank.get(y[k])!) return false; } return true; };
    let found = ''; const rec = (cur: string[], left: string[]): boolean => { if (!left.length) { if (sortedBy(cur)) { found = cur.join(''); return true; } return false; } for (let i = 0; i < left.length; i++) if (rec([...cur, left[i]], left.filter((_, j) => j !== i))) return true; return false; };
    rec([], letters); return [`${n}\n${w.join('\n')}\n`, found || 'impossible']; },
  'lru-cache': (r) => { const cap = r.int(1, 3), q = r.int(1, 25); const ops: string[] = []; const list: [number, number][] = []; const out: number[] = [];
    for (let i = 0; i < q; i++) { const k = r.int(0, 4); if (i === q - 1 || r.next() < 0.5) { ops.push(`get ${k}`); const ix = list.findIndex((e) => e[0] === k); if (ix < 0) out.push(-1); else { const [e] = list.splice(ix, 1); list.push(e); out.push(e[1]); } } else { const v = r.int(0, 9); ops.push(`put ${k} ${v}`); const ix = list.findIndex((e) => e[0] === k); if (ix >= 0) list.splice(ix, 1); else if (list.length === cap) list.shift(); list.push([k, v]); } }
    return [`${cap} ${q}\n${ops.join('\n')}\n`, out.join(' ')]; },
  'prefix-count': (r) => { const n = r.int(1, 8), q = r.int(1, 6); const w = Array.from({ length: n }, () => rw(r, r.int(1, 4), 2, 'ab')), qs = Array.from({ length: q }, () => rw(r, r.int(1, 3), 2, 'ab')); return [`${n} ${q}\n${w.join('\n')}\n${qs.join('\n')}\n`, qs.map((p) => w.filter((x) => x.startsWith(p)).length).join(' ')]; },
  'split-array': (r) => { const n = r.int(1, 8), k = r.int(1, n); const a = Array.from({ length: n }, () => r.int(1, 9)); const best = (i: number, parts: number): number => { if (parts === 1) return a.slice(i).reduce((s, v) => s + v, 0); let res = Infinity; for (let j = i + 1; j <= n - parts + 1; j++) res = Math.min(res, Math.max(a.slice(i, j).reduce((s, v) => s + v, 0), best(j, parts - 1))); return res; }; return [`${n} ${k}\n${a.join(' ')}\n`, String(best(0, k))]; },
  'edit-distance': (r) => { const a = rw(r, r.int(1, 7), 3, 'abc'), b = rw(r, r.int(1, 7), 3, 'abc'); const memo = new Map<string, number>(); const f = (i: number, j: number): number => { if (i === 0) return j; if (j === 0) return i; const k = `${i},${j}`; const h = memo.get(k); if (h !== undefined) return h; const v = a[i - 1] === b[j - 1] ? f(i - 1, j - 1) : 1 + Math.min(f(i - 1, j), f(i, j - 1), f(i - 1, j - 1)); memo.set(k, v); return v; }; return [`${a}\n${b}\n`, String(f(a.length, b.length))]; },
  'merge-accounts': (r) => { const n = r.int(1, 7); const acc = Array.from({ length: n }, () => Array.from({ length: r.int(1, 3) }, () => `e${r.int(0, 8)}`)); const groups = acc.map((e, i) => ({ mails: new Set(e), size: 1, id: i })); let g = groups.slice(); let changed = true; while (changed) { changed = false; outer: for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if ([...g[i].mails].some((m) => g[j].mails.has(m))) { g[i] = { mails: new Set([...g[i].mails, ...g[j].mails]), size: g[i].size + g[j].size, id: g[i].id }; g.splice(j, 1); changed = true; break outer; } }
    return [`${n}\n${acc.map((e) => `${e.length} ${e.join(' ')}`).join('\n')}\n`, `${g.length} ${Math.max(...g.map((x) => x.size))}`]; },
  'median-stream': (r) => { const n = r.int(1, 12); const x = Array.from({ length: n }, () => r.int(-9, 9)); const cur: number[] = [], out: number[] = []; for (const v of x) { cur.push(v); cur.sort((a, b) => a - b); out.push(cur[(cur.length - 1) >> 1]); } return [`${n}\n${x.join(' ')}\n`, out.join(' ')]; },
  'histogram-rectangle': (r) => { const n = r.int(1, 10); const h = Array.from({ length: n }, () => r.int(0, 8)); let best = 0; for (let i = 0; i < n; i++) { let mn = Infinity; for (let j = i; j < n; j++) { mn = Math.min(mn, h[j]); best = Math.max(best, mn * (j - i + 1)); } } return [`${n}\n${h.join(' ')}\n`, String(best)]; },
  'min-window': (r) => { const s = rw(r, r.int(1, 12), 4, 'abAB'), t = rw(r, r.int(1, 4), 4, 'abAB'); const ok = (w: string) => { const c = new Map<string, number>(); for (const ch of w) c.set(ch, (c.get(ch) ?? 0) + 1); for (const ch of t) { const v = c.get(ch) ?? 0; if (v <= 0) return false; c.set(ch, v - 1); } return true; }; let ans = '-1'; for (let len = 1; len <= s.length && ans === '-1'; len++) for (let st = 0; st + len <= s.length; st++) if (ok(s.slice(st, st + len))) { ans = `${len} ${st + 1}`; break; } return [`${s}\n${t}\n`, ans]; },
  'nesting-dolls': (r) => { const n = r.int(1, 8); const e = Array.from({ length: n }, () => [r.int(1, 5), r.int(1, 5)]); const f = e.map(() => 1); const ord = e.map((_, i) => i).sort((a, b) => e[a][0] - e[b][0] || e[a][1] - e[b][1]); let best = 0; for (let ii = 0; ii < n; ii++) { const i = ord[ii]; for (let jj = 0; jj < ii; jj++) { const j = ord[jj]; if (e[j][0] < e[i][0] && e[j][1] < e[i][1]) f[i] = Math.max(f[i], f[j] + 1); } best = Math.max(best, f[i]); } return [`${n}\n${e.map((x) => x.join(' ')).join('\n')}\n`, String(best)]; },
  'rain-water': (r) => { const n = r.int(1, 10); const h = Array.from({ length: n }, () => r.int(0, 6)); let s = 0; for (let i = 0; i < n; i++) s += Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - h[i]; return [`${n}\n${h.join(' ')}\n`, String(s)]; },
  'knight-dialer': (r) => { const n = r.int(1, 40); const nb = [[4, 6], [6, 8], [7, 9], [4, 8], [0, 3, 9], [], [0, 1, 7], [2, 6], [1, 3], [2, 4]]; let c = new Array<number>(10).fill(1); for (let i = 1; i < n; i++) { const nx = new Array<number>(10).fill(0); for (let d = 0; d < 10; d++) for (const e of nb[d]) nx[e] = (nx[e] + c[d]) % MODP; c = nx; } return [`${n}\n`, String(c.reduce((a, b) => (a + b) % MODP, 0))]; },
};

import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, permutation } from './code-util';

/* Themed algorithm problems: reinforcement learning (12 – 16 Dec and 27 – 30 Dec 2026)
   and the contest essentials (17 – 19 Dec 2026, before the SWERC on the 20th). */

const P = 998_244_353n;
const md = (x: bigint) => ((x % P) + P) % P;
const pw = (b: bigint, e: bigint) => { let res = 1n; b = md(b); while (e > 0n) { if (e & 1n) res = (res * b) % P; b = (b * b) % P; e >>= 1n; } return res; };
const inv = (x: bigint) => pw(x, P - 2n);

/* ---------- Reinforcement learning, first stretch ---------- */

export const gaeAdvantages: CodingProblem = {
  id: 'gae-advantages',
  title: 'Advantage Estimates',
  rating: 1400,
  tags: ['dp', 'math', 'modular arithmetic'],
  timeLimitMs: 2000,
  legend: `An agent recorded a batch of $n$ consecutive steps. At step $t$ it received reward $r_t$, and a critic estimated the value $V_t$ of the state it was in. The flag $d_t$ is 1 if the episode ended after step $t$ (and $d_n = 1$). The discount is $\\gamma = a/b$ and the trace parameter is $\\lambda = c/d$.

The temporal-difference errors are $\\delta_t = r_t + \\gamma (1 - d_t) V_{t+1} - V_t$ (with no next value after the end of an episode), and the **generalised advantage estimate** is
$$A_t = \\delta_t + \\gamma\\lambda\\,(1 - d_t)\\,A_{t+1},\\qquad A_{n+1} = 0.$$
Compute every $A_t$ **modulo $998\\,244\\,353$** (fractions are read as modular inverses).`,
  inputSpec: `The first line contains $n$, $a$, $b$, $c$, $d$ ($1 \\le n \\le 2 \\cdot 10^5$, $0 \\le a \\le b \\le 10^6$, $0 \\le c \\le d \\le 10^6$, $b, d \\ge 1$). The second line contains $r_1, \\dots, r_n$ and the third $V_1, \\dots, V_n$ (all absolute values at most $10^9$). The fourth line contains $d_1, \\dots, d_n$, each 0 or 1, with $d_n = 1$.`,
  outputSpec: `Print $A_1, \\dots, A_n$ modulo $998\\,244\\,353$, in $[0, 998\\,244\\,353)$.`,
  samples: [{ input: '3 1 2 1 1\n1 2 3\n0 0 0\n0 0 1\n', output: '249561091 499122180 3\n', note: `With $\\gamma = \\tfrac12$ and $\\lambda = 1$: $A_3 = 3$, $A_2 = 2 + \\tfrac12\\cdot 3 = \\tfrac72$ and $A_1 = 1 + \\tfrac12\\cdot\\tfrac72 = \\tfrac{11}{4}$.` }],
  generateTests() {
    const r = rng(4101);
    const gen = (n: number, endP: number) => {
      const done = Array.from({ length: n }, (_, i) => (i === n - 1 || r.next() < endP ? 1 : 0));
      const b = r.int(1, 1e6), d = r.int(1, 1e6);
      return `${n} ${r.int(0, b)} ${b} ${r.int(0, d)} ${d}\n${ints(r, n, -1e9, 1e9)}\n${ints(r, n, -1e9, 1e9)}\n${done.join(' ')}\n`;
    };
    const n = 200000;
    return [T('3 1 2 1 1\n1 2 3\n0 0 0\n0 0 1\n'), T('1 0 1 0 1\n5\n7\n1\n'), T(gen(8, 0.3)), T(gen(n, 0)), T(gen(n, 0.001)), T(gen(n, 0.5)), T(`${n} 1 1 1 1\n${ints(r, n, -1e9, 1e9)}\n${ints(r, n, -1e9, 1e9)}\n${Array.from({ length: n }, (_, i) => (i === n - 1 ? 1 : 0)).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const g = (BigInt(t[1]) * inv(BigInt(t[2]))) % P, l = (BigInt(t[3]) * inv(BigInt(t[4]))) % P, gl = (g * l) % P;
    const rw = t.slice(5, 5 + n), v = t.slice(5 + n, 5 + 2 * n), dn = t.slice(5 + 2 * n, 5 + 3 * n);
    const out = new Array<string>(n);
    let next = 0n;
    for (let i = n - 1; i >= 0; i--) {
      const delta = md(BigInt(rw[i]) + (dn[i] ? 0n : g * BigInt(v[i + 1])) - BigInt(v[i]));
      next = md(delta + (dn[i] ? 0n : gl * next));
      out[i] = String(next);
    }
    return out.join(' ');
  },
  editorial: `The recurrence for $A_t$ looks backwards in time, so evaluate it **from the last step to the first**, keeping the running value $A_{t+1}$. At the end of an episode the bootstrap term disappears, both in $\\delta_t$ and in the accumulation, which makes the episodes independent inside the batch.

All quantities are residues modulo the prime $998\\,244\\,353$: convert $\\gamma = a b^{-1}$ and $\\lambda = c d^{-1}$ with modular inverses (Fermat's little theorem), reduce negative numbers into $[0, p)$, and use 64-bit products. Total time $O(n + \\log p)$.

GAE is the estimator used with PPO. $\\lambda = 0$ gives the one-step TD error (low variance, high bias) and $\\lambda = 1$ the full Monte Carlo advantage.`,
};

export const finiteHorizonPlan: CodingProblem = {
  id: 'finite-horizon-plan',
  title: 'Planning with a Deadline',
  rating: 1300,
  tags: ['dp', 'graphs'],
  timeLimitMs: 2000,
  legend: `An agent lives in a deterministic world with $n$ states and $m$ actions. Action $j$ can be taken in state $u_j$, leads to state $v_j$ and pays a reward $w_j$ (possibly negative). Every state has at least one action. The agent starts in state 1 and must take **exactly $H$ actions**.

Find the **maximum total reward** it can collect.`,
  inputSpec: `The first line contains $n$, $m$ and $H$ ($1 \\le n \\le 500$, $1 \\le m \\le 2000$, $1 \\le H \\le 2000$). Each of the next $m$ lines contains $u_j$, $v_j$ and $w_j$ ($1 \\le u_j, v_j \\le n$, $|w_j| \\le 10^9$).`,
  outputSpec: `Print the maximum total reward.`,
  samples: [{ input: '2 3 3\n1 1 1\n1 2 0\n2 1 10\n', output: '11\n', note: `For example $1 \\to 1 \\to 2 \\to 1$ collects $1 + 0 + 10$.` }],
  generateTests() {
    const r = rng(4102);
    const build = (n: number, m: number, H: number, wmax: number) => {
      const lines = [`${n} ${m} ${H}`];
      for (let s = 1; s <= n; s++) lines.push(`${s} ${r.int(1, n)} ${r.int(-wmax, wmax)}`); // every state has an action
      for (let i = n; i < m; i++) lines.push(`${r.int(1, n)} ${r.int(1, n)} ${r.int(-wmax, wmax)}`);
      return lines.join('\n') + '\n';
    };
    return [T('2 3 3\n1 1 1\n1 2 0\n2 1 10\n'), T('1 1 1\n1 1 -5\n'), T(build(5, 10, 6, 9)), T(build(500, 2000, 2000, 1e9)), T(build(500, 500, 2000, 1e9)), T(build(2, 2000, 2000, 1e9)), T(build(500, 2000, 1, 1e9))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1], H = t[2];
    let v = new Float64Array(n + 1); // v[s] = best total reward from state s with the remaining steps
    for (let step = 0; step < H; step++) {
      const nv = new Float64Array(n + 1).fill(-Infinity);
      for (let j = 0; j < m; j++) { const u = t[3 + 3 * j], w = t[4 + 3 * j], rw = t[5 + 3 * j]; if (rw + v[w] > nv[u]) nv[u] = rw + v[w]; }
      v = nv;
    }
    return String(v[1]);
  },
  editorial: `Work **backwards in time**. Let $V_k(s)$ be the maximum reward obtainable from state $s$ with exactly $k$ actions left: $V_0(s) = 0$ and
$$V_k(u) = \\max_{\\text{actions } j \\text{ from } u}\\bigl(w_j + V_{k-1}(v_j)\\bigr).$$
Each layer is computed from the previous one by a pass over all actions, so the total time is $O(H\\cdot m) = 4 \\cdot 10^6$, with $O(n)$ memory. The answer is $V_H(1)$.

This is **finite-horizon dynamic programming**, the base of planning in reinforcement learning (value iteration is the infinite-horizon cousin). Greedily choosing the best immediate reward is wrong: in the sample the action with reward 1 loses to going through state 2, whose action pays 10. Totals reach $2 \\cdot 10^{12}$: use 64-bit integers.`,
};

export const categoricalSampling: CodingProblem = {
  id: 'categorical-sampling',
  title: 'Sampling an Action',
  rating: 1100,
  tags: ['binary search', 'prefix sums'],
  timeLimitMs: 2000,
  legend: `A policy chooses among $n$ actions with probabilities proportional to positive integer weights $w_1, \\dots, w_n$; let $W = \\sum w_i$. To sample, a random integer $u \\in [0, W)$ is drawn and the chosen action is the smallest index $i$ such that $w_1 + \\dots + w_i > u$.

For each of $q$ given values $u$, report the chosen action.`,
  inputSpec: `The first line contains $n$ and $q$ ($1 \\le n, q \\le 2 \\cdot 10^5$). The second line contains $w_1, \\dots, w_n$ ($1 \\le w_i \\le 10^9$). The third line contains $q$ integers $u_j$ with $0 \\le u_j < W$.`,
  outputSpec: `Print the $q$ chosen actions, separated by spaces.`,
  samples: [{ input: '3 4\n3 1 4\n0 2 3 7\n', output: '1 1 2 3\n', note: `The prefix sums are $3, 4, 8$: the values $0$–$2$ choose action 1, the value 3 chooses action 2, and $4$–$7$ choose action 3.` }],
  generateTests() {
    const r = rng(4103);
    const n = 200000;
    const build = (n: number, q: number, wmax: number) => { const w = Array.from({ length: n }, () => r.int(1, wmax)); const W = w.reduce((a, b) => a + b, 0); return `${n} ${q}\n${w.join(' ')}\n${Array.from({ length: q }, () => Math.floor(r.next() * W)).join(' ')}\n`; };
    return [T('3 4\n3 1 4\n0 2 3 7\n'), T('1 2\n5\n0 4\n'), T(build(8, 20, 5)), T(build(n, n, 1e9)), T(build(n, n, 3)), T(`${n} 3\n${Array.from({ length: n }, () => 1e9).join(' ')}\n0 ${n * 1e9 - 1} ${n * 5e8}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], q = t[1];
    const pre = new Float64Array(n + 1);
    for (let i = 1; i <= n; i++) pre[i] = pre[i - 1] + t[1 + i];
    const res: number[] = [];
    for (let j = 0; j < q; j++) {
      const u = t[2 + n + j];
      let lo = 1, hi = n; // smallest i with pre[i] > u
      while (lo < hi) { const mid = (lo + hi) >> 1; if (pre[mid] > u) hi = mid; else lo = mid + 1; }
      res.push(lo);
    }
    return res.join(' ');
  },
  editorial: `Each action owns a contiguous slice of $[0, W)$ whose length is its weight; the prefix sums $S_i = w_1 + \\dots + w_i$ are the right ends of the slices. The chosen action for $u$ is the first $i$ with $S_i > u$: a **binary search** on the sorted prefix sums (\`upper_bound\` in C++). Total $O(n + q \\log n)$.

The sums reach $2 \\cdot 10^{14}$, so keep them in 64 bits. This is exactly how a categorical policy, an $\\varepsilon$-greedy distribution or a softmax with integer weights is sampled from a uniform random number; for repeated sampling from fixed weights there is also the $O(1)$ alias method.`,
};

export const windowedReturn: CodingProblem = {
  id: 'windowed-return',
  title: 'Discounted Return of a Window',
  rating: 1500,
  tags: ['prefix sums', 'math', 'modular arithmetic'],
  timeLimitMs: 2000,
  legend: `A reward sequence $r_1, \\dots, r_n$ is given, with discount $\\gamma = a/b$. For a query $(l, r)$ the **discounted return of the window** is
$$G(l, r) = \\sum_{i=l}^{r} \\gamma^{\\,i-l}\\, r_i ,$$
as if the episode started at step $l$ and ended at step $r$. Answer $q$ queries modulo $998\\,244\\,353$.`,
  inputSpec: `The first line contains $n$, $q$, $a$, $b$ ($1 \\le n, q \\le 2 \\cdot 10^5$, $0 \\le a \\le b \\le 10^6$, $b \\ge 1$). The second line contains $r_1, \\dots, r_n$ ($|r_i| \\le 10^9$). Each of the next $q$ lines contains $l$ and $r$ ($1 \\le l \\le r \\le n$).`,
  outputSpec: `For each query print $G(l, r) \\bmod 998\\,244\\,353$ (in $[0, 998\\,244\\,353)$) on its own line.`,
  samples: [{ input: '4 3 1 2\n1 2 4 8\n1 4\n2 3\n3 3\n', output: '4\n4\n4\n', note: `With $\\gamma = \\tfrac12$: $1 + 1 + 1 + 1 = 4$, $2 + \\tfrac12\\cdot 4 = 4$ and $4$.` }],
  generateTests() {
    const r = rng(4104);
    const n = 200000;
    const build = (n: number, q: number, a: number, b: number) => `${n} ${q} ${a} ${b}\n${ints(r, n, -1e9, 1e9)}\n${Array.from({ length: q }, () => { const x = r.int(1, n), y = r.int(1, n); return `${Math.min(x, y)} ${Math.max(x, y)}`; }).join('\n')}\n`;
    return [T('4 3 1 2\n1 2 4 8\n1 4\n2 3\n3 3\n'), T('1 1 0 1\n7\n1 1\n'), T(build(10, 20, 3, 4)), T(build(n, n, 999999, 1000000)), T(build(n, n, 0, 5)), T(build(n, n, 1, 1)), T(build(n, n, 123456, 654321))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], q = t[1];
    const g = (BigInt(t[2]) * inv(BigInt(t[3]))) % P;
    const pows = new Array<bigint>(n + 2); pows[0] = 1n; for (let i = 1; i <= n + 1; i++) pows[i] = (pows[i - 1] * g) % P;
    const S = new Array<bigint>(n + 2).fill(0n); // S[i] = r_i + gamma * S[i + 1]
    for (let i = n; i >= 1; i--) S[i] = md(BigInt(t[3 + i]) + g * S[i + 1]);
    const res: string[] = [];
    for (let j = 0; j < q; j++) {
      const l = t[4 + n + 2 * j], r = t[5 + n + 2 * j];
      res.push(String(md(S[l] - pows[r - l + 1] * S[r + 1])));
    }
    return res.join('\n');
  },
  editorial: `Define the suffix returns $S_i = r_i + \\gamma\\, S_{i+1}$, with $S_{n+1} = 0$ (the return of the episode starting at $i$ and lasting to the end). Then the window return is the full return minus what lies beyond the window:
$$G(l, r) = S_l - \\gamma^{\\,r - l + 1}\\, S_{r+1}.$$
Precompute $S$ and the powers of $\\gamma$ in $O(n)$; every query takes $O(1)$. The fractions are residues: $\\gamma = a\\,b^{-1} \\bmod p$.

A prefix-sum solution that divides by $\\gamma^l$ is tempting but fails when $\\gamma \\equiv 0$ (for instance $a = 0$): the formulation above never needs the inverse of $\\gamma$, only that of $b$.`,
};

export const dagPolicyValue: CodingProblem = {
  id: 'dag-policy-value',
  title: 'Evaluating a Policy on a Planning Graph',
  rating: 1600,
  tags: ['dp', 'graphs', 'topological sort', 'modular arithmetic'],
  timeLimitMs: 2000,
  legend: `A Markov decision process under a fixed policy has $n$ states and $m$ possible transitions $u \\to v$, each with an integer weight $w$ and an immediate reward $\\rho$. In a non-terminal state the next transition is chosen with probability proportional to its weight among the transitions leaving that state. States without outgoing transitions are terminal and have value 0. The transition graph has **no cycles**, and the discount is $\\gamma = a/b$.

The value of a state satisfies $V(s) = \\sum_{t \\text{ from } s} \\dfrac{w_t}{W_s}\\,\\bigl(\\rho_t + \\gamma V(v_t)\\bigr)$, where $W_s$ is the total weight leaving $s$. Print $V(1), \\dots, V(n)$ modulo $998\\,244\\,353$.`,
  inputSpec: `The first line contains $n$, $m$, $a$, $b$ ($1 \\le n, m \\le 2 \\cdot 10^5$, $0 \\le a \\le b \\le 10^6$, $b \\ge 1$). Each of the next $m$ lines contains $u$, $v$, $w$, $\\rho$ ($1 \\le u, v \\le n$, $1 \\le w \\le 1000$, $|\\rho| \\le 10^9$). The graph is acyclic.`,
  outputSpec: `Print $n$ integers: the values modulo $998\\,244\\,353$, in $[0, 998\\,244\\,353)$.`,
  samples: [{ input: '3 3 1 2\n1 2 1 2\n1 3 1 4\n2 3 1 6\n', output: '499122181 6 0\n', note: `$V(3) = 0$, $V(2) = 6$ and $V(1) = \\tfrac12(2 + \\tfrac12\\cdot 6) + \\tfrac12\\cdot 4 = \\tfrac92$.` }],
  generateTests() {
    const r = rng(4105);
    const dag = (n: number, m: number) => { const p = permutation(r, n); const lines = [`${n} ${m} ${r.int(0, 1e6)} 1000000`]; for (let i = 0; i < m; i++) { const a = r.int(0, n - 2), b = r.int(a + 1, n - 1); lines.push(`${p[a]} ${p[b]} ${r.int(1, 1000)} ${r.int(-1e9, 1e9)}`); } return lines.join('\n') + '\n'; };
    const n = 200000;
    return [T('3 3 1 2\n1 2 1 2\n1 3 1 4\n2 3 1 6\n'), T('1 0 1 2\n'), T(dag(8, 14)), T(dag(n, 200000)), T(dag(1000, 200000)), T(dag(n, 1))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1];
    const g = (BigInt(t[2]) * inv(BigInt(t[3]))) % P;
    const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(m), to = new Int32Array(m), wt = new Int32Array(m), rho = new Float64Array(m), indeg = new Int32Array(n + 1), tot = new Float64Array(n + 1);
    for (let i = 0; i < m; i++) { const u = t[4 + 4 * i], v = t[5 + 4 * i]; to[i] = v; wt[i] = t[6 + 4 * i]; rho[i] = t[7 + 4 * i]; nxt[i] = head[u]; head[u] = i; indeg[v]++; tot[u] += wt[i]; }
    const order: number[] = [];
    for (let v = 1; v <= n; v++) if (!indeg[v]) order.push(v);
    for (let qi = 0; qi < order.length; qi++) for (let e = head[order[qi]]; e >= 0; e = nxt[e]) if (--indeg[to[e]] === 0) order.push(to[e]);
    const V = new Array<bigint>(n + 1).fill(0n);
    for (let k = order.length - 1; k >= 0; k--) {
      const s = order[k];
      if (head[s] < 0) continue;
      let acc = 0n;
      for (let e = head[s]; e >= 0; e = nxt[e]) acc += BigInt(wt[e]) * md(BigInt(rho[e]) + g * V[to[e]]);
      V[s] = md(md(acc) * inv(BigInt(tot[s])));
    }
    return V.slice(1).map(String).join(' ');
  },
  editorial: `Because the graph has no cycles, the Bellman equations can be solved directly: a state's value depends only on states **later** in a topological order. Compute a topological order (Kahn's algorithm) and process it **in reverse**: when we reach $s$, all its successors have their final values, so
$$V(s) = W_s^{-1} \\sum_t w_t\\,(\\rho_t + \\gamma V(v_t)) \\pmod p.$$
The inverse of $W_s$ exists because $W_s \\le 2 \\cdot 10^8 < p$ is not a multiple of $p$ (this is why the weights are small), and $\\gamma = a b^{-1}$. Time $O((n + m) + n\\log p)$.

With cycles one would have to solve a linear system instead (policy evaluation by Gaussian elimination, or iteratively by sweeping the Bellman operator until convergence).`,
};

/* ---------- Contest essentials ---------- */

export const convexHullArea: CodingProblem = {
  id: 'convex-hull-area',
  title: 'The Fence Around the Trees',
  rating: 1800,
  tags: ['geometry', 'convex hull', 'sortings'],
  timeLimitMs: 2000,
  legend: `A farmer wants to fence $n$ trees (points in the plane with integer coordinates) with the shortest possible loop: the boundary of their **convex hull**. Several trees may stand at the same point.

Print the number of **vertices** of the hull (corners; points lying in the middle of a side are not vertices, and if all points coincide the hull has 1 vertex, if they are collinear it has 2) and **twice its area**.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). Each of the next $n$ lines contains $x_i$ and $y_i$ ($|x_i|, |y_i| \\le 10^6$).`,
  outputSpec: `Print two integers: the number of vertices of the hull and twice its area.`,
  samples: [{ input: '6\n0 0\n4 0\n4 4\n0 4\n2 2\n2 0\n', output: '4 32\n', note: `The hull is the square of side 4; the points $(2,2)$ and $(2,0)$ are not vertices.` }],
  generateTests() {
    const r = rng(4201);
    const pts = (n: number, R: number) => `${n}\n${Array.from({ length: n }, () => `${r.int(-R, R)} ${r.int(-R, R)}`).join('\n')}\n`;
    const n = 200000;
    const circle = `${n}\n${Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n; return `${Math.round(1e6 * Math.cos(a))} ${Math.round(1e6 * Math.sin(a))}`; }).join('\n')}\n`;
    return [T('6\n0 0\n4 0\n4 4\n0 4\n2 2\n2 0\n'), T('1\n5 5\n'), T('3\n0 0\n1 1\n2 2\n'), T('4\n3 3\n3 3\n3 3\n3 3\n'), T(pts(10, 5)), T(pts(n, 1e6)), T(pts(n, 3)), T(circle), T(`${n}\n${Array.from({ length: n }, (_, i) => `${i % 1000} ${Math.floor(i / 1000)}`).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const pts: number[][] = [];
    for (let i = 0; i < n; i++) pts.push([t[1 + 2 * i], t[2 + 2 * i]]);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const u = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (u.length === 1) return '1 0';
    const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const hull: number[][] = [];
    for (let pass = 0; pass < 2; pass++) {
      const start = hull.length;
      for (const p of pass ? u.slice().reverse() : u) {
        while (hull.length >= start + 2 && cross(hull[hull.length - 2], hull[hull.length - 1], p) <= 0) hull.pop();
        hull.push(p);
      }
      hull.pop();
    }
    let area2 = 0;
    for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length]; area2 += a[0] * b[1] - a[1] * b[0]; }
    return `${hull.length} ${Math.abs(area2)}`;
  },
  editorial: `**Andrew's monotone chain** builds the hull in $O(n \\log n)$. Sort the points by $x$ (then $y$), and remove duplicates. Sweep left to right keeping a stack: before pushing a point $p$, pop the last point while the last two points of the stack and $p$ do not make a strict **left turn**, i.e. while the cross product $(b - a) \\times (p - a) \\le 0$. This gives the lower hull; do the same sweeping right to left for the upper hull, and join them (dropping the duplicated endpoints). Using $\\le 0$ rather than $< 0$ removes collinear points, so only true corners remain.

Twice the area comes from the shoelace formula, $\\sum_i (x_i y_{i+1} - x_{i+1} y_i)$, which stays an integer (the coordinates are at most $10^6$, so cross products reach $4 \\cdot 10^{12}$, fine in 64 bits). Degenerate inputs, a single point or a line, are the classic pitfalls.`,
};

export const rangeAddRangeSum: CodingProblem = {
  id: 'range-add-range-sum',
  title: 'Adding and Counting Along a Road',
  rating: 1900,
  tags: ['data structures', 'segment tree', 'fenwick tree'],
  timeLimitMs: 2000,
  legend: `A road has $n$ sections with initial amounts $a_1, \\dots, a_n$ of salt. You must process $q$ operations of two kinds:
- \`1 l r x\`: spread $x$ units of salt on **each** section from $l$ to $r$ (add $x$ to $a_l, \\dots, a_r$);
- \`2 l r\`: report the **total** amount of salt on the sections from $l$ to $r$.`,
  inputSpec: `The first line contains $n$ and $q$ ($1 \\le n, q \\le 2 \\cdot 10^5$). The second line contains $a_1, \\dots, a_n$ ($0 \\le a_i \\le 10^6$). Each of the next $q$ lines is an operation, with $1 \\le l \\le r \\le n$ and $1 \\le x \\le 1000$.`,
  outputSpec: `For each operation of the second kind print the answer on its own line.`,
  samples: [{ input: '5 4\n1 2 3 4 5\n2 1 5\n1 2 4 10\n2 1 3\n2 4 5\n', output: '15\n26\n19\n', note: `After adding 10 to sections 2–4 the array is $1, 12, 13, 14, 5$.` }],
  generateTests() {
    const r = rng(4202);
    const build = (n: number, q: number, pAdd: number) => {
      const lines = [`${n} ${q}`, ints(r, n, 0, 1e6)];
      for (let i = 0; i < q; i++) { const a = r.int(1, n), b = r.int(1, n), l = Math.min(a, b), h = Math.max(a, b); lines.push(r.next() < pAdd ? `1 ${l} ${h} ${r.int(1, 1000)}` : `2 ${l} ${h}`); }
      return lines.join('\n') + '\n';
    };
    const n = 200000;
    return [T('5 4\n1 2 3 4 5\n2 1 5\n1 2 4 10\n2 1 3\n2 4 5\n'), T('1 2\n7\n1 1 1 5\n2 1 1\n'), T(build(10, 30, 0.5)), T(build(n, n, 0.5)), T(build(n, n, 0.95)), T(build(n, n, 0.05)), T(`${n} ${n}\n${ints(r, n, 1e6, 1e6)}\n${Array.from({ length: n }, (_, i) => (i % 2 ? `2 1 ${n}` : `1 1 ${n} 1000`)).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], q = t[1];
    const b1 = new Float64Array(n + 2), b2 = new Float64Array(n + 2); // sum of the first i entries = pre0[i] + i * B1(i) - B2(i)
    const upd = (bit: Float64Array, i: number, v: number) => { for (; i <= n; i += i & -i) bit[i] += v; };
    const qry = (bit: Float64Array, i: number) => { let s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; };
    const pre0 = new Float64Array(n + 1);
    for (let i = 1; i <= n; i++) pre0[i] = pre0[i - 1] + t[1 + i];
    const prefix = (i: number) => pre0[i] + i * qry(b1, i) - qry(b2, i);
    const res: number[] = [];
    let pos = 2 + n;
    for (let j = 0; j < q; j++) {
      if (t[pos] === 1) {
        const l = t[pos + 1], r = t[pos + 2], x = t[pos + 3]; pos += 4;
        upd(b1, l, x); upd(b1, r + 1, -x); upd(b2, l, x * (l - 1)); upd(b2, r + 1, -x * r);
      } else { const l = t[pos + 1], r = t[pos + 2]; pos += 3; res.push(prefix(r) - prefix(l - 1)); }
    }
    return res.join('\n');
  },
  editorial: `A **segment tree with lazy propagation** handles both operations in $O(\\log n)$: each node stores the sum of its segment and a pending "add $x$ to every element" tag, pushed down to the children only when needed.

A neat alternative uses **two Fenwick trees**. Let $d_i = a_i - a_{i-1}$ be the difference array, so that a range add touches only $d_l$ and $d_{r+1}$. The prefix sum of the array is $\\sum_{j \\le i} (i - j + 1) d_j = (i+1)\\sum_{j \\le i} d_j - \\sum_{j \\le i} j\\,d_j$, so keeping two Fenwick trees, one for $d_j$ and one for $j\\,d_j$, gives any prefix sum in $O(\\log n)$. The answer to a range query is a difference of two prefix sums.

The totals reach $2 \\cdot 10^5 \\cdot 2\\cdot10^5\\cdot 1000 = 4 \\cdot 10^{13}$, so 64-bit integers are needed (the constraints keep them below $2^{63}$).`,
};

export const bipartiteMatching: CodingProblem = {
  id: 'bipartite-matching',
  title: 'Pairing Students and Projects',
  rating: 2100,
  tags: ['graphs', 'matching', 'flows'],
  timeLimitMs: 2000,
  legend: `There are $n$ students and $m$ projects. Each student is willing to do some of the projects, given as a list of pairs (student, project). Every student can be assigned to at most one project and every project to at most one student.

Find the **largest number** of students that can be assigned a project they are willing to do.`,
  inputSpec: `The first line contains $n$, $m$ and $e$ ($1 \\le n, m \\le 10^5$, $0 \\le e \\le 2 \\cdot 10^5$). Each of the next $e$ lines contains a student $s$ and a project $p$ ($1 \\le s \\le n$, $1 \\le p \\le m$); pairs may repeat.`,
  outputSpec: `Print the size of a maximum matching.`,
  samples: [{ input: '3 3 4\n1 1\n1 2\n2 1\n3 3\n', output: '3\n', note: `Student 1 takes project 2, student 2 takes project 1 and student 3 takes project 3.` }],
  generateTests() {
    const r = rng(4203);
    const bip = (n: number, m: number, e: number) => `${n} ${m} ${e}\n${Array.from({ length: e }, () => `${r.int(1, n)} ${r.int(1, m)}`).join('\n')}\n`;
    const N = 100000;
    const chain = `${N} ${N} ${2 * N - 1}\n${[...Array.from({ length: N }, (_, i) => `${i + 1} ${i + 1}`), ...Array.from({ length: N - 1 }, (_, i) => `${i + 1} ${i + 2}`)].join('\n')}\n`;
    return [T('3 3 4\n1 1\n1 2\n2 1\n3 3\n'), T('1 1 0\n'), T(bip(6, 6, 9)), T(bip(N, N, 200000)), T(bip(N, N, 100000)), T(bip(1000, N, 200000)), T(bip(N, 500, 200000)), T(chain)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1], e = t[2];
    const start = new Int32Array(n + 2);
    for (let i = 0; i < e; i++) start[t[3 + 2 * i] + 1]++;
    for (let i = 1; i <= n + 1; i++) start[i] += start[i - 1];
    const adj = new Int32Array(e), fill = Int32Array.from(start);
    for (let i = 0; i < e; i++) adj[fill[t[3 + 2 * i]]++] = t[4 + 2 * i];
    const matchL = new Int32Array(n + 1), matchR = new Int32Array(m + 1), dist = new Int32Array(n + 1), it = new Int32Array(n + 1), via = new Int32Array(n + 1);
    const INF = 1 << 30;
    let size = 0;
    for (;;) {
      // BFS from the free students, layering the alternating paths
      const queue: number[] = [];
      for (let u = 1; u <= n; u++) { dist[u] = matchL[u] ? INF : 0; if (!matchL[u]) queue.push(u); }
      let found = false;
      for (let qi = 0; qi < queue.length; qi++) {
        const u = queue[qi];
        for (let k = start[u]; k < start[u + 1]; k++) { const w = matchR[adj[k]]; if (!w) found = true; else if (dist[w] === INF) { dist[w] = dist[u] + 1; queue.push(w); } }
      }
      if (!found) break;
      for (let u = 1; u <= n; u++) it[u] = start[u];
      for (let root = 1; root <= n; root++) {
        if (matchL[root]) continue;
        const stack = [root];
        while (stack.length) {
          const u = stack[stack.length - 1];
          if (it[u] < start[u + 1]) {
            const v = adj[it[u]++], w = matchR[v];
            if (!w) { // free project: flip the whole alternating path
              via[u] = v;
              for (const x of stack) { matchL[x] = via[x]; matchR[via[x]] = x; }
              size++; stack.length = 0;
            } else if (dist[w] === dist[u] + 1) { via[u] = v; stack.push(w); }
          } else { dist[u] = INF; stack.pop(); }
        }
      }
    }
    return String(size);
  },
  editorial: `This is **maximum bipartite matching**. The simple augmenting-path algorithm (Kuhn) finds, for each student in turn, an alternating path to a free project and flips it; it takes $O(n e)$ in the worst case, too slow for $10^5$ vertices.

**Hopcroft–Karp** works in phases. In each phase, a breadth-first search from all free students layers the graph by alternating-path length; then depth-first searches along the layers find a **maximal set of vertex-disjoint shortest augmenting paths**, all of which are flipped at once. The shortest augmenting path length strictly increases from phase to phase, and a counting argument shows that there are $O(\\sqrt{n})$ phases, for a total of $O(e\\sqrt{n})$.

Matching is also a special case of maximum flow (source to students, students to projects, projects to sink, all capacities 1), and by König's theorem its size equals the size of a minimum vertex cover. The depth-first searches here use an explicit stack so that long alternating chains do not overflow the call stack.`,
};

/* ---------- Reinforcement learning, second stretch ---------- */

export const greedyArmTracker: CodingProblem = {
  id: 'greedy-arm-tracker',
  title: 'The Greedy Choice, Pull by Pull',
  rating: 1700,
  tags: ['data structures', 'segment tree', 'math'],
  timeLimitMs: 2000,
  legend: `A bandit has $K$ arms. A greedy agent pulls arms in a given order and observes an integer reward each time. After every pull it considers the arm with the **highest average reward so far** among the arms pulled at least once (ties are broken in favour of the smallest index).

For each pull, print which arm is considered best right after it.`,
  inputSpec: `The first line contains $K$ and $T$ ($1 \\le K \\le 2 \\cdot 10^5$, $1 \\le T \\le 2 \\cdot 10^5$). Each of the next $T$ lines contains the arm $k$ ($1 \\le k \\le K$) and the reward $x$ ($-1000 \\le x \\le 1000$).`,
  outputSpec: `Print $T$ integers: the best arm after each pull, separated by spaces.`,
  samples: [{ input: '3 4\n1 5\n2 3\n2 4\n1 -4\n', output: '1 1 1 2\n', note: `After the last pull arm 1 averages $0.5$ while arm 2 averages $3.5$.` }],
  generateTests() {
    const r = rng(4301);
    const build = (K: number, T2: number, xr: number) => `${K} ${T2}\n${Array.from({ length: T2 }, () => `${r.int(1, K)} ${r.int(-xr, xr)}`).join('\n')}\n`;
    const n = 200000;
    return [T('3 4\n1 5\n2 3\n2 4\n1 -4\n'), T('1 2\n1 -3\n1 7\n'), T(build(4, 12, 5)), T(build(n, n, 1000)), T(build(10, n, 1000)), T(build(1000, n, 1)), T(build(2, n, 1000)), T(`${n} ${n}\n${Array.from({ length: n }, (_, i) => `${i + 1} ${i % 2 ? 1000 : -1000}`).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const K = t[0], Tn = t[1];
    const cnt = new Float64Array(K + 1), sum = new Float64Array(K + 1);
    let size = 1; while (size < K) size *= 2;
    const tree = new Int32Array(2 * size); // index of the best arm in the segment, 0 for none
    const better = (a: number, b: number) => { // is arm a strictly better than arm b? (unpulled arms are worth nothing)
      if (!a) return false; if (!b) return true;
      const l = sum[a] * cnt[b], r = sum[b] * cnt[a];
      return l > r || (l === r && a < b);
    };
    const res: number[] = [];
    for (let i = 0; i < Tn; i++) {
      const k = t[2 + 2 * i], x = t[3 + 2 * i];
      cnt[k]++; sum[k] += x;
      let p = size + k - 1;
      tree[p] = k;
      for (p >>= 1; p >= 1; p >>= 1) { const a = tree[2 * p], b = tree[2 * p + 1]; tree[p] = better(b, a) ? b : a; }
      res.push(tree[1]);
    }
    return res.join(' ');
  },
  editorial: `Keeping only "the current best arm" is not enough: when the **best arm itself** receives a poor reward its average drops, and some other arm, which we have not tracked, may take over. The best arm must therefore be recomputed over all arms after every update.

Store the arms in the leaves of a **segment tree** whose internal nodes keep the better of their two children; after a pull only the path from the changed leaf to the root has to be recomputed, in $O(\\log K)$. Comparing averages $s_a/c_a$ and $s_b/c_b$ by cross-multiplication, $s_a c_b$ against $s_b c_a$, avoids rounding errors (the products stay below $4 \\cdot 10^{13}$), and the tie-break on the index makes the order a total one. Unpulled arms ($c = 0$) are ignored.

This is the greedy rule whose weakness the bandit puzzles of this week illustrate: it never explores, so a few unlucky first rewards can lock it on a bad arm.`,
};

export const minimaxTree: CodingProblem = {
  id: 'minimax-tree',
  title: 'The Value of a Game Tree',
  rating: 1400,
  tags: ['trees', 'dp', 'games'],
  timeLimitMs: 2000,
  legend: `A two-player game is played on a rooted tree whose root is node 1. A token starts at the root and the players move it alternately to a child; Max moves first (so Max moves from nodes at even depth, the root having depth 0, and Min from nodes at odd depth). When the token reaches a **leaf**, the game ends and the leaf's value is paid by Min to Max. Max wants to maximise it, Min to minimise it, and both play perfectly.

Find the value of the game.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains $p_2, \\dots, p_n$ with $1 \\le p_i < i$ (empty if $n = 1$): the parent of node $i$. The third line contains $n$ integers $v_i$ ($|v_i| \\le 10^9$); only the values of the leaves matter.`,
  outputSpec: `Print the value of the game.`,
  samples: [{ input: '5\n1 1 2 2\n0 0 5 3 8\n', output: '5\n', note: `Node 2 is a Min node with leaves worth 3 and 8, so it is worth 3. At the root Max chooses between 3 and the leaf worth 5.` }],
  generateTests() {
    const r = rng(4302);
    const tree = (n: number, shape: 'random' | 'path' | 'star') => { const par = Array.from({ length: n - 1 }, (_, i) => { const v = i + 2; return shape === 'path' ? v - 1 : shape === 'star' ? 1 : r.int(1, v - 1); }); return `${n}\n${par.join(' ')}\n${ints(r, n, -1e9, 1e9)}\n`; };
    const n = 200000;
    return [T('5\n1 1 2 2\n0 0 5 3 8\n'), T('1\n\n7\n'), T(tree(10, 'random')), T(tree(n, 'random')), T(tree(n, 'path')), T(tree(n, 'star')), T(`${n}\n${Array.from({ length: n - 1 }, (_, i) => Math.max(1, Math.floor((i + 2) / 2))).join(' ')}\n${ints(r, n, -1e9, 1e9)}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const par = new Int32Array(n + 1), depth = new Int32Array(n + 1);
    for (let i = 2; i <= n; i++) { par[i] = t[i - 1]; depth[i] = depth[par[i]] + 1; }
    const val = new Float64Array(n + 1), seen = new Uint8Array(n + 1); // seen: the node has at least one child
    for (let i = 1; i <= n; i++) val[i] = t[n + i - 1];
    for (let i = n; i >= 2; i--) {
      const p = par[i];
      if (!seen[p]) { seen[p] = 1; val[p] = val[i]; } else val[p] = depth[p] % 2 === 0 ? Math.max(val[p], val[i]) : Math.min(val[p], val[i]);
    }
    return String(val[1]);
  },
  editorial: `This is the **minimax** rule of game search. The value of a leaf is given; the value of a Max node is the maximum of its children's values, and that of a Min node is the minimum. Because every parent has a smaller number than its children, processing the nodes from $n$ down to 2 and folding each node's value into its parent finishes all the children of a node before the node is used: no recursion is needed (a path of $2 \\cdot 10^5$ nodes would overflow the stack of a recursive solution).

The depth parity decides whether the parent takes a maximum or a minimum. Minimax is the backbone of game-playing programs; alpha–beta pruning speeds it up, and Monte Carlo tree search, used by AlphaGo and AlphaZero, replaces exhaustive search with sampling guided by a learned policy and value.`,
};

export const optionsZeroOne: CodingProblem = {
  id: 'options-zero-one',
  title: 'Free Options',
  rating: 1500,
  tags: ['graphs', 'shortest paths', '0-1 bfs', 'deque'],
  timeLimitMs: 2000,
  legend: `In a world with $n$ states, an agent moves along $m$ directed transitions. Each is either a **primitive action**, costing 1 step, or an **option** (a learned macro-action that is already available), costing 0 steps. The agent starts in state 1.

For every state, find the **minimum number of steps** needed to reach it.`,
  inputSpec: `The first line contains $n$ and $m$ ($1 \\le n, m \\le 2 \\cdot 10^5$). Each of the next $m$ lines contains $u$, $v$ and $c$ ($1 \\le u, v \\le n$, $c \\in \\{0, 1\\}$): a transition $u \\to v$ costing $c$.`,
  outputSpec: `Print $n$ integers, the minimum costs to states $1, \\dots, n$, with $-1$ for unreachable states.`,
  samples: [{ input: '4 4\n1 2 1\n2 3 0\n1 3 1\n3 4 1\n', output: '0 1 1 2\n' }],
  generateTests() {
    const r = rng(4303);
    const build = (n: number, m: number, p0: number) => `${n} ${m}\n${Array.from({ length: m }, () => `${r.int(1, n)} ${r.int(1, n)} ${r.next() < p0 ? 0 : 1}`).join('\n')}\n`;
    const n = 200000;
    return [T('4 4\n1 2 1\n2 3 0\n1 3 1\n3 4 1\n'), T('1 1\n1 1 0\n'), T(build(8, 14, 0.4)), T(build(n, n, 0.5)), T(build(n, 200000, 0.9)), T(build(1000, 200000, 0.3)), T(`${n} ${n - 1}\n${Array.from({ length: n - 1 }, (_, i) => `${i + 1} ${i + 2} ${i % 3 ? 0 : 1}`).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1];
    const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(m), to = new Int32Array(m), cost = new Uint8Array(m);
    for (let i = 0; i < m; i++) { const u = t[2 + 3 * i]; to[i] = t[3 + 3 * i]; cost[i] = t[4 + 3 * i]; nxt[i] = head[u]; head[u] = i; }
    const dist = new Int32Array(n + 1).fill(-1);
    // deque with room for pushes at both ends
    const dq = new Int32Array(4 * (m + n) + 8); let lo = 2 * (m + n) + 4, hi = lo; // elements are dq[lo..hi)
    const dd = new Int32Array(n + 1).fill(1 << 30); dd[1] = 0; dq[hi++] = 1;
    while (lo < hi) {
      const u = dq[lo++];
      if (dist[u] >= 0) continue;
      dist[u] = dd[u];
      for (let e = head[u]; e >= 0; e = nxt[e]) {
        const v = to[e], nd = dd[u] + cost[e];
        if (nd < dd[v] && dist[v] < 0) { dd[v] = nd; if (cost[e]) dq[hi++] = v; else dq[--lo] = v; }
      }
    }
    return Array.from(dist.slice(1)).join(' ');
  },
  editorial: `With costs in $\\{0, 1\\}$ there is no need for Dijkstra's priority queue: the **0–1 BFS** keeps a double-ended queue. Take the vertex at the front; when relaxing an edge of cost 0 push the neighbour to the **front**, and when the cost is 1 push it to the **back**. The deque always holds vertices in non-decreasing order of tentative distance with at most two distinct values, so each vertex is finalised the first time it is popped. Time $O(n + m)$.

In reinforcement learning an *option* (Sutton, Precup and Singh) is a temporally extended action; planning with options is shortest-path search in a graph where a macro-action is a single edge, sometimes with a different cost than the primitive steps it spans.`,
};

export const topKReplay: CodingProblem = {
  id: 'top-k-replay',
  title: 'The Most Surprising Memories',
  rating: 1700,
  tags: ['data structures', 'fenwick tree', 'binary search'],
  timeLimitMs: 2000,
  legend: `A replay buffer keeps the last $W$ transitions; each has a positive integer **priority** (how surprising it was). Transitions arrive one at a time, and when the buffer is full the oldest is discarded.

After each arrival, report the **sum of the $k$ largest priorities** in the buffer (or the sum of all of them if fewer than $k$ are stored).`,
  inputSpec: `The first line contains $n$, $W$ and $k$ ($1 \\le n \\le 2 \\cdot 10^5$, $1 \\le W, k \\le n$). The second line contains the priorities $p_1, \\dots, p_n$ ($1 \\le p_i \\le 10^9$) in arrival order.`,
  outputSpec: `Print $n$ integers, the sum after each arrival, separated by spaces.`,
  samples: [{ input: '5 3 2\n5 1 4 2 8\n', output: '5 6 9 6 12\n', note: `The buffer contents are $\\{5\\}$, $\\{5,1\\}$, $\\{5,1,4\\}$, $\\{1,4,2\\}$, $\\{4,2,8\\}$.` }],
  generateTests() {
    const r = rng(4304);
    const n = 200000;
    const build = (nn: number, W: number, k: number, hi: number) => `${nn} ${W} ${k}\n${ints(r, nn, 1, hi)}\n`;
    return [T('5 3 2\n5 1 4 2 8\n'), T('1 1 1\n9\n'), T(build(12, 5, 3, 9)), T(build(n, 1000, 10, 1e9)), T(build(n, 100000, 50000, 1e9)), T(build(n, n, 1, 1e9)), T(build(n, 5, n, 1e9)), T(build(n, 70000, 30000, 3)), T(`${n} 1000 100\n${Array.from({ length: n }, (_, i) => i + 1).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], W = t[1], k = t[2];
    const p = t.slice(3, 3 + n);
    const vals = [...new Set(p)].sort((a, b) => a - b);
    const rank = new Map(vals.map((v, i) => [v, i + 1]));
    const M = vals.length;
    const cnt = new Float64Array(M + 1), sm = new Float64Array(M + 1);
    let LOG = 1; while (1 << LOG <= M) LOG++;
    const upd = (i: number, dc: number, ds: number) => { for (; i <= M; i += i & -i) { cnt[i] += dc; sm[i] += ds; } };
    let total = 0, size = 0;
    const res: number[] = [];
    for (let i = 0; i < n; i++) {
      upd(rank.get(p[i])!, 1, p[i]); total += p[i]; size++;
      if (i >= W) { const o = p[i - W]; upd(rank.get(o)!, -1, -o); total -= o; size--; }
      const smallest = Math.max(0, size - k); // the elements to leave out: the `smallest` smallest ones
      let pos = 0, rem = smallest, taken = 0;
      for (let b = LOG; b >= 0; b--) { const np = pos + (1 << b); if (np <= M && cnt[np] <= rem) { pos = np; rem -= cnt[np]; taken += sm[np]; } }
      if (rem > 0) taken += rem * vals[pos]; // partly into the next distinct value
      res.push(total - taken);
    }
    return res.join(' ');
  },
  editorial: `Keep the contents of the buffer in a **Fenwick tree indexed by compressed priority** that stores, for every distinct value, how many entries have it and their sum. Inserting and deleting an entry are point updates.

The sum of the $k$ largest equals the total minus the sum of the $s = \\max(0, \\text{size} - k)$ **smallest** entries. To get that, descend the Fenwick tree like a binary search: jump to the largest position whose prefix count is at most $s$, collecting counts and sums; whatever is left of $s$ comes from the next distinct value (which has enough copies), contributing $\\text{remaining} \\times \\text{value}$. Each arrival costs $O(\\log n)$.

Two multisets, a "top" part of size $k$ and a "rest", also work but need careful rebalancing when the departing entry belongs to the top part. This is the data structure behind rank-based prioritised experience replay.`,
};

export const winRl1Code: CodingProblem[] = [gaeAdvantages, finiteHorizonPlan, categoricalSampling, windowedReturn, dagPolicyValue];
export const winSwercCode: CodingProblem[] = [convexHullArea, rangeAddRangeSum, bipartiteMatching];
export const winRl2Code: CodingProblem[] = [greedyArmTracker, minimaxTree, optionsZeroOne, topKReplay];

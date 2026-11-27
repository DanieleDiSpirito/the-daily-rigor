import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, permutation } from './code-util';

/* Winter algorithm problems for the ordinary days, first half. */

const MOD = 1_000_000_007;

export const majorityVote: CodingProblem = {
  id: 'majority-vote',
  title: 'The Clear Winner',
  rating: 1000,
  tags: ['arrays', 'counting', 'greedy'],
  timeLimitMs: 2000,
  legend: `A committee of $n$ members each votes for a candidate, identified by a number. A candidate is the **clear winner** if they receive strictly more than half of all the votes.

Find the clear winner, if there is one.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains $n$ integers $a_i$ ($1 \\le a_i \\le 10^9$), the votes.`,
  outputSpec: `Print the winner, or $-1$ if there is none.`,
  samples: [{ input: '5\n3 3 4 3 2\n', output: '3\n' }, { input: '4\n1 2 1 2\n', output: '-1\n', note: `Each candidate has exactly half of the votes, which is not enough.` }],
  generateTests() {
    const r = rng(3701);
    const n = 200000;
    const out = [T('5\n3 3 4 3 2\n'), T('4\n1 2 1 2\n'), T('1\n9\n'), T(`12\n${ints(r, 12, 1, 3)}\n`)];
    out.push(T(`${n}\n${Array.from({ length: n }, () => 7).join(' ')}\n`));
    out.push(T(`${n}\n${Array.from({ length: n }, (_, i) => (i < n / 2 ? 5 : r.int(6, 1e9))).join(' ')}\n`));
    out.push(T(`${n}\n${Array.from({ length: n }, (_, i) => (i < n / 2 + 1 ? 5 : r.int(6, 1e9))).join(' ')}\n`));
    out.push(T(`${n}\n${Array.from({ length: n }, (_, i) => (i % 2 ? 4 : 9)).join(' ')}\n`));
    out.push(T(`${n}\n${ints(r, n, 1, 1e9)}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    let cand = 0, c = 0;
    for (let i = 1; i <= n; i++) { if (c === 0) { cand = t[i]; c = 1; } else c += t[i] === cand ? 1 : -1; }
    let cnt = 0;
    for (let i = 1; i <= n; i++) if (t[i] === cand) cnt++;
    return String(cnt * 2 > n ? cand : -1);
  },
  editorial: `Counting each candidate in a hash map works in $O(n)$. There is also an $O(1)$-memory trick, the **Boyer–Moore majority vote**: keep a current candidate and a counter; a vote for the candidate increments the counter, a vote for anyone else decrements it, and when the counter is 0 the next vote becomes the candidate. Pairs of different votes cancel out, so a strict majority (which cannot be cancelled by the rest) survives.

The survivor is only a *candidate*: a second pass must verify that it really has more than $n/2$ votes.`,
};

export const kthAncestor: CodingProblem = {
  id: 'kth-ancestor',
  title: 'Family Ties',
  rating: 1600,
  tags: ['trees', 'binary lifting', 'data structures'],
  timeLimitMs: 2000,
  legend: `A family tree has $n$ people numbered $1, \\dots, n$; person 1 is the founder, and every other person $i$ has a parent $p_i < i$. For a query $(v, k)$ report the **$k$-th ancestor** of person $v$: the parent for $k=1$, the grandparent for $k=2$, and so on.`,
  inputSpec: `The first line contains $n$ and $q$ ($1 \\le n, q \\le 2 \\cdot 10^5$). The second line contains $p_2, \\dots, p_n$ (with $1 \\le p_i < i$; it is empty if $n = 1$). Each of the next $q$ lines contains $v$ and $k$ ($1 \\le v \\le n$, $1 \\le k \\le n$).`,
  outputSpec: `For each query print the person, or $-1$ if the ancestor does not exist.`,
  samples: [{ input: '5 3\n1 1 2 2\n5 1\n5 2\n5 3\n', output: '2\n1\n-1\n', note: `The ancestors of 5 are 2, then 1, and then nobody.` }],
  generateTests() {
    const r = rng(3702);
    const out = [T('5 3\n1 1 2 2\n5 1\n5 2\n5 3\n'), T('1 1\n\n1 1\n')];
    const tree = (n: number, q: number, shape: 'random' | 'path' | 'deep') => {
      const par = Array.from({ length: n - 1 }, (_, i) => { const v = i + 2; return shape === 'path' ? v - 1 : shape === 'deep' ? r.int(Math.max(1, v - 3), v - 1) : r.int(1, v - 1); });
      const lines = [`${n} ${q}`, par.join(' ')];
      for (let i = 0; i < q; i++) lines.push(`${r.int(1, n)} ${shape === 'random' ? r.int(1, 20) : r.int(1, n)}`);
      return lines.join('\n') + '\n';
    };
    out.push(T(tree(10, 20, 'random')), T(tree(10, 20, 'path')));
    for (const shape of ['random', 'path', 'deep'] as const) out.push(T(tree(200000, 200000, shape)));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], q = t[1];
    let LOG = 1; while (1 << LOG <= n) LOG++;
    const up: Int32Array[] = Array.from({ length: LOG }, () => new Int32Array(n + 1));
    for (let i = 2; i <= n; i++) up[0][i] = t[i];
    for (let j = 1; j < LOG; j++) for (let i = 1; i <= n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
    const res: number[] = [];
    for (let i = 0; i < q; i++) {
      let v = t[1 + n + 2 * i], k = t[2 + n + 2 * i];
      for (let j = 0; j < LOG && v > 0; j++) if (k >> j & 1) v = up[j][v];
      res.push(k >> LOG ? -1 : v > 0 ? v : -1);
    }
    return res.join('\n');
  },
  editorial: `Walking up $k$ steps for each query costs $O(n)$ per query on a path-like tree, too slow. **Binary lifting** precomputes $up[j][v]$, the $2^j$-th ancestor of $v$, by $up[j][v] = up[j-1][\\,up[j-1][v]\\,]$ with the convention that the "parent" of the founder is a dummy node 0 which is its own parent. Then the $k$-th ancestor is reached by jumping $2^j$ for every bit $j$ set in $k$: $O(\\log n)$ per query after $O(n \\log n)$ preprocessing.

If at any moment we fall off the tree (reach 0) the answer is $-1$; so is it when $k$ exceeds $n$ or more generally has bits beyond the table. The same table also gives the lowest common ancestor of two nodes.`,
};

export const medianCost: CodingProblem = {
  id: 'median-cost',
  title: 'The Fairest Meeting Point',
  rating: 1100,
  tags: ['sortings', 'math', 'greedy'],
  timeLimitMs: 2000,
  legend: `$n$ friends live at positions $a_1, \\dots, a_n$ along a straight road. They want to meet at some point $x$ of the road (any real number) so that the **total distance** $\\sum_i |a_i - x|$ walked is as small as possible.

Print this minimum total distance.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains $n$ integers $a_i$ ($-10^9 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the minimum total distance.`,
  samples: [{ input: '5\n1 2 3 10 4\n', output: '11\n', note: `Meeting at the median, 3: $2 + 1 + 0 + 7 + 1 = 11$.` }],
  generateTests() {
    const r = rng(3703);
    const n = 200000;
    return [T('5\n1 2 3 10 4\n'), T('1\n-7\n'), T('2\n-5 5\n'), T(`10\n${ints(r, 10, -20, 20)}\n`), T(`${n}\n${ints(r, n, -1e9, 1e9)}\n`),
      T(`${n}\n${Array.from({ length: n }, (_, i) => (i % 2 ? 1e9 : -1e9)).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, () => 5).join(' ')}\n`), T(`${n - 1}\n${Array.from({ length: n - 1 }, (_, i) => i).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const a = t.slice(1, 1 + n).sort((x, y) => x - y);
    const m = a[n >> 1];
    let s = 0;
    for (const x of a) s += Math.abs(x - m);
    return String(s);
  },
  editorial: `The function $f(x) = \\sum |a_i - x|$ is convex and piecewise linear. Moving $x$ to the right of a point decreases the distance to the points at its right and increases it for the others, so the slope is (number of points $\\le x$) minus (number of points $> x$), and it changes sign at the **median**. Sort the positions, take $x = a_{\\lfloor n/2 \\rfloor}$ and sum the distances. Totals reach $2 \\cdot 10^{14}$, so use 64-bit integers; the mean, by contrast, minimises the sum of *squares* of the distances.`,
};

export const slidingWindowMax: CodingProblem = {
  id: 'sliding-window-max',
  title: 'The Highest Peak in View',
  rating: 1300,
  tags: ['data structures', 'deque', 'two pointers'],
  timeLimitMs: 2000,
  legend: `A hiker walks along a trail with $n$ checkpoints of altitudes $a_1, \\dots, a_n$. At each position the hiker sees only the next $k$ checkpoints (the current one included). For each starting checkpoint $i$ with $i + k - 1 \\le n$, report the **highest altitude** among $a_i, \\dots, a_{i+k-1}$.`,
  inputSpec: `The first line contains $n$ and $k$ ($1 \\le k \\le n \\le 2 \\cdot 10^5$). The second line contains $n$ integers $a_i$ ($-10^9 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the $n - k + 1$ maxima, separated by spaces.`,
  samples: [{ input: '5 3\n1 3 -1 -3 5\n', output: '3 3 5\n' }],
  generateTests() {
    const r = rng(3704);
    const n = 200000;
    const out = [T('5 3\n1 3 -1 -3 5\n'), T('1 1\n4\n'), T(`12 4\n${ints(r, 12, -9, 9)}\n`)];
    for (const k of [1, 2, 1000, 100000, n]) out.push(T(`${n} ${k}\n${ints(r, n, -1e9, 1e9)}\n`));
    out.push(T(`${n} 5000\n${Array.from({ length: n }, (_, i) => i).join(' ')}\n`), T(`${n} 5000\n${Array.from({ length: n }, (_, i) => n - i).join(' ')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], k = t[1];
    const dq = new Int32Array(n);
    let h = 0, tl = 0;
    const res: number[] = [];
    for (let i = 0; i < n; i++) {
      while (tl > h && t[2 + dq[tl - 1]] <= t[2 + i]) tl--;
      dq[tl++] = i;
      if (dq[h] <= i - k) h++;
      if (i >= k - 1) res.push(t[2 + dq[h]]);
    }
    return res.join(' ');
  },
  editorial: `A **monotonic deque** keeps the indices of the window in decreasing order of their values. When a new element arrives, pop from the back every index whose value is not larger (it can never be the maximum while the new element is in the window), push the new index, and pop from the front if it has left the window. The front is always the maximum. Each index is pushed and popped once, so the total time is $O(n)$, against $O(nk)$ for rescanning each window.`,
};

export const sparseRangeMin: CodingProblem = {
  id: 'sparse-range-min',
  title: 'Lowest Point in Range',
  rating: 1400,
  tags: ['data structures', 'sparse table', 'dp'],
  timeLimitMs: 2000,
  legend: `You are given an array $a_1, \\dots, a_n$ that never changes, and $q$ queries $(l, r)$. For each query print the **minimum** of $a_l, \\dots, a_r$.`,
  inputSpec: `The first line contains $n$ and $q$ ($1 \\le n, q \\le 2 \\cdot 10^5$). The second line contains $n$ integers $a_i$ ($-10^9 \\le a_i \\le 10^9$). Each of the next $q$ lines contains $l$ and $r$ ($1 \\le l \\le r \\le n$).`,
  outputSpec: `For each query print the minimum on its own line.`,
  samples: [{ input: '5 3\n5 2 4 7 1\n1 3\n2 4\n1 5\n', output: '2\n2\n1\n' }],
  generateTests() {
    const r = rng(3705);
    const queries = (n: number, q: number) => Array.from({ length: q }, () => { const a = r.int(1, n), b = r.int(1, n); return `${Math.min(a, b)} ${Math.max(a, b)}`; }).join('\n');
    const out = [T('5 3\n5 2 4 7 1\n1 3\n2 4\n1 5\n'), T('1 1\n7\n1 1\n'), T(`10 15\n${ints(r, 10, -9, 9)}\n${queries(10, 15)}\n`)];
    const n = 200000;
    out.push(T(`${n} ${n}\n${ints(r, n, -1e9, 1e9)}\n${queries(n, n)}\n`), T(`${n} 5\n${ints(r, n, -1e9, 1e9)}\n1 ${n}\n1 1\n${n} ${n}\n2 ${n - 1}\n100 1000\n`));
    out.push(T(`${n} ${n}\n${Array.from({ length: n }, (_, i) => i).join(' ')}\n${queries(n, n)}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], q = t[1];
    let LOG = 1; while (1 << LOG <= n) LOG++;
    const st: Int32Array[] = [Int32Array.from(t.slice(2, 2 + n))];
    for (let j = 1; j < LOG; j++) {
      const prev = st[j - 1], cur = new Int32Array(n);
      for (let i = 0; i + (1 << j) <= n; i++) cur[i] = Math.min(prev[i], prev[i + (1 << (j - 1))]);
      st.push(cur);
    }
    const res: number[] = [];
    for (let i = 0; i < q; i++) {
      const l = t[2 + n + 2 * i] - 1, r = t[3 + n + 2 * i] - 1;
      const j = 31 - Math.clz32(r - l + 1);
      res.push(Math.min(st[j][l], st[j][r - (1 << j) + 1]));
    }
    return res.join('\n');
  },
  editorial: `A **sparse table** stores $st[j][i] = \\min(a_i, \\dots, a_{i + 2^j - 1})$, built in $O(n \\log n)$ with $st[j][i] = \\min(st[j-1][i], st[j-1][i + 2^{j-1}])$. For a query take $j = \\lfloor \\log_2 (r - l + 1) \\rfloor$; the two blocks of length $2^j$ starting at $l$ and ending at $r$ together cover $[l, r]$, possibly overlapping, and overlap is harmless for a minimum. So each query is answered in $O(1)$. (A segment tree would need $O(\\log n)$ but also supports updates.)`,
};

export const rectSum2d: CodingProblem = {
  id: 'rect-sum-2d',
  title: 'Rainfall on a Rectangle',
  rating: 1100,
  tags: ['prefix sums', 'grids', 'data structures'],
  timeLimitMs: 2000,
  legend: `A weather map is an $h \\times w$ grid of integers: the change in rainfall (possibly negative) at each cell. Answer $q$ queries, each asking for the **sum** of the values in the sub-rectangle with corners $(r_1, c_1)$ and $(r_2, c_2)$, both included.`,
  inputSpec: `The first line contains $h$, $w$ and $q$ ($1 \\le h, w \\le 700$, $1 \\le q \\le 10^5$). Each of the next $h$ lines contains $w$ integers with absolute value at most 1000. Each of the next $q$ lines contains $r_1, c_1, r_2, c_2$ ($1 \\le r_1 \\le r_2 \\le h$, $1 \\le c_1 \\le c_2 \\le w$).`,
  outputSpec: `For each query print the sum on its own line.`,
  samples: [{ input: '2 3 2\n1 2 3\n4 5 6\n1 1 2 2\n1 2 2 3\n', output: '12\n16\n' }],
  generateTests() {
    const r = rng(3706);
    const build = (h: number, w: number, q: number) => {
      const lines = [`${h} ${w} ${q}`];
      for (let i = 0; i < h; i++) lines.push(ints(r, w, -1000, 1000));
      for (let i = 0; i < q; i++) { const a = r.int(1, h), b = r.int(1, h), c = r.int(1, w), d = r.int(1, w); lines.push(`${Math.min(a, b)} ${Math.min(c, d)} ${Math.max(a, b)} ${Math.max(c, d)}`); }
      return lines.join('\n') + '\n';
    };
    return [T('2 3 2\n1 2 3\n4 5 6\n1 1 2 2\n1 2 2 3\n'), T('1 1 1\n-5\n1 1 1 1\n'), T(build(5, 6, 20)), T(build(700, 700, 100000)), T(build(1, 700, 1000)), T(build(700, 1, 1000))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const h = t[0], w = t[1], q = t[2];
    const P = Array.from({ length: h + 1 }, () => new Int32Array(w + 1));
    let pos = 3;
    for (let i = 1; i <= h; i++) for (let j = 1; j <= w; j++) P[i][j] = t[pos++] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
    const res: number[] = [];
    for (let i = 0; i < q; i++) { const a = t[pos++], b = t[pos++], c = t[pos++], d = t[pos++]; res.push(P[c][d] - P[a - 1][d] - P[c][b - 1] + P[a - 1][b - 1]); }
    return res.join('\n');
  },
  editorial: `Let $P[i][j]$ be the sum of the rectangle from $(1,1)$ to $(i,j)$. It is built row by row with inclusion–exclusion, $P[i][j] = a_{ij} + P[i-1][j] + P[i][j-1] - P[i-1][j-1]$. A query rectangle is then
$$P[r_2][c_2] - P[r_1 - 1][c_2] - P[r_2][c_1 - 1] + P[r_1 - 1][c_1 - 1],$$
again by inclusion–exclusion. Preprocessing $O(hw)$, each query $O(1)$. The largest sum is $700 \\cdot 700 \\cdot 1000 = 4.9 \\cdot 10^8$, which fits in 32 bits.`,
};

export const intervalScheduling: CodingProblem = {
  id: 'interval-scheduling',
  title: 'One Room, Many Talks',
  rating: 1200,
  tags: ['greedy', 'sortings', 'intervals'],
  timeLimitMs: 2000,
  legend: `A conference room can host one talk at a time. There are $n$ requested talks, the $i$-th occupying the time $[l_i, r_i)$. Two talks are compatible if one ends no later than the other starts (so a talk ending at time 5 and another starting at time 5 may both be scheduled).

Find the **maximum number** of talks that can be scheduled.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). Each of the next $n$ lines contains $l_i$ and $r_i$ ($0 \\le l_i < r_i \\le 10^9$).`,
  outputSpec: `Print the maximum number of talks.`,
  samples: [{ input: '4\n1 3\n2 4\n3 5\n4 6\n', output: '2\n' }],
  generateTests() {
    const r = rng(3707);
    const gen = (n: number, hi: number, len: number) => `${n}\n${Array.from({ length: n }, () => { const l = r.int(0, hi - 1); return `${l} ${Math.min(hi, l + r.int(1, len))}`; }).join('\n')}\n`;
    const n = 200000;
    return [T('4\n1 3\n2 4\n3 5\n4 6\n'), T('1\n0 1\n'), T(gen(10, 20, 5)), T(gen(n, 1e9, 1e9)), T(gen(n, 1e9, 1000)), T(gen(n, 1e6, 100)), T(`${n}\n${Array.from({ length: n }, (_, i) => `${i} ${i + 1}`).join('\n')}\n`), T(`${n}\n${Array.from({ length: n }, () => '0 1000000000').join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const iv: number[][] = [];
    for (let i = 0; i < n; i++) iv.push([t[1 + 2 * i], t[2 + 2 * i]]);
    iv.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let end = -1, c = 0;
    for (const [l, r] of iv) if (l >= end) { c++; end = r; }
    return String(c);
  },
  editorial: `The classical greedy: sort the talks by **end time** and take a talk whenever it starts no earlier than the end of the last chosen one. Why is it optimal? Among all schedules, the one that finishes its first talk as early as possible leaves the most room; an exchange argument turns any optimal schedule into the greedy one without losing talks.

Sorting by start time or by length fails: a long early talk, or a short one in the middle of two compatible ones, can block better choices. Time $O(n \\log n)$.`,
};

export const fibonacciHuge: CodingProblem = {
  id: 'fibonacci-huge',
  title: 'Rabbits, Far Away',
  rating: 1500,
  tags: ['math', 'matrices', 'divide and conquer'],
  timeLimitMs: 2000,
  legend: `The Fibonacci numbers are $F_0 = 0$, $F_1 = 1$, $F_n = F_{n-1} + F_{n-2}$. For $q$ values of $n$, compute $F_n \\bmod (10^9 + 7)$.`,
  inputSpec: `The first line contains $q$ ($1 \\le q \\le 2000$). Each of the next $q$ lines contains an integer $n$ ($0 \\le n \\le 10^{18}$).`,
  outputSpec: `For each $n$ print $F_n \\bmod (10^9 + 7)$ on its own line.`,
  samples: [{ input: '3\n1\n10\n50\n', output: '1\n55\n586268941\n', note: `$F_{50} = 12586269025 = 12\\,(10^9 + 7) + 586268941$.` }],
  generateTests() {
    const r = rng(3708);
    const big = () => String(BigInt(r.int(1, 1e9)) * 1_000_000_000n + BigInt(r.int(0, 1e9 - 1)));
    return [T('3\n1\n10\n50\n'), T('4\n0\n1\n2\n3\n'), T(`20\n${Array.from({ length: 20 }, (_, i) => i * 7).join('\n')}\n`), T(`2000\n${Array.from({ length: 2000 }, big).join('\n')}\n`), T('3\n1000000000000000000\n999999999999999999\n1000000006\n')];
  },
  reference(input) {
    const t = tokens(input);
    const P = BigInt(MOD), res: string[] = [];
    const fd = (n: bigint): [bigint, bigint] => { // [F(n), F(n+1)] by fast doubling
      if (n === 0n) return [0n, 1n];
      const [a, b] = fd(n >> 1n);
      const c = (a * (((2n * b - a) % P) + P)) % P, d = (a * a + b * b) % P;
      return n & 1n ? [d, (c + d) % P] : [c, d];
    };
    for (let i = 1; i <= Number(t[0]); i++) res.push(String(fd(BigInt(t[i]))[0]));
    return res.join('\n');
  },
  editorial: `Computing $F_n$ one term at a time needs $10^{18}$ steps. Use the identity
$$\\begin{pmatrix} F_{n+1} & F_n \\\\ F_n & F_{n-1} \\end{pmatrix} = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}^n,$$
and compute the matrix power by repeated squaring in $O(\\log n)$ multiplications (all modulo $10^9 + 7$, with 128-bit care or \`unsigned long long\` for products below $2^{64}$).

The **fast doubling** formulas are shorter: $F_{2k} = F_k\\,(2F_{k+1} - F_k)$ and $F_{2k+1} = F_k^2 + F_{k+1}^2$. Another possible trick is the Pisano period, which is large here (about $2 \\cdot 10^9$) and does not help directly.`,
};

export const maxXorPair: CodingProblem = {
  id: 'max-xor-pair',
  title: 'The Most Different Pair',
  rating: 1700,
  tags: ['bitmasks', 'data structures', 'greedy', 'hashing'],
  timeLimitMs: 2000,
  legend: `Given $n$ non-negative integers $a_1, \\dots, a_n$, find the maximum value of $a_i \\oplus a_j$ over pairs of **different positions** $i \\ne j$, where $\\oplus$ is bitwise exclusive or.`,
  inputSpec: `The first line contains $n$ ($2 \\le n \\le 2 \\cdot 10^5$). The second line contains $n$ integers $a_i$ ($0 \\le a_i < 2^{30}$).`,
  outputSpec: `Print the maximum XOR.`,
  samples: [{ input: '3\n3 10 5\n', output: '15\n', note: `$10 \\oplus 5 = 15$.` }, { input: '2\n7 7\n', output: '0\n' }],
  generateTests() {
    const r = rng(3709);
    const n = 200000;
    return [T('3\n3 10 5\n'), T('2\n7 7\n'), T(`10\n${ints(r, 10, 0, 63)}\n`), T(`${n}\n${ints(r, n, 0, 2 ** 30 - 1)}\n`), T(`${n}\n${ints(r, n, 0, 1000)}\n`), T(`${n}\n${Array.from({ length: n }, () => 5).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => (i % 2 ? 2 ** 30 - 1 : 0)).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    let ans = 0;
    for (let bit = 29; bit >= 0; bit--) {
      const mask = ~((1 << bit) - 1) >>> 0;
      const seen = new Set<number>();
      for (let i = 1; i <= n; i++) seen.add((t[i] & mask) >>> 0);
      const want = ans | (1 << bit);
      for (const p of seen) if (seen.has((p ^ want) >>> 0)) { ans = want; break; }
    }
    return String(ans);
  },
  editorial: `Build the answer **greedily from the highest bit**. Suppose we already know the best prefix $ans$ of the answer for the higher bits; try to set the next bit. Look at the prefixes (the numbers with lower bits cleared) of all $a_i$: the bit can be set if there are two prefixes $p, p'$ with $p \\oplus p' = ans \\,|\\, 2^{bit}$, which is checked with a hash set by testing, for each $p$, whether $p \\oplus \\text{candidate}$ is in the set. That makes $30 \\cdot n$ hash operations.

A **binary trie** gives the same in $O(30\\,n)$: for each number walk down the trie preferring the opposite bit. A candidate with a non-zero value always involves two different numbers, so the requirement $i \\neq j$ matters only for the answer 0 (when all numbers are equal, which is still a valid pair since $n \\ge 2$).`,
};

export const dagLongestPath: CodingProblem = {
  id: 'dag-longest-path',
  title: 'The Longest Chain of Prerequisites',
  rating: 1400,
  tags: ['graphs', 'dp', 'topological sort'],
  timeLimitMs: 2000,
  legend: `A university has $n$ courses and $m$ prerequisite rules "$u$ must be taken before $v$". There are no circular prerequisites. A **chain** is a sequence of courses in which each one is a prerequisite of the next.

How many rules does the **longest chain** use?`,
  inputSpec: `The first line contains $n$ and $m$ ($1 \\le n \\le 2 \\cdot 10^5$, $0 \\le m \\le 2 \\cdot 10^5$). Each of the next $m$ lines contains $u$ and $v$ ($1 \\le u, v \\le n$): an edge $u \\to v$. The graph is guaranteed to have no cycles, and the same rule may repeat.`,
  outputSpec: `Print the maximum number of edges on a path.`,
  samples: [{ input: '5 5\n1 2\n2 3\n1 3\n3 4\n2 4\n', output: '3\n', note: `The chain $1 \\to 2 \\to 3 \\to 4$.` }],
  generateTests() {
    const r = rng(3710);
    const dag = (n: number, m: number) => { const p = permutation(r, n); const lines = [`${n} ${m}`]; for (let i = 0; i < m; i++) { const a = r.int(0, n - 2), b = r.int(a + 1, n - 1); lines.push(`${p[a]} ${p[b]}`); } return lines.join('\n') + '\n'; };
    const n = 200000;
    const chain = (() => { const p = permutation(r, n); return `${n} ${n - 1}\n${Array.from({ length: n - 1 }, (_, i) => `${p[i]} ${p[i + 1]}`).join('\n')}\n`; })();
    return [T('5 5\n1 2\n2 3\n1 3\n3 4\n2 4\n'), T('1 0\n'), T(dag(8, 12)), T(dag(n, 200000)), T(dag(n, 0)), T(chain), T(dag(1000, 200000))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1];
    const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(m), to = new Int32Array(m), indeg = new Int32Array(n + 1);
    for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; to[i] = v; nxt[i] = head[u]; head[u] = i; indeg[v]++; }
    const dist = new Int32Array(n + 1), queue: number[] = [];
    for (let v = 1; v <= n; v++) if (!indeg[v]) queue.push(v);
    let best = 0;
    for (let qi = 0; qi < queue.length; qi++) {
      const v = queue[qi];
      best = Math.max(best, dist[v]);
      for (let e = head[v]; e >= 0; e = nxt[e]) { const w = to[e]; dist[w] = Math.max(dist[w], dist[v] + 1); if (--indeg[w] === 0) queue.push(w); }
    }
    return String(best);
  },
  editorial: `Process the courses in **topological order** (Kahn's algorithm: repeatedly take a course with no unprocessed prerequisites). Let $d[v]$ be the length of the longest chain ending at $v$; when we process $u$, every edge $u \\to v$ gives $d[v] = \\max(d[v], d[u] + 1)$. Because all of $v$'s prerequisites are processed before $v$ itself, $d[v]$ is final when we reach it. The answer is the largest $d$. Time $O(n + m)$.

A recursive depth-first search with memoisation computes the same thing, but on a path of $2 \\cdot 10^5$ nodes it overflows the call stack in many languages.`,
};

export const winCodeB: CodingProblem[] = [
  majorityVote, kthAncestor, medianCost, slidingWindowMax, sparseRangeMin, rectSum2d, intervalScheduling, fibonacciHuge, maxXorPair, dagLongestPath,
];

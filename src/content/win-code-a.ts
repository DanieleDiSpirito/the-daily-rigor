import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, word } from './code-util';

/* Variations of earlier problems, scattered through the winter stretch: the same idea, with a twist. */

const MOD = 1_000_000_007;

export const oddXor: CodingProblem = {
  id: 'odd-xor',
  title: 'Exclusive Intervals, Odd Edition',
  rating: 1300,
  tags: ['bitmasks', 'math'],
  timeLimitMs: 2000,
  legend: `For integers $l \\le r$ let $Y(l, r)$ be the bitwise exclusive or of all the **odd** integers between $l$ and $r$ inclusive (it is 0 if there are none).

You are given $q$ queries. Answer each of them.`,
  inputSpec: `The first line contains $q$ ($1 \\le q \\le 10^5$). Each of the next $q$ lines contains $l$ and $r$ ($1 \\le l \\le r \\le 10^9$).`,
  outputSpec: `For each query print $Y(l, r)$ on its own line.`,
  samples: [{ input: '3\n1 4\n3 3\n2 7\n', output: '2\n3\n1\n', note: `The odd numbers are $\\{1, 3\\}$, $\\{3\\}$ and $\\{3, 5, 7\\}$; for example $3 \\oplus 5 \\oplus 7 = 1$.` }],
  generateTests() {
    const r = rng(3601);
    const out = [T('3\n1 4\n3 3\n2 7\n'), T('1\n1000000000 1000000000\n'), T('1\n1 1000000000\n'), T('2\n2 2\n4 4\n')];
    for (const q of [20, 1000, 100000]) {
      const lines = [String(q)];
      for (let i = 0; i < q; i++) { const a = r.int(1, q === 20 ? 40 : 1e9), b = r.int(1, q === 20 ? 40 : 1e9); lines.push(`${Math.min(a, b)} ${Math.max(a, b)}`); }
      out.push(T(lines.join('\n') + '\n'));
    }
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const P = (n: number) => (n < 0 ? 0 : [n, 1, n + 1, 0][n % 4]);
    const res: number[] = [];
    for (let i = 0; i < t[0]; i++) {
      const l = t[1 + 2 * i], r = t[2 + 2 * i];
      const kl = Math.ceil((l - 1) / 2), kh = Math.floor((r - 1) / 2); // the odd numbers are 2k + 1 for k in [kl, kh]
      if (kh < kl) { res.push(0); continue; }
      res.push(((P(kh) ^ P(kl - 1)) * 2) ^ ((kh - kl + 1) & 1));
    }
    return res.join('\n');
  },
  editorial: `Write the odd numbers as $2k + 1$. Their XOR splits by bits: the lowest bit is the parity of how many there are, and the higher bits are those of $2k$, that is the XOR of the $k$'s shifted left by one.

So with $k$ ranging over $[k_l, k_h]$ we need $\\bigoplus k$, which is $P(k_h) \\oplus P(k_l - 1)$ with the same period-4 prefix function as in the classic problem: $P(n) = n, 1, n+1, 0$ for $n \\bmod 4 = 0, 1, 2, 3$. The answer is $2\\,(P(k_h) \\oplus P(k_l - 1)) \\oplus ((k_h - k_l + 1) \\bmod 2)$, in $O(1)$ per query.`,
};

export const longestDivisible: CodingProblem = {
  id: 'longest-divisible-stretch',
  title: 'Residue Census, Longest Edition',
  rating: 1500,
  tags: ['prefix sums', 'hashing', 'math'],
  timeLimitMs: 2000,
  legend: `You are given an array $a_1, \\dots, a_n$ (the values can be negative) and an integer $k$. Find the **length of the longest contiguous subarray** whose sum is divisible by $k$.`,
  inputSpec: `The first line contains $n$ and $k$ ($1 \\le n \\le 2 \\cdot 10^5$, $1 \\le k \\le 10^9$). The second line contains $n$ integers $a_i$ ($-10^9 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the maximum length, or 0 if no subarray has a sum divisible by $k$.`,
  samples: [
    { input: '6 5\n1 2 3 4 5 6\n', output: '5\n', note: `The first five numbers sum to 15.` },
    { input: '3 7\n1 2 3\n', output: '0\n' },
  ],
  generateTests() {
    const r = rng(3602);
    const out = [T('6 5\n1 2 3 4 5 6\n'), T('3 7\n1 2 3\n'), T('1 1\n-5\n')];
    const n = 200000;
    out.push(T(`10 4\n${ints(r, 10, -9, 9)}\n`));
    for (const k of [1, 2, 1000, 1e9]) out.push(T(`${n} ${k}\n${ints(r, n, -1e9, 1e9)}\n`));
    out.push(T(`${n} 1000000000\n${Array.from({ length: n }, () => 1e9).join(' ')}\n`));
    out.push(T(`${n} 7\n${Array.from({ length: n }, () => 1).join(' ')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], k = t[1];
    const first = new Map<number, number>([[0, 0]]);
    let p = 0, best = 0;
    for (let i = 1; i <= n; i++) {
      p = (((p + t[1 + i]) % k) + k) % k;
      const f = first.get(p);
      if (f === undefined) first.set(p, i);
      else best = Math.max(best, i - f);
    }
    return String(best);
  },
  editorial: `Let $P_i$ be the prefix sum modulo $k$, with $P_0 = 0$. A subarray $(i, j]$ has a sum divisible by $k$ exactly when $P_i = P_j$. To maximise $j - i$, remember for each residue the **first** index where it appeared, and at every $j$ compare with it. Use a hash map, because $k$ can be as large as $10^9$, and normalise negative remainders: in C++ \`((x % k) + k) % k\`. Time $O(n)$.

The classic version of this problem counts the pairs of equal residues instead; here only the earliest occurrence matters.`,
};

export const leftoverStaircase: CodingProblem = {
  id: 'leftover-staircase',
  title: 'Harmonic Staircase, Remainders',
  rating: 1700,
  tags: ['math', 'number theory', 'sqrt decomposition'],
  timeLimitMs: 2000,
  legend: `For a positive integer $n$ compute
$$R(n) = \\sum_{i=1}^{n} (n \\bmod i),$$
the sum of the remainders of $n$ divided by every $i$ from 1 to $n$. Report it modulo $10^9 + 7$.`,
  inputSpec: `The first line contains $t$ ($1 \\le t \\le 10$). Each of the next $t$ lines contains an integer $n$ ($1 \\le n \\le 10^{10}$).`,
  outputSpec: `For each $n$ print $R(n) \\bmod (10^9 + 7)$.`,
  samples: [{ input: '3\n1\n5\n10\n', output: '0\n4\n13\n', note: `For $n = 5$ the remainders are $0, 1, 2, 1, 0$.` }],
  generateTests() {
    const r = rng(3603);
    const out = [T('3\n1\n5\n10\n'), T(`10\n${Array.from({ length: 10 }, (_, i) => i + 2).join('\n')}\n`)];
    out.push(T(`10\n${Array.from({ length: 10 }, () => r.int(1, 1e6)).join('\n')}\n`));
    out.push(T(`10\n${Array.from({ length: 10 }, () => r.int(1e9, 1e10)).join('\n')}\n`));
    out.push(T('3\n10000000000\n9999999999\n9999900001\n'));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const M = BigInt(MOD), res: string[] = [];
    for (let k = 1; k <= t[0]; k++) {
      const n = t[k];
      let sum = 0n; // sum over i of i * floor(n / i), by blocks of equal quotient
      for (let i = 1; i <= n; ) {
        const q = Math.floor(n / i), j = Math.floor(n / q);
        sum += BigInt(q) * (BigInt(i) + BigInt(j)) * BigInt(j - i + 1) / 2n;
        i = j + 1;
      }
      const total = BigInt(n) * BigInt(n) - sum;
      res.push(String(((total % M) + M) % M));
    }
    return res.join('\n');
  },
  editorial: `Use $n \\bmod i = n - i\\lfloor n/i \\rfloor$. Then
$$R(n) = n^2 - \\sum_{i=1}^{n} i \\left\\lfloor \\frac{n}{i} \\right\\rfloor.$$
The quotient $\\lfloor n/i\\rfloor$ takes only $O(\\sqrt n)$ distinct values, on blocks $[i, j]$ with $j = \\lfloor n/q \\rfloor$ where $q = \\lfloor n / i \\rfloor$; on such a block the contribution is $q \\cdot (i + (i+1) + \\dots + j) = q\\,\\frac{(i + j)(j - i + 1)}{2}$.

The values do not fit in 64 bits ($n^2 = 10^{20}$), so either use \`__int128\`, or reduce every block modulo $10^9+7$, dividing by 2 by multiplying with its inverse $500000004$. Per query the work is $O(\\sqrt n) \\approx 2 \\cdot 10^5$ steps.`,
};

export const radarCover: CodingProblem = {
  id: 'radar-cover',
  title: 'Interference-Free Corridor, Covered',
  rating: 1500,
  tags: ['binary search', 'greedy', 'sorting'],
  timeLimitMs: 2000,
  legend: `$n$ houses stand along a straight road at distinct integer positions. You have $k$ identical radar stations, each of which covers a stretch of the road of length $D$ (a closed segment $[x, x + D]$ with $x$ chosen freely, even non-integer).

Find the smallest **integer** $D$ for which the radars can cover all the houses.`,
  inputSpec: `The first line contains $n$ and $k$ ($1 \\le k \\le n \\le 2 \\cdot 10^5$). The second line contains the $n$ positions $x_i$ ($0 \\le x_i \\le 10^9$), distinct, in arbitrary order.`,
  outputSpec: `Print the minimum $D$.`,
  samples: [{ input: '5 2\n12 1 3 2 10\n', output: '2\n', note: `One radar covers $[1, 3]$ and the other covers $[10, 12]$.` }],
  generateTests() {
    const r = rng(3604);
    const out = [T('5 2\n12 1 3 2 10\n'), T('1 1\n7\n'), T('4 4\n0 1000000000 5 6\n')];
    const distinct = (n: number, hi: number) => { const s = new Set<number>(); while (s.size < n) s.add(r.int(0, hi)); return [...s]; };
    out.push(T(`10 3\n${distinct(10, 40).join(' ')}\n`));
    const n = 200000;
    for (const k of [1, 2, 100, 100000, n - 1]) out.push(T(`${n} ${k}\n${distinct(n, 1e9).join(' ')}\n`));
    out.push(T(`${n} 1000\n${Array.from({ length: n }, (_, i) => i * 5000).join(' ')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], k = t[1];
    const x = t.slice(2, 2 + n).sort((a, b) => a - b);
    const need = (D: number) => { let c = 0, i = 0; while (i < n) { c++; const end = x[i] + D; while (i < n && x[i] <= end) i++; } return c; };
    let lo = 0, hi = x[n - 1] - x[0];
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (need(mid) <= k) hi = mid; else lo = mid + 1; }
    return String(lo);
  },
  editorial: `If a length $D$ works, any larger one does, so binary search on $D$. To test a length, sort the houses and sweep: put a radar starting at the leftmost uncovered house, so it covers $[x, x + D]$, skip all houses it covers and repeat. This greedy uses the fewest radars, because the leftmost uncovered house must be covered by some radar and starting exactly there reaches farthest to the right. The test succeeds when at most $k$ radars are used.

The search range is $[0, x_{\\max} - x_{\\min}]$, about 30 rounds of an $O(n)$ sweep, plus the initial sort. Compare with the classic version, where the goal was to place $k$ points as far apart as possible, a maximisation of the minimum gap; here the roles are reversed.`,
};

export const diagonalPaths: CodingProblem = {
  id: 'diagonal-paths',
  title: 'Lunar Rover, Diagonal Edition',
  rating: 1400,
  tags: ['dp', 'combinatorics', 'grids'],
  timeLimitMs: 2000,
  legend: `A rover crosses a $h \\times w$ map from the top-left cell to the bottom-right cell. Some cells are craters (\`#\`) and cannot be entered. In one move the rover may go **one cell right, one cell down, or one cell diagonally down-right**.

Count the different routes, modulo $10^9 + 7$.`,
  inputSpec: `The first line contains $h$ and $w$ ($1 \\le h, w \\le 1000$). Each of the next $h$ lines contains $w$ characters, \`.\` for free and \`#\` for a crater.`,
  outputSpec: `Print the number of routes modulo $10^9 + 7$ (0 if the start or the goal is a crater).`,
  samples: [
    { input: '2 2\n..\n..\n', output: '3\n', note: `Right then down, down then right, or the diagonal.` },
    { input: '3 3\n...\n.#.\n...\n', output: '4\n' },
  ],
  generateTests() {
    const r = rng(3605);
    const out = [T('2 2\n..\n..\n'), T('3 3\n...\n.#.\n...\n'), T('1 1\n.\n'), T('1 1\n#\n')];
    const grid = (h: number, w: number, p: number) => { const g = Array.from({ length: h }, () => Array.from({ length: w }, () => (r.next() < p ? '#' : '.'))); g[0][0] = '.'; g[h - 1][w - 1] = '.'; return `${h} ${w}\n${g.map((x) => x.join('')).join('\n')}\n`; };
    out.push(T(grid(6, 7, 0.2)), T(grid(300, 400, 0.1)), T(grid(1000, 1000, 0), ), T(grid(1000, 1000, 0.05)), T(grid(1, 1000, 0)), T(grid(1000, 1, 0)));
    return out;
  },
  reference(input) {
    const [hw, ...rows] = input.trim().split('\n');
    const [h, w] = hw.split(' ').map(Number);
    let prev = new Array<number>(w + 1).fill(0), cur = new Array<number>(w + 1).fill(0);
    for (let i = 1; i <= h; i++) {
      cur = new Array<number>(w + 1).fill(0);
      for (let j = 1; j <= w; j++) {
        if (rows[i - 1][j - 1] === '#') continue;
        cur[j] = i === 1 && j === 1 ? 1 : (prev[j] + cur[j - 1] + prev[j - 1]) % MOD;
      }
      prev = cur;
    }
    return String(cur[w] % MOD);
  },
  editorial: `Let $f(i, j)$ be the number of routes ending in cell $(i, j)$. A route arrives from above, from the left or from the upper-left, so $f(i,j) = f(i-1, j) + f(i, j-1) + f(i-1, j-1)$ for free cells, and $f = 0$ for craters, with $f(1,1) = 1$ (if free). The recurrence takes $O(hw)$ time and, keeping only two rows, $O(w)$ memory. Remember the modulus on every addition. These are the central Delannoy numbers when there are no craters.`,
};

export const fewDistinctCount: CodingProblem = {
  id: 'few-distinct-count',
  title: 'Limited Vocabulary, Counted',
  rating: 1500,
  tags: ['two pointers', 'strings'],
  timeLimitMs: 2000,
  legend: `Count the substrings of a string $s$ (as contiguous pieces, with different positions counted separately) that contain **at most $k$ distinct letters**.`,
  inputSpec: `The first line contains $k$ ($1 \\le k \\le 26$). The second line contains the string $s$ of lowercase letters ($1 \\le |s| \\le 2 \\cdot 10^5$).`,
  outputSpec: `Print the number of such substrings. It may exceed 32 bits.`,
  samples: [
    { input: '2\nabc\n', output: '5\n', note: `\`a\`, \`b\`, \`c\`, \`ab\` and \`bc\`.` },
    { input: '1\naab\n', output: '4\n' },
  ],
  generateTests() {
    const r = rng(3606);
    const out = [T('2\nabc\n'), T('1\naab\n'), T('26\nz\n')];
    out.push(T(`3\n${word(r, 30, 5)}\n`));
    const n = 200000;
    out.push(T(`1\n${'a'.repeat(n)}\n`), T(`26\n${word(r, n, 26)}\n`), T(`2\n${word(r, n, 3)}\n`), T(`5\n${word(r, n, 26)}\n`), T(`2\n${'ab'.repeat(n / 2)}\n`));
    return out;
  },
  reference(input) {
    const [ks, s] = input.trim().split('\n');
    const k = Number(ks);
    const cnt = new Array<number>(26).fill(0);
    let distinct = 0, l = 0, total = 0;
    for (let rgt = 0; rgt < s.length; rgt++) {
      if (cnt[s.charCodeAt(rgt) - 97]++ === 0) distinct++;
      while (distinct > k) if (--cnt[s.charCodeAt(l++) - 97] === 0) distinct--;
      total += rgt - l + 1;
    }
    return String(total);
  },
  editorial: `For each right end $r$, let $l(r)$ be the smallest left end such that $s[l..r]$ has at most $k$ distinct letters. Since removing letters from the left never increases the number of distinct letters, $l(r)$ never decreases as $r$ grows, which makes **two pointers** work. Every left end from $l(r)$ to $r$ gives a valid substring, so add $r - l(r) + 1$. Total $O(|s|)$. The classic version asked only for the longest such substring; summing instead of taking the maximum turns it into a counting problem whose answer needs 64 bits.`,
};

export const coinWays: CodingProblem = {
  id: 'coin-ways',
  title: 'Exact Change, All the Ways',
  rating: 1200,
  tags: ['dp'],
  timeLimitMs: 2000,
  legend: `A cashier has $n$ kinds of coins, with an unlimited supply of each, of distinct values $c_1, \\dots, c_n$. In how many different ways can the amount $X$ be paid? Two ways are the same if they use the same number of coins of each kind (the order does not matter).

Print the number of ways modulo $10^9 + 7$.`,
  inputSpec: `The first line contains $n$ and $X$ ($1 \\le n \\le 100$, $1 \\le X \\le 10^5$). The second line contains the $n$ distinct coin values $c_i$ ($1 \\le c_i \\le 10^5$).`,
  outputSpec: `Print the number of ways modulo $10^9 + 7$.`,
  samples: [{ input: '3 5\n1 2 5\n', output: '4\n', note: `$5$, $2+2+1$, $2+1+1+1$ and $1+1+1+1+1$.` }],
  generateTests() {
    const r = rng(3607);
    const distinct = (n: number, hi: number) => { const s = new Set<number>(); while (s.size < n) s.add(r.int(1, hi)); return [...s]; };
    const out = [T('3 5\n1 2 5\n'), T('1 7\n3\n'), T('2 10\n1 1000\n'), T(`5 40\n${distinct(5, 12).join(' ')}\n`)];
    out.push(T(`100 100000\n${distinct(100, 100000).join(' ')}\n`), T(`100 100000\n${Array.from({ length: 100 }, (_, i) => i + 1).join(' ')}\n`), T('1 100000\n1\n'), T(`50 99999\n${distinct(50, 300).join(' ')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], X = t[1];
    const dp = new Array<number>(X + 1).fill(0);
    dp[0] = 1;
    for (let i = 0; i < n; i++) {
      const c = t[2 + i];
      for (let s = c; s <= X; s++) dp[s] = (dp[s] + dp[s - c]) % MOD;
    }
    return String(dp[X]);
  },
  editorial: `Let $dp[s]$ be the number of ways to pay $s$ with the coins considered so far. Process the coin kinds **one at a time**, and for each kind sweep $s$ upwards: $dp[s] \\mathrel{+}= dp[s - c]$. Because each kind is handled in its own pass, a combination is counted once, not once per order of the coins.

Swapping the two loops (sums outside, coins inside) would count ordered sequences instead, which is a different problem. Time $O(nX)$, at most $10^7$ steps. Compare with the minimisation version of this problem, where the loop order does not matter.`,
};

export const cheapestClusters: CodingProblem = {
  id: 'cheapest-clusters',
  title: 'Cheapest Backbone, in Clusters',
  rating: 1600,
  tags: ['graphs', 'dsu', 'greedy', 'sortings'],
  timeLimitMs: 2000,
  legend: `A network has $n$ servers and $m$ possible cables, the $i$-th joining servers $u_i$ and $v_i$ at a cost $w_i$. The company wants to choose some cables so that the servers fall into **exactly $k$ groups** of connected servers, with **no cycles** among the chosen cables, at minimum total cost.

Find that minimum cost.`,
  inputSpec: `The first line contains $n$, $m$ and $k$ ($1 \\le k \\le n \\le 2 \\cdot 10^5$, $0 \\le m \\le 2 \\cdot 10^5$). Each of the next $m$ lines contains $u_i$, $v_i$, $w_i$ ($1 \\le u_i, v_i \\le n$, $1 \\le w_i \\le 10^9$). Self-loops and parallel cables may occur.`,
  outputSpec: `Print the minimum total cost, or $-1$ if it is impossible to obtain exactly $k$ groups.`,
  samples: [
    { input: '4 5 2\n1 2 1\n2 3 2\n3 4 3\n1 3 4\n2 4 5\n', output: '3\n', note: `The cheapest spanning tree costs $1 + 2 + 3 = 6$; dropping its dearest cable leaves two groups at cost 3.` },
    { input: '4 2 1\n1 2 5\n3 4 6\n', output: '-1\n', note: `The servers are split in two by the available cables, so one group is impossible.` },
  ],
  generateTests() {
    const r = rng(3608);
    const out = [T('4 5 2\n1 2 1\n2 3 2\n3 4 3\n1 3 4\n2 4 5\n'), T('4 2 1\n1 2 5\n3 4 6\n'), T('1 0 1\n')];
    const graph = (n: number, m: number, k: number, wmax: number) => { const lines = [`${n} ${m} ${k}`]; for (let i = 0; i < m; i++) lines.push(`${r.int(1, n)} ${r.int(1, n)} ${r.int(1, wmax)}`); return lines.join('\n') + '\n'; };
    out.push(T(graph(8, 12, 3, 9)), T(graph(10, 4, 8, 9)));
    const n = 200000;
    for (const k of [1, 5, 1000, n]) out.push(T(graph(n, 200000, k, 1e9)));
    out.push(T(graph(n, 200000, 2, 3)));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1], k = t[2];
    const es: number[][] = [];
    for (let i = 0; i < m; i++) es.push([t[3 + 3 * i], t[4 + 3 * i], t[5 + 3 * i]]);
    es.sort((a, b) => a[2] - b[2]);
    const p = Int32Array.from({ length: n + 1 }, (_, i) => i);
    const find = (x: number) => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };
    const used: number[] = [];
    for (const [u, v, w] of es) { const a = find(u), b = find(v); if (a !== b) { p[a] = b; used.push(w); } }
    const comps = n - used.length;
    if (k < comps) return '-1';
    const keep = used.length - (k - comps); // drop the dearest edges of the minimum forest
    return String(used.slice(0, keep).reduce((a, b) => a + b, 0));
  },
  editorial: `Run Kruskal's algorithm: sort the cables by cost and keep each one that joins two different groups (disjoint-set union). If the cables leave $c$ groups at the end, fewer than $c$ groups are impossible (print $-1$). Otherwise we need $k - c$ more groups than the minimum spanning forest has, and each cable removed from a forest adds exactly one group. The cheapest way is to remove the **most expensive** forest cables.

So the answer is the total of the cheapest $n - k$ edges of the minimum spanning forest (taken in the order Kruskal picked them, which is increasing). This is the algorithm behind single-linkage clustering: stop Kruskal when $k$ clusters remain. Sums reach $2 \\cdot 10^{14}$: use 64 bits.`,
};

export const winCodeVariants: CodingProblem[] = [
  oddXor, longestDivisible, leftoverStaircase, radarCover, diagonalPaths, fewDistinctCount, coinWays, cheapestClusters,
];

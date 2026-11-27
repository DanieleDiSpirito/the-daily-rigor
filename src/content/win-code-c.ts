import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, word, permutation } from './code-util';

/* Winter algorithm problems for the ordinary days, second half. */

export const shortestPeriod: CodingProblem = {
  id: 'shortest-period',
  title: 'The Repeating Pattern',
  rating: 1500,
  tags: ['strings', 'prefix function'],
  timeLimitMs: 2000,
  legend: `A string $s$ of length $n$ has **period** $p$ ($1 \\le p \\le n$) if $s_i = s_{i+p}$ for every $i$ with $1 \\le i \\le n - p$. Every string has the period $n$. Find the **smallest** period of $s$.`,
  inputSpec: `The only line contains the string $s$ of lowercase letters ($1 \\le |s| \\le 2 \\cdot 10^5$).`,
  outputSpec: `Print the smallest period.`,
  samples: [{ input: 'abcabca\n', output: '3\n', note: `The string is \`abc\` repeated, cut in the middle of the third copy.` }, { input: 'abcd\n', output: '4\n' }],
  generateTests() {
    const r = rng(3801);
    const n = 200000;
    const rep = (u: string, len: number) => u.repeat(Math.ceil(len / u.length)).slice(0, len);
    return [T('abcabca\n'), T('abcd\n'), T('a\n'), T(`${word(r, 20, 2)}\n`), T(`${'a'.repeat(n)}\n`), T(`${rep('abcde', n)}\n`), T(`${rep(word(r, 77777, 26), n)}\n`), T(`${word(r, n, 26)}\n`), T(`${'a'.repeat(n - 1)}b\n`), T(`${rep('ab', n - 1)}\n`)];
  },
  reference(input) {
    const s = tokens(input)[0];
    const n = s.length, pi = new Int32Array(n);
    for (let i = 1; i < n; i++) {
      let k = pi[i - 1];
      while (k > 0 && s[i] !== s[k]) k = pi[k - 1];
      if (s[i] === s[k]) k++;
      pi[i] = k;
    }
    return String(n - pi[n - 1]);
  },
  editorial: `The **prefix function** $\\pi_i$ is the length of the longest proper prefix of $s[1..i]$ that is also a suffix of it (its longest *border*), computed in $O(n)$ with the Knuth–Morris–Pratt automaton: extend the border of the previous prefix, falling back along shorter borders when the next letters differ.

A string has period $p$ exactly when it has a border of length $n - p$ (the prefix and the suffix of that length coincide). So the smallest period corresponds to the longest border: the answer is $n - \\pi_n$. Notice that the answer need not divide $n$: \`abcabca\` has period 3.`,
};

export const divisorCountQueries: CodingProblem = {
  id: 'divisor-count-queries',
  title: 'How Many Divisors?',
  rating: 1400,
  tags: ['number theory', 'sieve'],
  timeLimitMs: 2000,
  legend: `For $q$ given integers $n$, print the **number of positive divisors** of $n$.`,
  inputSpec: `The first line contains $q$ ($1 \\le q \\le 10^5$). Each of the next $q$ lines contains an integer $n$ ($1 \\le n \\le 10^6$).`,
  outputSpec: `For each query print the number of divisors of $n$ on its own line.`,
  samples: [{ input: '3\n1\n12\n36\n', output: '1\n6\n9\n' }],
  generateTests() {
    const r = rng(3802);
    const out = [T('3\n1\n12\n36\n'), T('2\n1000000\n720720\n')];
    for (const q of [20, 1000, 100000]) out.push(T(`${q}\n${Array.from({ length: q }, () => r.int(1, q === 20 ? 100 : 1e6)).join('\n')}\n`));
    out.push(T(`100000\n${Array.from({ length: 100000 }, () => 720720).join('\n')}\n`), T(`100000\n${Array.from({ length: 100000 }, (_, i) => 999999 - (i % 1000)).join('\n')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const q = t[0];
    let mx = 2;
    for (let i = 1; i <= q; i++) mx = Math.max(mx, t[i]);
    const spf = new Int32Array(mx + 1);
    for (let i = 2; i <= mx; i++) if (!spf[i]) for (let j = i; j <= mx; j += i) if (!spf[j]) spf[j] = i;
    const res: number[] = [];
    for (let i = 1; i <= q; i++) {
      let n = t[i], d = 1;
      while (n > 1) { const p = spf[n]; let e = 0; while (n % p === 0) { n /= p; e++; } d *= e + 1; }
      res.push(d);
    }
    return res.join('\n');
  },
  editorial: `If $n = p_1^{e_1}\\cdots p_k^{e_k}$ then $n$ has $(e_1 + 1)\\cdots(e_k + 1)$ divisors, so we need the factorisation of $n$. Trial division costs $O(\\sqrt n)$ per query, about $10^8$ in total, which is borderline. Instead precompute the **smallest prime factor** $spf[x]$ of every $x \\le 10^6$ with a sieve (for each prime $p$, set $spf[j] = p$ for the multiples $j$ not yet marked). Factorising then takes $O(\\log n)$ steps per query by repeatedly dividing by $spf[n]$.`,
};

export const subsetSumCount: CodingProblem = {
  id: 'subset-sum-count',
  title: 'Sums You Can Make',
  rating: 1500,
  tags: ['dp', 'knapsack', 'bitmasks'],
  timeLimitMs: 2000,
  legend: `You have $n$ banknotes with values $a_1, \\dots, a_n$. How many **distinct amounts** (including 0, which is paid with no banknote) can be paid exactly by using some of the banknotes, each at most once?`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 200$). The second line contains $n$ integers $a_i$ ($1 \\le a_i \\le 500$).`,
  outputSpec: `Print the number of distinct achievable amounts.`,
  samples: [{ input: '3\n1 2 3\n', output: '7\n', note: `All the amounts from 0 to 6.` }, { input: '3\n5 5 5\n', output: '4\n', note: `0, 5, 10 and 15.` }],
  generateTests() {
    const r = rng(3803);
    const out = [T('3\n1 2 3\n'), T('3\n5 5 5\n'), T('1\n500\n'), T(`10\n${ints(r, 10, 1, 20)}\n`)];
    out.push(T(`200\n${ints(r, 200, 1, 500)}\n`), T(`200\n${Array.from({ length: 200 }, () => 500).join(' ')}\n`), T(`200\n${Array.from({ length: 200 }, () => 1).join(' ')}\n`), T(`200\n${Array.from({ length: 200 }, () => 2 * r.int(1, 250)).join(' ')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    let total = 0;
    for (let i = 1; i <= n; i++) total += t[i];
    const can = new Uint8Array(total + 1);
    can[0] = 1;
    let top = 0;
    for (let i = 1; i <= n; i++) { const a = t[i]; for (let s = top; s >= 0; s--) if (can[s]) can[s + a] = 1; top += a; }
    let c = 0;
    for (let s = 0; s <= total; s++) c += can[s];
    return String(c);
  },
  editorial: `Let $can[s]$ say whether the amount $s$ can be formed with the notes seen so far. Adding a note of value $a$ makes $s + a$ reachable whenever $s$ is. To use each note **at most once**, update from large to small sums (otherwise the note could be used again within the same pass, as in the unlimited coin problem). The total is at most $200 \\cdot 500 = 10^5$, so the work is $n \\cdot S \\approx 2 \\cdot 10^7$.

With bitsets the update is a single shift-or, \`can |= can << a\`, which in C++ (\`std::bitset\`) is about 64 times faster, a standard speed-up when $S$ is large.`,
};

export const coinGameMinimax: CodingProblem = {
  id: 'ends-game',
  title: 'The Game of Ends',
  rating: 1600,
  tags: ['dp', 'games'],
  timeLimitMs: 2000,
  legend: `Alice and Bob play with a row of $n$ coins of values $a_1, \\dots, a_n$. They alternate turns, Alice first, and on a turn the player takes either the leftmost or the rightmost coin of the row. Each wants to finish with as much money as possible, and both play optimally.

Print Alice's total **minus** Bob's total at the end.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2000$). The second line contains $n$ integers $a_i$ ($1 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the difference (it can be negative).`,
  samples: [{ input: '4\n4 7 2 9\n', output: '10\n', note: `Alice takes 9, then whatever Bob takes, she collects the 7 and wins 16 to 6.` }],
  generateTests() {
    const r = rng(3804);
    return [T('4\n4 7 2 9\n'), T('1\n5\n'), T('2\n3 8\n'), T(`11\n${ints(r, 11, 1, 20)}\n`), T(`2000\n${ints(r, 2000, 1, 1e9)}\n`), T(`2000\n${Array.from({ length: 2000 }, () => 1e9).join(' ')}\n`), T(`2000\n${Array.from({ length: 2000 }, (_, i) => i + 1).join(' ')}\n`), T(`1999\n${ints(r, 1999, 1, 10)}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const a = t.slice(1, 1 + n);
    // d[i] = best difference (player to move minus the other) on the segment [i, i + len - 1]
    let d = a.slice();
    for (let len = 2; len <= n; len++) {
      const nd = new Array<number>(n - len + 1);
      for (let i = 0; i + len <= n; i++) nd[i] = Math.max(a[i] - d[i + 1], a[i + len - 1] - d[i]);
      d = nd;
    }
    return String(d[0]);
  },
  editorial: `Let $f(l, r)$ be the best possible difference (mover's total minus opponent's total) on the remaining segment $a_l, \\dots, a_r$. The mover takes $a_l$ or $a_r$, after which the roles swap, so
$$f(l, r) = \\max\\bigl(a_l - f(l+1, r),\\ a_r - f(l, r-1)\\bigr),\\qquad f(i, i) = a_i.$$
The answer is $f(1, n)$. Computing the table by increasing segment length takes $O(n^2)$ time, and since only the previous length is needed, $O(n)$ memory.

Taking the best end greedily is wrong: in the sample, the larger end is 9 but the choice between 4 and 9 also changes what the opponent sees next. The "difference" formulation is the standard trick that avoids tracking both players' totals.`,
};

export const distinctSubstringsOfLength: CodingProblem = {
  id: 'distinct-substrings-length',
  title: 'Distinct Snippets',
  rating: 1700,
  tags: ['strings', 'hashing'],
  timeLimitMs: 2000,
  legend: `Given a string $s$ and a length $L$, count the **distinct** substrings of $s$ of length exactly $L$ (equal strings are counted once, wherever they occur).`,
  inputSpec: `The first line contains $n = |s|$ and $L$ ($1 \\le L \\le n \\le 2 \\cdot 10^5$). The second line contains the string $s$ of lowercase letters.`,
  outputSpec: `Print the number of distinct substrings of length $L$.`,
  samples: [{ input: '5 2\nababa\n', output: '2\n', note: `The substrings of length 2 are \`ab\`, \`ba\`, \`ab\`, \`ba\`.` }],
  generateTests() {
    const r = rng(3805);
    const n = 200000;
    return [T('5 2\nababa\n'), T('1 1\nz\n'), T(`30 3\n${word(r, 30, 3)}\n`), T(`${n} 1\n${word(r, n, 26)}\n`), T(`${n} 5\n${word(r, n, 26)}\n`), T(`${n} 10\n${word(r, n, 2)}\n`), T(`${n} 100000\n${word(r, n, 26)}\n`), T(`${n} 777\n${'a'.repeat(n)}\n`), T(`${n} ${n}\n${word(r, n, 26)}\n`), T(`${n} 20\n${'ab'.repeat(n / 2)}\n`)];
  },
  reference(input) {
    const [head, s] = input.trim().split('\n');
    const [n, L] = head.split(' ').map(Number);
    const mulmod = (a: number, b: number, m: number) => ((a * (b >>> 15)) % m * 32768 + a * (b & 32767)) % m; // exact for values below 2^30
    const M1 = 1_000_000_007, M2 = 998_244_353, B1 = 911_382_323 % M1, B2 = 972_663_749 % M2;
    let p1 = 1, p2 = 1;
    for (let i = 0; i < L; i++) { p1 = mulmod(p1, B1, M1); p2 = mulmod(p2, B2, M2); }
    let h1 = 0, h2 = 0;
    const seen = new Set<string>();
    for (let i = 0; i < n; i++) {
      const c = s.charCodeAt(i) - 96;
      h1 = (mulmod(h1, B1, M1) + c) % M1; h2 = (mulmod(h2, B2, M2) + c) % M2;
      if (i >= L) {
        const o = s.charCodeAt(i - L) - 96;
        h1 = (h1 - mulmod(o, p1, M1) + M1) % M1; h2 = (h2 - mulmod(o, p2, M2) + M2) % M2;
      }
      if (i >= L - 1) seen.add(`${h1},${h2}`);
    }
    return String(seen.size);
  },
  editorial: `Comparing substrings character by character costs $O(L)$ each. A **rolling hash** maps every window to a number, $H = \\sum s_i B^{L-1-i} \\bmod M$, which can be updated in $O(1)$ when the window slides: multiply by $B$, add the new letter, subtract the outgoing letter times $B^L$. Counting distinct hash values then counts distinct substrings, up to collisions.

One modulus of size $10^9$ would produce collisions among $2 \\cdot 10^5$ windows with non-negligible probability (the birthday paradox), so use **two moduli** (or one modulus near $2^{61}$) and a base unrelated to the tests. A suffix array or suffix automaton gives a deterministic solution in $O(n \\log n)$ or $O(n)$.`,
};

export const kthPairSum: CodingProblem = {
  id: 'kth-pair-sum',
  title: 'The k-th Smallest Total',
  rating: 1900,
  tags: ['binary search', 'two pointers', 'sortings'],
  timeLimitMs: 2000,
  legend: `You are given two lists of integers $a_1, \\dots, a_n$ and $b_1, \\dots, b_m$. Consider all $nm$ sums $a_i + b_j$ (every pair of positions counts, even if values repeat) and sort them in non-decreasing order.

Print the **$k$-th** of them.`,
  inputSpec: `The first line contains $n$, $m$ and $k$ ($1 \\le n, m \\le 10^5$, $1 \\le k \\le nm$). The second line contains $n$ integers $a_i$ and the third $m$ integers $b_j$ (all with absolute value at most $10^9$).`,
  outputSpec: `Print the $k$-th smallest sum.`,
  samples: [{ input: '3 3 4\n1 3 5\n2 4 6\n', output: '7\n', note: `The nine sums sorted are $3, 5, 5, 7, 7, 7, 9, 9, 11$.` }],
  generateTests() {
    const r = rng(3806);
    const n = 100000;
    const out = [T('3 3 4\n1 3 5\n2 4 6\n'), T('1 1 1\n-5\n7\n'), T(`6 5 17\n${ints(r, 6, -9, 9)}\n${ints(r, 5, -9, 9)}\n`)];
    out.push(T(`${n} ${n} 1\n${ints(r, n, -1e9, 1e9)}\n${ints(r, n, -1e9, 1e9)}\n`), T(`${n} ${n} ${n * n}\n${ints(r, n, -1e9, 1e9)}\n${ints(r, n, -1e9, 1e9)}\n`), T(`${n} ${n} ${(n * n) / 2}\n${ints(r, n, -1e9, 1e9)}\n${ints(r, n, -1e9, 1e9)}\n`), T(`${n} ${n} 5000000000\n${ints(r, n, -5, 5)}\n${ints(r, n, -5, 5)}\n`), T(`${n} 3 150000\n${ints(r, n, 1, 1e9)}\n${ints(r, 3, 1, 1e9)}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1], k = t[2];
    const a = Float64Array.from(t.slice(3, 3 + n)).sort(), b = Float64Array.from(t.slice(3 + n, 3 + n + m)).sort();
    const countLE = (x: number) => { let j = m - 1, c = 0; for (let i = 0; i < n; i++) { while (j >= 0 && a[i] + b[j] > x) j--; if (j < 0) break; c += j + 1; } return c; };
    let lo = a[0] + b[0], hi = a[n - 1] + b[m - 1];
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (countLE(mid) >= k) hi = mid; else lo = mid + 1; }
    return String(lo);
  },
  editorial: `Generating and sorting the $nm$ sums is hopeless ($10^{10}$ of them). Instead **binary search on the value** $x$: the $k$-th smallest sum is the smallest $x$ such that at least $k$ sums are $\\le x$. Counting the sums $\\le x$ is done with two pointers on the sorted lists: as $a_i$ increases, the largest $j$ with $a_i + b_j \\le x$ can only decrease, so one pass of $O(n + m)$ counts them all.

The search range is $[a_1 + b_1, a_n + b_m]$, about 32 rounds. Total time $O((n + m)\\log(\\text{range}) + n \\log n)$. Note that the count can reach $10^{10}$, so it needs a 64-bit integer.`,
};

export const assignmentBitmask: CodingProblem = {
  id: 'assignment-bitmask',
  title: 'One Task Each',
  rating: 1800,
  tags: ['dp', 'bitmasks'],
  timeLimitMs: 2000,
  legend: `$n$ workers must each be given a different one of $n$ tasks. Worker $i$ doing task $j$ costs $c_{ij}$. Find the assignment of minimum **total cost**.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 16$). Each of the next $n$ lines contains $n$ integers $c_{ij}$ ($0 \\le c_{ij} \\le 10^6$).`,
  outputSpec: `Print the minimum total cost.`,
  samples: [{ input: '3\n3 2 7\n5 1 4\n6 8 2\n', output: '6\n', note: `Worker 1 takes task 1 (3), worker 2 takes task 2 (1), worker 3 takes task 3 (2).` }],
  generateTests() {
    const r = rng(3807);
    const mat = (n: number, hi: number) => `${n}\n${Array.from({ length: n }, () => ints(r, n, 0, hi)).join('\n')}\n`;
    return [T('3\n3 2 7\n5 1 4\n6 8 2\n'), T('1\n9\n'), T(mat(5, 20)), T(mat(8, 100)), T(mat(16, 1e6)), T(mat(16, 3)), T(`16\n${Array.from({ length: 16 }, () => Array.from({ length: 16 }, () => 1e6).join(' ')).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const full = 1 << n;
    const dp = new Float64Array(full).fill(Infinity);
    dp[0] = 0;
    for (let mask = 0; mask < full; mask++) {
      if (dp[mask] === Infinity) continue;
      let w = 0; for (let x = mask; x; x &= x - 1) w++; // worker number = tasks already taken
      if (w === n) continue;
      for (let j = 0; j < n; j++) if (!(mask >> j & 1)) dp[mask | 1 << j] = Math.min(dp[mask | 1 << j], dp[mask] + t[1 + w * n + j]);
    }
    return String(dp[full - 1]);
  },
  editorial: `Trying all $n!$ assignments is too much for $n = 16$ ($2 \\cdot 10^{13}$). Give the workers tasks in order and let $dp[S]$ be the minimum cost when the set $S$ of tasks has been taken by the first $|S|$ workers. The next worker, number $|S| + 1$, picks a task $j \\notin S$: $dp[S \\cup \\{j\\}] = \\min(dp[S] + c_{|S|+1,\\,j})$. The answer is $dp[\\{1..n\\}]$, with $2^n n$ transitions, about $10^6$.

For larger $n$ (say 500) the Hungarian algorithm solves the same problem in $O(n^3)$; the bitmask DP is the approach to remember when $n \\le 20$.`,
};

export const linearCongruence: CodingProblem = {
  id: 'linear-congruence',
  title: 'Solving a x = b (mod m)',
  rating: 1600,
  tags: ['number theory', 'math', 'extended euclid'],
  timeLimitMs: 2000,
  legend: `For each of $q$ queries $(a, b, m)$, find the **smallest non-negative integer** $x$ such that $a x \\equiv b \\pmod m$, or report that no integer solution exists.`,
  inputSpec: `The first line contains $q$ ($1 \\le q \\le 10^4$). Each of the next $q$ lines contains $a$, $b$ and $m$ ($0 \\le a, b \\le 10^9$, $1 \\le m \\le 10^9$).`,
  outputSpec: `For each query print the smallest $x \\ge 0$, or $-1$ if there is none.`,
  samples: [{ input: '3\n3 2 7\n4 2 6\n4 3 6\n', output: '3\n2\n-1\n', note: `$3 \\cdot 3 = 9 \\equiv 2 \\pmod 7$; $4 \\cdot 2 = 8 \\equiv 2 \\pmod 6$; and since $\\gcd(4, 6) = 2$ does not divide 3, the last has no solution.` }],
  generateTests() {
    const r = rng(3808);
    const out = [T('3\n3 2 7\n4 2 6\n4 3 6\n'), T('3\n0 0 5\n0 3 5\n5 0 1\n')];
    out.push(T(`200\n${Array.from({ length: 200 }, () => `${r.int(0, 30)} ${r.int(0, 30)} ${r.int(1, 30)}`).join('\n')}\n`));
    out.push(T(`10000\n${Array.from({ length: 10000 }, () => `${r.int(0, 1e9)} ${r.int(0, 1e9)} ${r.int(1, 1e9)}`).join('\n')}\n`));
    out.push(T(`10000\n${Array.from({ length: 10000 }, () => { const g = r.int(1, 1000); const m = g * r.int(1, 1e6); return `${g * r.int(1, 1e6)} ${g * r.int(0, 1e6)} ${m}`; }).join('\n')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input);
    const res: string[] = [];
    const egcd = (a: bigint, b: bigint): [bigint, bigint, bigint] => (b === 0n ? [a, 1n, 0n] : ((): [bigint, bigint, bigint] => { const [g, x, y] = egcd(b, a % b); return [g, y, x - (a / b) * y]; })());
    for (let i = 0; i < Number(t[0]); i++) {
      const a = BigInt(t[1 + 3 * i]), b = BigInt(t[2 + 3 * i]), m = BigInt(t[3 + 3 * i]);
      const [g, inv] = egcd(a % m, m);
      if (b % g !== 0n) { res.push('-1'); continue; }
      const m2 = m / g;
      const x = ((((b / g) % m2) * (((inv % m2) + m2) % m2)) % m2 + m2) % m2;
      res.push(String(x));
    }
    return res.join('\n');
  },
  editorial: `Let $g = \\gcd(a, m)$. The equation $ax \\equiv b \\pmod m$ has a solution if and only if $g \\mid b$ (since $ax - my = b$ is a linear Diophantine equation). If so, divide everything by $g$: $(a/g)\\,x \\equiv b/g \\pmod{m/g}$, where $a/g$ and $m/g$ are coprime, so $a/g$ has an inverse modulo $m/g$, found with the **extended Euclidean algorithm** (it returns $s, t$ with $a s + m t = g$; dividing by $g$ gives $(a/g)\\,s \\equiv 1 \\pmod{m/g}$, so $s$ is the inverse). Then $x = (b/g)\\cdot(a/g)^{-1} \\bmod (m/g)$ is the smallest non-negative solution, and the solutions form the class $x + k\\,m/g$.

Products reach $10^{18}$; use 128-bit or take care to reduce first. The special cases $a = 0$ and $m = 1$ are handled automatically: with $a = 0$, $g = m$ and the answer is 0 if $m \\mid b$, else $-1$.`,
};

export const bridgesCount: CodingProblem = {
  id: 'bridges-count',
  title: 'Critical Cables',
  rating: 1900,
  tags: ['graphs', 'dfs', 'bridges'],
  timeLimitMs: 2000,
  legend: `A network has $n$ nodes and $m$ cables, each connecting two different nodes (several cables may join the same pair). A cable is **critical** if cutting it increases the number of connected groups of nodes (so, if there are parallel cables, none of them is critical).

Count the critical cables.`,
  inputSpec: `The first line contains $n$ and $m$ ($1 \\le n \\le 2 \\cdot 10^5$, $0 \\le m \\le 2 \\cdot 10^5$). Each of the next $m$ lines contains $u$ and $v$ ($1 \\le u, v \\le n$, $u \\ne v$). The graph need not be connected.`,
  outputSpec: `Print the number of critical cables.`,
  samples: [{ input: '5 5\n1 2\n2 3\n3 1\n3 4\n4 5\n', output: '2\n', note: `The triangle $1, 2, 3$ has no critical cable, but $3$–$4$ and $4$–$5$ are critical.` }],
  generateTests() {
    const r = rng(3809);
    const out = [T('5 5\n1 2\n2 3\n3 1\n3 4\n4 5\n'), T('1 0\n'), T('2 2\n1 2\n1 2\n')];
    const rnd = (n: number, m: number) => { const lines = [`${n} ${m}`]; for (let i = 0; i < m; i++) { const u = r.int(1, n); let v = r.int(1, n); if (n > 1) while (v === u) v = r.int(1, n); lines.push(`${u} ${v}`); } return lines.join('\n') + '\n'; };
    out.push(T(rnd(8, 8)), T(rnd(9, 7)));
    const n = 200000;
    out.push(T(rnd(n, 150000)), T(rnd(n, 200000)), T(rnd(1000, 200000)));
    const p = permutation(r, n);
    out.push(T(`${n} ${n - 1}\n${Array.from({ length: n - 1 }, (_, i) => `${p[i]} ${p[i + 1]}`).join('\n')}\n`), T(`${n} ${n}\n${Array.from({ length: n }, (_, i) => `${p[i]} ${p[(i + 1) % n]}`).join('\n')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1];
    const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(2 * m), to = new Int32Array(2 * m);
    for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; to[2 * i] = v; nxt[2 * i] = head[u]; head[u] = 2 * i; to[2 * i + 1] = u; nxt[2 * i + 1] = head[v]; head[v] = 2 * i + 1; }
    const tin = new Int32Array(n + 1), low = new Int32Array(n + 1), pe = new Int32Array(n + 1).fill(-1), it = Int32Array.from(head);
    let timer = 0, bridges = 0;
    const stack: number[] = [];
    for (let s = 1; s <= n; s++) {
      if (tin[s]) continue;
      tin[s] = low[s] = ++timer; stack.push(s);
      while (stack.length) {
        const v = stack[stack.length - 1], e = it[v];
        if (e >= 0) {
          it[v] = nxt[e];
          if ((e ^ 1) === pe[v]) continue; // do not go back along the edge we came by (parallel edges are different edges)
          const w = to[e];
          if (tin[w]) low[v] = Math.min(low[v], tin[w]);
          else { tin[w] = low[w] = ++timer; pe[w] = e; stack.push(w); }
        } else {
          stack.pop();
          if (pe[v] >= 0) { const par = to[pe[v] ^ 1]; low[par] = Math.min(low[par], low[v]); if (low[v] > tin[par]) bridges++; }
        }
      }
    }
    return String(bridges);
  },
  editorial: `Run a depth-first search and record for each node $v$ its entry time $tin_v$ and $low_v$: the smallest entry time reachable from the subtree of $v$ using tree edges downwards and **at most one back edge**. A tree edge $(p, v)$ is a bridge exactly when $low_v > tin_p$: nothing in the subtree of $v$ can reach $p$ or above except through this edge.

Two details matter. First, when scanning the neighbours of $v$, skip only the **edge** (not the node) used to enter $v$, so that parallel cables are correctly seen as a back edge. Second, with $2 \\cdot 10^5$ nodes a recursive DFS may overflow the stack on a long path; use an explicit stack, as in the reference solution. Time $O(n + m)$.`,
};

export const meetInTheMiddle: CodingProblem = {
  id: 'meet-in-the-middle',
  title: 'Half and Half',
  rating: 1900,
  tags: ['meet-in-the-middle', 'bitmasks', 'hashing'],
  timeLimitMs: 2000,
  legend: `You are given $n$ positive integers $a_1, \\dots, a_n$ and a target $S$. Count the **subsets** (sets of positions, chosen in any way) whose elements add up to exactly $S$. Two subsets are different if they use different positions, even if the values are equal.`,
  inputSpec: `The first line contains $n$ and $S$ ($1 \\le n \\le 36$, $1 \\le S \\le 4 \\cdot 10^{10}$). The second line contains $n$ integers $a_i$ ($1 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the number of subsets with sum $S$.`,
  samples: [{ input: '4 5\n1 2 3 4\n', output: '2\n', note: `$\\{1, 4\\}$ and $\\{2, 3\\}$.` }],
  generateTests() {
    const r = rng(3810);
    return [T('4 5\n1 2 3 4\n'), T('1 7\n7\n'), T(`12 30\n${ints(r, 12, 1, 12)}\n`), T(`36 20000000000\n${ints(r, 36, 1, 1e9)}\n`), T(`36 18\n${Array.from({ length: 36 }, () => 1).join(' ')}\n`), T(`36 36000000000\n${Array.from({ length: 36 }, () => 1e9).join(' ')}\n`), T(`36 100\n${ints(r, 36, 1, 20)}\n`), T(`35 1000000000\n${ints(r, 35, 1, 300000000)}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], S = t[1];
    const a = t.slice(2, 2 + n);
    const sums = (xs: number[]) => { const s = new Float64Array(1 << xs.length); for (let m = 1; m < s.length; m++) { const low = m & -m; s[m] = s[m ^ low] + xs[31 - Math.clz32(low)]; } return s; };
    const h = n >> 1;
    const left = sums(a.slice(0, h)), right = sums(a.slice(h));
    const cnt = new Map<number, number>();
    for (const v of right) cnt.set(v, (cnt.get(v) ?? 0) + 1);
    let total = 0;
    for (const v of left) total += cnt.get(S - v) ?? 0;
    return String(total);
  },
  editorial: `Enumerating all $2^{36} \\approx 7 \\cdot 10^{10}$ subsets is impossible, but half of the numbers means only $2^{18} = 262144$ subsets. Split the array into two halves, list the sums of **all** subsets of each half, and count the pairs $(x, y)$ with $x + y = S$: put the sums of the second half in a hash map from value to multiplicity, and for every sum $x$ of the first half add the multiplicity of $S - x$.

This **meet-in-the-middle** technique reduces $O(2^n)$ to about $O(2^{n/2})$ and is the standard answer when $n$ is around 30 to 40 and no polynomial DP is available (the values are too big for a knapsack table). The count can reach $\\binom{36}{18} \\approx 9 \\cdot 10^9$, so use 64-bit integers.`,
};

export const sccCount: CodingProblem = {
  id: 'scc-count',
  title: 'Mutual Reachability',
  rating: 2000,
  tags: ['graphs', 'dfs', 'strongly connected components'],
  timeLimitMs: 2000,
  legend: `A directed graph has $n$ vertices and $m$ edges. Two vertices belong to the same **strongly connected component** (SCC) if each can reach the other.

Print the number of SCCs and the size of the largest one.`,
  inputSpec: `The first line contains $n$ and $m$ ($1 \\le n \\le 2 \\cdot 10^5$, $0 \\le m \\le 2 \\cdot 10^5$). Each of the next $m$ lines contains $u$ and $v$ ($1 \\le u, v \\le n$): an edge $u \\to v$ (self-loops and repeated edges may occur).`,
  outputSpec: `Print two integers: the number of SCCs and the size of the largest.`,
  samples: [{ input: '5 5\n1 2\n2 3\n3 1\n3 4\n4 5\n', output: '3 3\n', note: `The components are $\\{1, 2, 3\\}$, $\\{4\\}$ and $\\{5\\}$.` }],
  generateTests() {
    const r = rng(3811);
    const out = [T('5 5\n1 2\n2 3\n3 1\n3 4\n4 5\n'), T('1 0\n'), T('3 3\n1 1\n2 3\n3 2\n')];
    const rnd = (n: number, m: number) => `${n} ${m}\n${Array.from({ length: m }, () => `${r.int(1, n)} ${r.int(1, n)}`).join('\n')}\n`;
    out.push(T(rnd(8, 12)), T(rnd(7, 6)));
    const n = 200000;
    out.push(T(rnd(n, 200000)), T(rnd(n, 120000)), T(rnd(70000, 200000)));
    const p = permutation(r, n);
    out.push(T(`${n} ${n}\n${Array.from({ length: n }, (_, i) => `${p[i]} ${p[(i + 1) % n]}`).join('\n')}\n`), T(`${n} ${n - 1}\n${Array.from({ length: n - 1 }, (_, i) => `${p[i]} ${p[i + 1]}`).join('\n')}\n`));
    return out;
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], m = t[1];
    const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(m), to = new Int32Array(m);
    for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; to[i] = v; nxt[i] = head[u]; head[u] = i; }
    const idx = new Int32Array(n + 1), low = new Int32Array(n + 1), onStack = new Uint8Array(n + 1), it = Int32Array.from(head);
    const stack: number[] = [], call: number[] = [];
    let timer = 0, comps = 0, largest = 0;
    for (let s = 1; s <= n; s++) {
      if (idx[s]) continue;
      idx[s] = low[s] = ++timer; stack.push(s); onStack[s] = 1; call.push(s);
      while (call.length) {
        const v = call[call.length - 1], e = it[v];
        if (e >= 0) {
          it[v] = nxt[e];
          const w = to[e];
          if (!idx[w]) { idx[w] = low[w] = ++timer; stack.push(w); onStack[w] = 1; call.push(w); }
          else if (onStack[w]) low[v] = Math.min(low[v], idx[w]);
        } else {
          call.pop();
          if (call.length) { const par = call[call.length - 1]; low[par] = Math.min(low[par], low[v]); }
          if (low[v] === idx[v]) {
            let size = 0, w: number;
            do { w = stack.pop()!; onStack[w] = 0; size++; } while (w !== v);
            comps++; largest = Math.max(largest, size);
          }
        }
      }
    }
    return `${comps} ${largest}`;
  },
  editorial: `**Tarjan's algorithm** finds all the SCCs in one depth-first search. Each vertex gets an index $idx_v$ (the order of discovery) and $low_v$, the smallest index reachable from the subtree of $v$ using at most one edge to a vertex that is still **on the stack** of open components. Vertices are pushed on a stack when discovered. When the search finishes $v$ with $low_v = idx_v$, then $v$ is the root of a component: pop the stack down to $v$, and those vertices form one SCC.

Contrast with undirected bridges: here an edge to an already visited vertex only counts if that vertex is still on the stack, otherwise it leads into a finished component. With $n$ up to $2 \\cdot 10^5$ the recursion must be turned into an explicit stack. Kosaraju's algorithm (two passes, one on the reversed graph) is an alternative. Time $O(n + m)$.`,
};

export const winCodeC: CodingProblem[] = [
  shortestPeriod, divisorCountQueries, subsetSumCount, coinGameMinimax, distinctSubstringsOfLength, kthPairSum, assignmentBitmask, linearCongruence, bridgesCount, meetInTheMiddle, sccCount,
];

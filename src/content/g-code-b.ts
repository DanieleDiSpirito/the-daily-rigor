import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, word, MinHeap } from './code-util';

/* Interview-style algorithm problems, second half. */

export const mergeAccounts: CodingProblem = {
  id: 'merge-accounts',
  title: 'One Person, Many Emails',
  rating: 1600,
  tags: ['dsu', 'graphs', 'hash table'],
  timeLimitMs: 2000,
  legend: `A website has $n$ accounts, each registered with one or more email addresses. Two accounts belong to the **same person** if they share an email address, and this relation is transitive: if account 1 shares an email with account 2, and account 2 with account 3, then all three belong to one person.

Find the number of distinct people and the **largest number of accounts** that belong to a single person.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 10^5$). Each of the next $n$ lines starts with $k_i$ ($k_i \\ge 1$), followed by $k_i$ emails, which are non-empty strings of lowercase letters and digits. The sum of all $k_i$ is at most $2 \\cdot 10^5$.`,
  outputSpec: `Print two integers: the number of people and the largest group size.`,
  samples: [{ input: '5\n2 a b\n2 c d\n2 b e\n1 d\n1 f\n', output: '3 2\n', note: `Accounts 1 and 3 share \`b\`, accounts 2 and 4 share \`d\`, account 5 is alone.` }],
  generateTests() {
    const r = rng(5109);
    const build = (n: number, maxK: number, pool: number) => {
      const lines = [`${n}`];
      let total = 0;
      for (let i = 0; i < n; i++) { const k = Math.min(r.int(1, maxK), Math.max(1, Math.floor((200000 - total) / (n - i)))); total += k; lines.push(`${k} ${Array.from({ length: k }, () => `m${r.int(0, pool)}`).join(' ')}`); }
      return lines.join('\n') + '\n';
    };
    const chain = `100000\n${Array.from({ length: 100000 }, (_, i) => `2 x${i} x${i + 1}`).join('\n')}\n`;
    return [T('5\n2 a b\n2 c d\n2 b e\n1 d\n1 f\n'), T('1\n1 a\n'), T('3\n1 a\n1 a\n1 a\n'), T(build(6, 2, 8)), T(build(100, 3, 120)), T(build(100000, 2, 300000)), T(build(100000, 2, 60000)), T(build(100000, 2, 100000)), T(chain)];
  },
  reference(input) {
    const t = tokens(input);
    const n = Number(t[0]);
    const p = Array.from({ length: n }, (_, i) => i);
    const find = (x: number): number => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };
    const owner = new Map<string, number>();
    let pos = 1;
    for (let i = 0; i < n; i++) {
      const k = Number(t[pos++]);
      for (let j = 0; j < k; j++) {
        const e = t[pos++];
        const o = owner.get(e);
        if (o === undefined) owner.set(e, i); else p[find(i)] = find(o);
      }
    }
    const size = new Map<number, number>();
    let best = 0;
    for (let i = 0; i < n; i++) { const g = find(i), s = (size.get(g) ?? 0) + 1; size.set(g, s); if (s > best) best = s; }
    return `${size.size} ${best}`;
  },
  editorial: `Build a graph whose vertices are the accounts and connect two accounts that share an email; the people are its **connected components**. Do not compare all pairs of accounts: use a hash table from each email to the first account seen with it, and a **disjoint-set union** (DSU): when an email was already seen, union the current account with its owner. This is $O(\\sum k_i \\cdot \\alpha(n))$.

Counting the components and the size of the largest one is then a pass over the accounts. The same pattern, "merge items that share a key", appears in many forms (merging calendars of equal people, grouping synonyms, friend circles) and is a favourite when the interviewer wants to see whether you reach for union–find.`,
};

export const medianStream: CodingProblem = {
  id: 'median-stream',
  title: 'Median of a Stream',
  rating: 1600,
  tags: ['heap', 'data structures'],
  timeLimitMs: 2000,
  legend: `Numbers arrive one at a time. After each arrival, report the **median** of all the numbers received so far; when the count is even, take the **smaller** of the two middle values (the $\\lceil i/2 \\rceil$-th smallest after $i$ arrivals).`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains the numbers $x_1, \\dots, x_n$ in order of arrival ($|x_i| \\le 10^9$).`,
  outputSpec: `Print $n$ integers: the median after each arrival, separated by spaces.`,
  samples: [{ input: '5\n5 3 8 1 9\n', output: '5 3 5 3 5\n', note: `After $5,3$ the middle values are 3 and 5 and we take 3; after $5,3,8$ the median is 5; and so on.` }],
  generateTests() {
    const r = rng(5110);
    const n = 200000;
    return [T('5\n5 3 8 1 9\n'), T('1\n-7\n'), T(`10\n${ints(r, 10, -5, 5)}\n`), T(`300\n${ints(r, 300, -1e9, 1e9)}\n`), T(`${n}\n${ints(r, n, -1e9, 1e9)}\n`), T(`${n}\n${ints(r, n, 0, 3)}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => i - 100000).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => 100000 - i).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const lo = new MinHeap(), hi = new MinHeap(); // lo holds the smaller half as negated keys (a max-heap); |lo| = |hi| or |hi| + 1
    const peek = (h: MinHeap) => { const [k, v] = h.pop(); h.push(k, v); return k; };
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = t[1 + i];
      lo.push(-x, 0);
      const [k] = lo.pop();
      hi.push(-k, 0);
      if (hi.size > lo.size) { const [m] = hi.pop(); lo.push(-m, 0); }
      out.push(-peek(lo));
    }
    return out.join(' ');
  },
  editorial: `Keep the numbers split into two halves: a **max-heap** \`lo\` with the smaller $\\lceil i/2 \\rceil$ values and a **min-heap** \`hi\` with the rest. Then the (lower) median is the top of \`lo\`.

To insert $x$ and restore the balance in $O(\\log n)$: push $x$ into \`lo\`, move the largest element of \`lo\` into \`hi\` (so every element of \`lo\` stays $\\le$ every element of \`hi\`), and if \`hi\` became larger than \`lo\`, move its smallest element back. Total $O(n \\log n)$.

Sorting after every insertion, or inserting into a sorted array, is $O(n^2)$ and is the first idea to discard. Typical follow-ups: *what if the numbers are integers in a small range* (a counting array and a pointer), or *if 99% of the numbers lie between 0 and 100* (counters for that range plus buckets for the outliers).`,
};

export const histogramRectangle: CodingProblem = {
  id: 'histogram-rectangle',
  title: 'The Largest Rectangle',
  rating: 1800,
  tags: ['stack', 'monotonic stack', 'arrays'],
  timeLimitMs: 2000,
  legend: `A histogram has $n$ bars of width 1 standing side by side, with heights $h_1, \\dots, h_n$. Find the **area of the largest rectangle** that fits inside the histogram (its sides are axis-parallel, and its bottom lies on the baseline).`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains $h_1, \\dots, h_n$ ($0 \\le h_i \\le 10^9$).`,
  outputSpec: `Print the largest area.`,
  samples: [{ input: '6\n2 1 5 6 2 3\n', output: '10\n', note: `The bars of heights 5 and 6 give a rectangle of height 5 and width 2.` }],
  generateTests() {
    const r = rng(5111);
    const n = 200000;
    return [T('6\n2 1 5 6 2 3\n'), T('1\n0\n'), T('1\n1000000000\n'), T(`8\n${ints(r, 8, 0, 6)}\n`), T(`300\n${ints(r, 300, 0, 50)}\n`), T(`${n}\n${ints(r, n, 0, 1e9)}\n`), T(`${n}\n${Array.from({ length: n }, () => 1e9).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => i + 1).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => n - i).join(' ')}\n`), T(`${n}\n${ints(r, n, 1, 3)}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const st: number[] = []; // indices of bars with increasing heights
    let best = 0;
    for (let i = 0; i <= n; i++) {
      const cur = i === n ? 0 : t[1 + i];
      while (st.length && t[1 + st[st.length - 1]] >= cur) {
        const h = t[1 + st.pop()!];
        const left = st.length ? st[st.length - 1] : -1;
        best = Math.max(best, h * (i - left - 1));
      }
      st.push(i);
    }
    return String(best);
  },
  editorial: `For each bar $i$, the best rectangle of height exactly $h_i$ extends left and right until it meets a **strictly shorter** bar. Computing these two boundaries for all bars is the heart of the problem, and it can be done in one pass with a **monotonic stack**.

Keep a stack of bar indices with increasing heights. When a new bar is *not taller* than the top, the top bar can no longer extend to the right: pop it, its right boundary is the current position and its left boundary is the new top of the stack (the nearest shorter bar to the left). The rectangle has height $h_{\\text{popped}}$ and width $i - \\text{left} - 1$. A sentinel bar of height 0 at the end flushes the stack. Every bar is pushed and popped once: $O(n)$.

The area can reach $2 \\cdot 10^{14}$, which fits in a 64-bit integer. The brute force over all pairs of boundaries is $O(n^2)$; a divide-and-conquer on the minimum is $O(n \\log n)$ with a segment tree.`,
};

export const minWindow: CodingProblem = {
  id: 'min-window',
  title: 'The Shortest Window',
  rating: 1700,
  tags: ['two pointers', 'sliding window', 'strings'],
  timeLimitMs: 2000,
  legend: `Given a string $s$ and a string $t$, find the **shortest substring of $s$** that contains every character of $t$, counted with multiplicity (if $t$ has two \`a\`, the window needs at least two \`a\`). If several windows have the shortest length, take the **leftmost**.

Print the length of the window and its 1-based starting position, or $-1$ if no window exists.`,
  inputSpec: `The first line contains $s$ and the second line contains $t$: non-empty strings of uppercase and lowercase Latin letters, each of length at most $2 \\cdot 10^5$.`,
  outputSpec: `Print the length and the starting position separated by a space, or \`-1\`.`,
  samples: [{ input: 'ADOBECODEBANC\nABC\n', output: '4 10\n', note: `The window is \`BANC\`, which starts at position 10.` }, { input: 'a\nb\n', output: '-1\n' }],
  generateTests() {
    const r = rng(5112);
    const letters = (n: number, sigma: number) => word(r, n, sigma).replace(/[a-z]/g, (c, i) => (i % 3 === 0 ? c.toUpperCase() : c));
    const n = 200000;
    return [T('ADOBECODEBANC\nABC\n'), T('a\nb\n'), T('a\na\n'), T('ab\nb\n'), T('aa\naa\n'), T('a\naa\n'), T(`${letters(12, 3)}\n${letters(3, 3)}\n`), T(`${letters(60, 4)}\n${letters(6, 4)}\n`), T(`${letters(n, 26)}\n${letters(10, 26)}\n`), T(`${letters(n, 3)}\n${letters(1000, 3)}\n`), T(`${'a'.repeat(n)}\n${'a'.repeat(n)}\n`), T(`${'a'.repeat(n - 1)}b\nab\n`), T(`${letters(n, 2)}\n${letters(n, 2).slice(0, 150000)}\n`)];
  },
  reference(input) {
    const [s, t] = tokens(input);
    const need = new Map<string, number>();
    for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
    let missing = t.length, bestLen = Infinity, bestStart = 0, left = 0;
    for (let right = 0; right < s.length; right++) {
      const c = s[right];
      const k = need.get(c);
      if (k !== undefined) { if (k > 0) missing--; need.set(c, k - 1); }
      while (missing === 0) {
        if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
        const d = s[left];
        const kd = need.get(d);
        if (kd !== undefined) { need.set(d, kd + 1); if (kd + 1 > 0) missing++; }
        left++;
      }
    }
    return bestLen === Infinity ? '-1' : `${bestLen} ${bestStart + 1}`;
  },
  editorial: `A **sliding window** with two pointers. Keep for every needed character a counter \`need[c]\` (how many more are required: it can become negative when the window holds extras) and \`missing\`, the total still missing.

Move the right end forward, adding characters. As soon as the window covers $t$ (\`missing == 0\`), record it if it is shorter than the best so far, then move the left end forward, as long as the window stays valid, to try shrinking it. Each pointer only moves forward, so the total is $O(|s| + |t|)$.

Windows are discovered in order of their right end, so among windows of equal length the first one found is the leftmost: that is why the comparison is strict. In an interview, the point is to explain why the left pointer never needs to move back, and to keep the invariants (the counters and \`missing\`) consistent when a character is *not* in $t$.`,
};

export const nestingDolls: CodingProblem = {
  id: 'nesting-dolls',
  title: 'Nesting Dolls',
  rating: 1900,
  tags: ['lis', 'sorting', 'binary search'],
  timeLimitMs: 2000,
  legend: `You have $n$ rectangular envelopes with width $w_i$ and height $h_i$. An envelope fits inside another one only if **both** its width and its height are **strictly smaller**; rotating is not allowed.

What is the largest number of envelopes that can be nested one inside the other, like Russian dolls?`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 10^5$). Each of the next $n$ lines contains $w_i$ and $h_i$ ($1 \\le w_i, h_i \\le 10^9$).`,
  outputSpec: `Print the largest chain length.`,
  samples: [{ input: '4\n5 4\n6 4\n6 7\n2 3\n', output: '3\n', note: `$2\\times3 \\to 5\\times4 \\to 6\\times7$.` }],
  generateTests() {
    const r = rng(5113);
    const n = 100000;
    const build = (n: number, wmax: number, hmax: number) => `${n}\n${Array.from({ length: n }, () => `${r.int(1, wmax)} ${r.int(1, hmax)}`).join('\n')}\n`;
    return [T('4\n5 4\n6 4\n6 7\n2 3\n'), T('1\n3 3\n'), T('3\n4 4\n4 4\n4 4\n'), T(build(8, 5, 5)), T(build(300, 40, 40)), T(build(n, 1e9, 1e9)), T(build(n, 1000, 1e9)), T(build(n, 30, 30)), T(`${n}\n${Array.from({ length: n }, (_, i) => `${i + 1} ${i + 1}`).join('\n')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => `5 ${i + 1}`).join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    const e = Array.from({ length: n }, (_, i) => [t[1 + 2 * i], t[2 + 2 * i]]);
    e.sort((a, b) => a[0] - b[0] || b[1] - a[1]); // equal widths: taller first, so they cannot chain
    const tails: number[] = [];
    for (const [, h] of e) {
      let lo = 0, hi = tails.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < h) lo = mid + 1; else hi = mid; }
      tails[lo] = h;
    }
    return String(tails.length);
  },
  editorial: `Sort the envelopes by width. Once the widths are ordered, a chain is a subsequence of strictly increasing heights: a **longest increasing subsequence** (LIS), computable in $O(n \\log n)$ with the "tails" array and a binary search.

There is one trap: envelopes of **equal width** cannot nest, but in the sorted order they could form an increasing run of heights. Sorting the equal widths by **decreasing height** removes the problem, because a decreasing run can contribute at most one element to a strictly increasing subsequence.

The tails array: \`tails[j]\` is the smallest possible last height of a chain of length $j+1$. For each height, find the first tail $\\ge h$ (a lower bound, because the increase must be strict) and overwrite it, or append if there is none. The final length of the array is the answer. The $O(n^2)$ DP over all pairs is the natural first idea, and the improvement to $O(n\\log n)$ is the interview step.`,
};

export const rainWater: CodingProblem = {
  id: 'rain-water',
  title: 'Trapping Rain Water',
  rating: 1600,
  tags: ['two pointers', 'arrays', 'greedy'],
  timeLimitMs: 2000,
  legend: `An elevation map is made of $n$ columns of width 1 and heights $h_1, \\dots, h_n$. After a long rain, water collects in the valleys between the columns. Water above a column $i$ is held up by the tallest column to its left and the tallest to its right, and the water above the whole map flows away over the edges.

How many **units of water** are trapped in total?`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). The second line contains $h_1, \\dots, h_n$ ($0 \\le h_i \\le 10^9$).`,
  outputSpec: `Print the total trapped water.`,
  samples: [{ input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n', output: '6\n' }],
  generateTests() {
    const r = rng(5114);
    const n = 200000;
    return [T('12\n0 1 0 2 1 0 1 3 2 1 2 1\n'), T('1\n5\n'), T('2\n3 4\n'), T('3\n5 0 5\n'), T(`9\n${ints(r, 9, 0, 6)}\n`), T(`400\n${ints(r, 400, 0, 100)}\n`), T(`${n}\n${ints(r, n, 0, 1e9)}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 1e9 : 0)).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => Math.abs(n / 2 - i) * 5000).join(' ')}\n`), T(`${n}\n${Array.from({ length: n }, (_, i) => i).join(' ')}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    let l = 0, rr = n - 1, lmax = 0, rmax = 0, total = 0;
    while (l < rr) {
      if (t[1 + l] < t[1 + rr]) { lmax = Math.max(lmax, t[1 + l]); total += lmax - t[1 + l]; l++; }
      else { rmax = Math.max(rmax, t[1 + rr]); total += rmax - t[1 + rr]; rr--; }
    }
    return String(total);
  },
  editorial: `The water above column $i$ has height $\\min(L_i, R_i) - h_i$, where $L_i$ and $R_i$ are the tallest columns to its left and right (including $i$). Precomputing both arrays gives an $O(n)$ time, $O(n)$ memory solution.

With **two pointers** the memory drops to $O(1)$. Move inwards from both ends, keeping the maxima seen so far on each side, \`lmax\` and \`rmax\`. Always advance the side whose current column is **lower**: if $h_l < h_r$, then the column on the right (and hence something at least as tall as $h_r$) guarantees that the water above $l$ is limited by \`lmax\`, whatever lies in between, so $l$ can be settled immediately: add $\\text{lmax} - h_l$. The symmetric argument applies on the right.

The total can reach $2 \\cdot 10^{14}$, so use 64-bit integers. A monotonic stack gives another $O(n)$ solution, closely related to the histogram problem.`,
};

export const knightDialer: CodingProblem = {
  id: 'knight-dialer',
  title: 'The Knight Dialer',
  rating: 1900,
  tags: ['dp', 'matrix exponentiation', 'math'],
  timeLimitMs: 2000,
  legend: `A chess knight stands on the keys of a phone keypad:
\`\`\`
1 2 3
4 5 6
7 8 9
  0
\`\`\`
It may start on any digit, and in every move it jumps like a knight (two keys in one direction and one in the other) onto another key; the key \`0\` sits under \`8\`, and the cells beside it are empty. The sequence of keys it lands on, including the starting one, is a phone number of length $n$.

How many different phone numbers of length $n$ can the knight dial? Print the result modulo $10^9 + 7$.`,
  inputSpec: `The only line contains $n$ ($1 \\le n \\le 10^{18}$).`,
  outputSpec: `Print the number of phone numbers modulo $10^9 + 7$.`,
  samples: [{ input: '1\n', output: '10\n', note: `Every single key is a number of length 1.` }, { input: '3\n', output: '46\n' }],
  generateTests() {
    return ['1', '2', '3', '4', '5', '10', '31', '100', '2026', '1000000', '1000000007', '999999999999999999', '1000000000000000000'].map((n) => T(`${n}\n`));
  },
  reference(input) {
    const P = 1000000007n;
    const nb = [[4, 6], [6, 8], [7, 9], [4, 8], [0, 3, 9], [], [0, 1, 7], [2, 6], [1, 3], [2, 4]];
    type M = bigint[][];
    const id = (): M => Array.from({ length: 10 }, (_, i) => Array.from({ length: 10 }, (_, j) => (i === j ? 1n : 0n)));
    const mul = (a: M, b: M): M => { const c: M = Array.from({ length: 10 }, () => new Array<bigint>(10).fill(0n)); for (let i = 0; i < 10; i++) for (let k = 0; k < 10; k++) if (a[i][k]) for (let j = 0; j < 10; j++) c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % P; return c; };
    let base: M = Array.from({ length: 10 }, () => new Array<bigint>(10).fill(0n));
    nb.forEach((l, i) => l.forEach((j) => { base[i][j] = 1n; }));
    let e = BigInt(tokens(input)[0]) - 1n, res = id();
    while (e > 0n) { if (e & 1n) res = mul(res, base); base = mul(base, base); e >>= 1n; }
    let total = 0n;
    for (const row of res) for (const x of row) total += x;
    return String(total % P);
  },
  editorial: `Let $c_k(d)$ be the number of dialable numbers of length $k$ that end on the digit $d$. A number of length $k+1$ ending in $d$ comes from a number of length $k$ ending in any digit from which the knight can reach $d$, so $c_{k+1}(d) = \\sum_{d' \\to d} c_k(d')$ and $c_1 \\equiv 1$. With $n$ up to a few thousand that is the whole solution: $O(10 n)$ time with $O(1)$ memory. The knight moves are: $0 \\to 4,6$; $1 \\to 6,8$; $2 \\to 7,9$; $3 \\to 4,8$; $4 \\to 0,3,9$; $5$ is stuck; $6 \\to 0,1,7$; $7 \\to 2,6$; $8 \\to 1,3$; $9 \\to 2,4$.

For $n \\le 10^{18}$ use the **follow-up**: the recurrence is linear, so it is a $10 \\times 10$ matrix $A$ (with $A_{ij} = 1$ if the knight can go from $i$ to $j$), and the count is the sum of all entries of $A^{n-1}$. **Fast exponentiation** by squaring needs $O(\\log n)$ matrix products of $10^3$ operations each. Products must use 64-bit arithmetic with a reduction modulo $10^9+7$ after every multiplication.

*Why this is a favourite.* The plain DP is the 20-minute part; the huge $n$ is the push that separates strong candidates, and it tests whether you recognise a linear recurrence.`,
};

export const gCodeB: CodingProblem[] = [mergeAccounts, medianStream, histogramRectangle, minWindow, nestingDolls, rainWater, knightDialer];

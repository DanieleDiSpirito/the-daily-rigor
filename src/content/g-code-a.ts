import type { CodingProblem } from '../types';
import { rng, tokens } from '../lib/rng';
import { T, ints, word } from './code-util';

/* Interview-style algorithm problems, first half: the kind of medium question that a 45-minute coding round tends to ask. */

export const meetingRooms: CodingProblem = {
  id: 'meeting-rooms',
  title: 'Conference Rooms',
  rating: 1300,
  tags: ['sorting', 'sweep line', 'intervals'],
  timeLimitMs: 2000,
  legend: `A company has $n$ meetings. Meeting $i$ occupies a room from time $s_i$ up to time $e_i$, **excluding** the end: two meetings $[s, e)$ and $[s', e')$ can share a room if $e \\le s'$ or $e' \\le s$.

What is the **minimum number of rooms** needed to host all the meetings?`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 2 \\cdot 10^5$). Each of the next $n$ lines contains $s_i$ and $e_i$ ($0 \\le s_i < e_i \\le 10^9$).`,
  outputSpec: `Print the minimum number of rooms.`,
  samples: [{ input: '3\n0 30\n5 10\n15 20\n', output: '2\n', note: `The first meeting overlaps both others, which do not overlap each other.` }],
  generateTests() {
    const r = rng(5101);
    const n = 200000;
    const random = (n: number, hi: number, maxLen: number) => `${n}\n${Array.from({ length: n }, () => { const s = r.int(0, hi - 1); return `${s} ${Math.min(hi, s + r.int(1, maxLen))}`; }).join('\n')}\n`;
    const chain = `${n}\n${Array.from({ length: n }, (_, i) => `${i * 5000} ${(i + 1) * 5000}`).join('\n')}\n`;
    const same = `${n}\n${Array.from({ length: n }, () => '7 1000000000').join('\n')}\n`;
    return [T('3\n0 30\n5 10\n15 20\n'), T('1\n0 1\n'), T('2\n1 2\n2 3\n'), T(random(10, 20, 6)), T(random(1000, 100, 30)), T(random(n, 1e9, 1e6)), T(random(n, 1e9, 1e9)), T(chain), T(same)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0];
    // An event is encoded as 2*time + (1 for a start, 0 for an end), so that at equal times the ends come first.
    const ev = new Float64Array(2 * n);
    for (let i = 0; i < n; i++) { ev[2 * i] = 2 * t[1 + 2 * i] + 1; ev[2 * i + 1] = 2 * t[2 + 2 * i]; }
    ev.sort();
    let cur = 0, best = 0;
    for (const e of ev) { if (e % 2 === 1) { cur++; if (cur > best) best = cur; } else cur--; }
    return String(best);
  },
  editorial: `The number of rooms needed is the largest number of meetings that are **simultaneously in progress**. Sweep over time: turn every meeting into two events, a start (+1) and an end (−1), sort them, and keep a running count; the answer is its maximum.

The only subtlety is a tie: a meeting that ends at time $t$ frees its room for one that starts at $t$, so at equal times the **ends must be processed before the starts**. Sorting takes $O(n \\log n)$.

*Interview angle.* The alternative with a min-heap of end times (assign each meeting, in order of start, to the room that frees up first) has the same complexity; being able to explain why both are right, and what changes if intervals are closed, is what interviewers look for.`,
};

export const longestFreeGap: CodingProblem = {
  id: 'longest-free-gap',
  title: 'The Longest Quiet Stretch',
  rating: 1400,
  tags: ['sorting', 'intervals', 'merging'],
  timeLimitMs: 2000,
  legend: `The working day lasts from time $0$ to time $T$. There are $n$ busy intervals $[l_i, r_i]$, which may overlap, nest or touch each other, and which all lie inside $[0, T]$.

Find the length of the **longest stretch of time** inside $[0, T]$ during which nobody is busy (a stretch of length 0 is allowed when the whole day is covered).`,
  inputSpec: `The first line contains $n$ and $T$ ($1 \\le n \\le 2 \\cdot 10^5$, $1 \\le T \\le 10^9$). Each of the next $n$ lines contains $l_i$ and $r_i$ ($0 \\le l_i < r_i \\le T$).`,
  outputSpec: `Print the length of the longest free stretch.`,
  samples: [{ input: '3 20\n2 5\n4 9\n15 17\n', output: '6\n', note: `The busy time is $[2, 9] \\cup [15, 17]$, so the free stretches are $[0, 2]$, $[9, 15]$ and $[17, 20]$ of lengths 2, 6 and 3.` }],
  generateTests() {
    const r = rng(5102);
    const n = 200000;
    const build = (n: number, T: number, maxLen: number) => `${n} ${T}\n${Array.from({ length: n }, () => { const l = r.int(0, T - 1); return `${l} ${Math.min(T, l + r.int(1, maxLen))}`; }).join('\n')}\n`;
    return [T('3 20\n2 5\n4 9\n15 17\n'), T('1 5\n0 5\n'), T('2 10\n0 4\n4 10\n'), T('1 1000000000\n500 501\n'), T(build(8, 30, 4)), T(build(1000, 1000, 3)), T(build(n, 1e9, 1000)), T(build(n, 1e9, 1e7)), T(build(n, 1e9, 1e9))];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], day = t[1];
    const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => t[2 + 2 * a] - t[2 + 2 * b]);
    let covered = 0, best = 0;
    for (const i of ord) {
      const l = t[2 + 2 * i], rr = t[3 + 2 * i];
      if (l > covered && l - covered > best) best = l - covered;
      if (rr > covered) covered = rr;
    }
    return String(Math.max(best, day - covered));
  },
  editorial: `Sort the intervals by their left end and sweep, keeping \`covered\`, the rightmost point reached by the busy time so far (initially 0). An interval that starts after \`covered\` leaves a free gap of length $l - \\text{covered}$; then \`covered\` becomes $\\max(\\text{covered}, r)$. After the last interval, the final gap is $T - \\text{covered}$. The answer is the largest gap. This is the standard **merge intervals** idea, in $O(n \\log n)$, and it never needs to build the merged list.

Touching intervals such as $[0,4]$ and $[4,10]$ leave no gap, because the gap is measured as a length.`,
};

export const wordLadder: CodingProblem = {
  id: 'word-ladder',
  title: 'Word Ladder',
  rating: 1700,
  tags: ['bfs', 'graphs', 'strings'],
  timeLimitMs: 2000,
  legend: `You are given a dictionary of $n$ distinct words of the same length $L$, a **start** word and a **target** word (also of length $L$, and different from each other). In one step you may change exactly **one letter** of the current word, and the resulting word must be in the dictionary. The start word does not need to be in the dictionary.

What is the number of words in the shortest sequence that goes from the start to the target, counting both ends? Print 0 if no sequence exists (this includes the case where the target is not in the dictionary).`,
  inputSpec: `The first line contains $n$ and $L$ ($1 \\le n \\le 5 \\cdot 10^4$, $1 \\le L \\le 10$). The second line contains the start word and the target word. Each of the next $n$ lines contains a dictionary word. All words are made of lowercase letters.`,
  outputSpec: `Print the length of the shortest sequence, or 0.`,
  samples: [{ input: '6 3\nhit cog\nhot\ndot\ndog\nlot\nlog\ncog\n', output: '5\n', note: `\`hit\` → \`hot\` → \`dot\` → \`dog\` → \`cog\`.` }, { input: '2 3\nhit cog\nhot\ndot\n', output: '0\n', note: `The target is not in the dictionary.` }],
  generateTests() {
    const r = rng(5103);
    const dict = (n: number, L: number, sigma: number) => { const s = new Set<string>(); while (s.size < n) s.add(word(r, L, sigma)); return [...s]; };
    const build = (n: number, L: number, sigma: number, targetInDict = true) => {
      const d = dict(n, L, sigma);
      let a = word(r, L, sigma), b = targetInDict ? d[r.int(0, n - 1)] : word(r, L, sigma);
      while (a === b) a = word(r, L, sigma);
      return `${n} ${L}\n${a} ${b}\n${d.join('\n')}\n`;
    };
    // A long chain: the words change one letter at a time, from "aaaaaaaa" towards "zzzzzzzz", through 8 positions of 25 steps.
    const chain: string[] = [];
    const cur = Array.from({ length: 8 }, () => 'a');
    for (let p = 0; p < 8; p++) for (let c = 1; c < 26; c++) { cur[p] = String.fromCharCode(97 + c); chain.push(cur.join('')); }
    return [T('6 3\nhit cog\nhot\ndot\ndog\nlot\nlog\ncog\n'), T('2 3\nhit cog\nhot\ndot\n'), T('1 1\na b\nb\n'), T(build(6, 3, 2)), T(build(200, 6, 3)), T(build(50000, 10, 4)), T(build(50000, 6, 8)), T(build(50000, 10, 26, false)), T(`${chain.length} 8\naaaaaaaa ${chain[chain.length - 1]}\n${chain.join('\n')}\n`)];
  },
  reference(input) {
    const t = tokens(input);
    const n = Number(t[0]), L = Number(t[1]);
    const start = t[2], target = t[3];
    const words = t.slice(4, 4 + n);
    if (!words.includes(target)) return '0';
    // Words are bucketed by their "pattern" with one letter replaced by '*': two words differ in one letter iff they share a pattern.
    const bucket = new Map<string, string[]>();
    for (const w of words) for (let i = 0; i < L; i++) { const k = w.slice(0, i) + '*' + w.slice(i + 1); const b = bucket.get(k); if (b) b.push(w); else bucket.set(k, [w]); }
    const dist = new Map<string, number>([[start, 1]]);
    const queue = [start];
    for (let h = 0; h < queue.length; h++) {
      const w = queue[h], d = dist.get(w)!;
      if (w === target) return String(d);
      for (let i = 0; i < L; i++) {
        const k = w.slice(0, i) + '*' + w.slice(i + 1);
        const b = bucket.get(k);
        if (!b) continue;
        for (const x of b) if (!dist.has(x)) { dist.set(x, d + 1); queue.push(x); }
        bucket.delete(k); // every word of this bucket has now been visited
      }
    }
    return '0';
  },
  editorial: `Model the words as the vertices of a graph, with an edge between two words that differ in exactly one letter. The shortest sequence is then a shortest path, found with **breadth-first search**.

Building the edges naively compares all pairs, $O(n^2 L)$, too slow for $n = 5 \\cdot 10^4$. The standard trick is to bucket the words by **patterns**: replace one position by a wildcard, so that \`hot\` belongs to the buckets \`*ot\`, \`h*t\` and \`ho*\`. Two words differ in one letter exactly when they share a bucket, so the neighbours of a word are found by looking at its $L$ buckets. Once a bucket has been expanded, all its words are visited, so it can be dropped and each word is touched $O(L)$ times. The total work is $O(nL^2)$ including the string building.

The start word may be missing from the dictionary (it is only looked up through its own patterns), and if the target is missing the answer is 0 immediately.

*Follow-ups.* Searching from both ends at once (bidirectional BFS) is much faster on large dictionaries; and printing one shortest ladder just needs parent pointers.`,
};

export const alienDictionary: CodingProblem = {
  id: 'alien-dictionary',
  title: 'The Alien Dictionary',
  rating: 1800,
  tags: ['graphs', 'topological sort', 'strings'],
  timeLimitMs: 2000,
  legend: `An alien language uses the lowercase Latin letters, but in an unknown order. You are given a list of $n$ words that is sorted **lexicographically according to the alien alphabet** (a word comes before any longer word that it is a prefix of; equal words may repeat).

Using only the letters that appear in the words, print an alphabet order consistent with the list. If several orders are consistent, print the **lexicographically smallest one** in the normal Latin order. If no order can produce the list, print \`impossible\`.`,
  inputSpec: `The first line contains $n$ ($1 \\le n \\le 10^5$). Each of the next $n$ lines contains a non-empty word of lowercase letters. The total length of the words is at most $5 \\cdot 10^5$.`,
  outputSpec: `Print the order as a string of letters, or \`impossible\`.`,
  samples: [{ input: '5\nwrt\nwrf\ner\nett\nrftt\n', output: 'wertf\n', note: `The first difference of consecutive words gives $t<f$, $w<e$, $r<t$, $e<r$: the only order is \`wertf\`.` }, { input: '2\nz\nx\n', output: 'zx\n' }, { input: '2\nabc\nab\n', output: 'impossible\n', note: `A word cannot come before its own prefix.` }],
  generateTests() {
    const r = rng(5104);
    const sorted = (n: number, sigma: number, maxLen: number) => {
      const perm = Array.from({ length: sigma }, (_, i) => String.fromCharCode(97 + i));
      for (let i = sigma - 1; i > 0; i--) { const j = r.int(0, i); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const rank = new Map(perm.map((c, i) => [c, i]));
      const cmp = (a: string, b: string) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return rank.get(a[i])! - rank.get(b[i])!; return a.length - b.length; };
      const w = Array.from({ length: n }, () => word(r, r.int(1, maxLen), sigma)).sort(cmp);
      return `${n}\n${w.join('\n')}\n`;
    };
    const unsorted = (n: number, sigma: number, maxLen: number) => `${n}\n${Array.from({ length: n }, () => word(r, r.int(1, maxLen), sigma)).join('\n')}\n`;
    return [T('5\nwrt\nwrf\ner\nett\nrftt\n'), T('2\nz\nx\n'), T('2\nabc\nab\n'), T('1\nabc\n'), T('3\nab\nab\nab\n'), T(sorted(6, 4, 3)), T(sorted(30, 5, 4)), T(unsorted(8, 3, 3)), T(sorted(100000, 26, 5)), T(sorted(100000, 8, 9)), T(unsorted(100000, 26, 5))];
  },
  reference(input) {
    const t = tokens(input);
    const n = Number(t[0]);
    const w = t.slice(1, 1 + n);
    const present = new Array<boolean>(26).fill(false);
    for (const s of w) for (const ch of s) present[ch.charCodeAt(0) - 97] = true;
    const adj = Array.from({ length: 26 }, () => new Set<number>());
    for (let i = 0; i + 1 < n; i++) {
      const a = w[i], b = w[i + 1];
      let j = 0;
      while (j < a.length && j < b.length && a[j] === b[j]) j++;
      if (j === a.length || j === b.length) { if (a.length > b.length) return 'impossible'; continue; }
      adj[a.charCodeAt(j) - 97].add(b.charCodeAt(j) - 97);
    }
    const indeg = new Array<number>(26).fill(0);
    for (let u = 0; u < 26; u++) for (const v of adj[u]) indeg[v]++;
    const done = new Array<boolean>(26).fill(false);
    let out = '', total = present.filter(Boolean).length;
    for (let step = 0; step < total; step++) {
      let pick = -1;
      for (let c = 0; c < 26; c++) if (present[c] && !done[c] && indeg[c] === 0) { pick = c; break; }
      if (pick < 0) return 'impossible';
      done[pick] = true; out += String.fromCharCode(97 + pick);
      for (const v of adj[pick]) indeg[v]--;
    }
    return out;
  },
  editorial: `Only the **first position where two consecutive words differ** carries information: if it holds $x$ in the first word and $y$ in the second, then $x$ must come before $y$ in the alien alphabet. Collect these constraints as the edges of a directed graph on the letters that appear, then **topologically sort** it.

Two ways to get \`impossible\`: a longer word placed before one of its prefixes (\`abc\` then \`ab\`), which no alphabet can explain; or a **cycle** among the constraints, in which case the sort cannot place every letter.

For the smallest order, run Kahn's algorithm but always remove the **smallest available letter** (a scan over 26 letters, or a heap). With at most 26 vertices and $n - 1$ constraints (deduplicated), the cost is dominated by reading the words: $O(\\text{total length} + 26^2)$.

*Interview angle.* The two pitfalls the interviewers wait for are the prefix case and the duplicate edges that would corrupt the in-degrees.`,
};

export const lruCache: CodingProblem = {
  id: 'lru-cache',
  title: 'Least Recently Used',
  rating: 1600,
  tags: ['design', 'hash table', 'linked list', 'simulation'],
  timeLimitMs: 2000,
  legend: `Simulate a cache that stores at most $c$ key–value pairs and evicts the **least recently used** key when it is full. Process $q$ operations:

- \`put k v\`: store the value $v$ under the key $k$ (replacing the old value if the key exists) and mark $k$ as the most recently used. If the key is new and the cache already holds $c$ keys, first evict the least recently used one.
- \`get k\`: print the value stored under $k$, or $-1$ if it is absent. A successful \`get\` marks $k$ as the most recently used.`,
  inputSpec: `The first line contains $c$ and $q$ ($1 \\le c \\le 10^5$, $1 \\le q \\le 2 \\cdot 10^5$). Each of the next $q$ lines is an operation. Keys and values are integers between $0$ and $10^9$. There is at least one \`get\`.`,
  outputSpec: `Print the results of the \`get\` operations in order, separated by spaces.`,
  samples: [{ input: '2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n', output: '1 -1 -1 3 4\n', note: `\`put 3 3\` evicts key 2 (key 1 was just used); \`put 4 4\` evicts key 1.` }],
  generateTests() {
    const r = rng(5105);
    const build = (c: number, q: number, keys: number) => {
      const lines = [`${c} ${q}`];
      for (let i = 0; i < q - 1; i++) lines.push(r.next() < 0.5 ? `put ${r.int(0, keys)} ${r.int(0, 1e9)}` : `get ${r.int(0, keys)}`);
      lines.push(`get ${r.int(0, keys)}`);
      return lines.join('\n') + '\n';
    };
    const cyc = (c: number, q: number) => { const lines = [`${c} ${q}`]; for (let i = 0; i < q - 1; i++) lines.push(i % 2 === 0 ? `put ${i} ${i}` : `get ${i - 1}`); lines.push('get 0'); return lines.join('\n') + '\n'; };
    return [T('2 9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4\n'), T('1 3\nput 5 7\nput 6 8\nget 5\n'), T(build(3, 30, 6)), T(build(5, 200, 8)), T(build(1000, 200000, 2000)), T(build(100000, 200000, 150000)), T(build(1, 200000, 3)), T(cyc(50000, 200000))];
  },
  reference(input) {
    const t = tokens(input);
    const c = Number(t[0]), q = Number(t[1]);
    const m = new Map<number, number>(); // a Map iterates in insertion order: the first key is the least recently used
    const out: number[] = [];
    let pos = 2;
    for (let i = 0; i < q; i++) {
      const op = t[pos];
      if (op === 'get') {
        const k = Number(t[pos + 1]);
        pos += 2;
        const v = m.get(k);
        if (v === undefined) { out.push(-1); continue; }
        m.delete(k); m.set(k, v); out.push(v);
      } else {
        const k = Number(t[pos + 1]), v = Number(t[pos + 2]);
        pos += 3;
        if (m.has(k)) m.delete(k);
        else if (m.size === c) m.delete(m.keys().next().value as number);
        m.set(k, v);
      }
    }
    return out.join(' ');
  },
  editorial: `Both operations must run in $O(1)$. A hash table finds an entry in constant time, but it does not know the usage order; a **doubly linked list** keeps the entries ordered from the least to the most recently used, and can move any node to the end in constant time **if you already hold a pointer to it**. So combine them: the hash table maps each key to its list node.

- \`get\`: look up the node, move it to the most-recent end, return the value.
- \`put\`: if the key exists, update the value and move the node; otherwise, if the cache is full, remove the node at the least-recent end (and its table entry), then append the new node.

Languages whose maps remember insertion order (JavaScript's \`Map\`, Python's \`OrderedDict\`) provide the list for free: deleting and re-inserting a key moves it to the end. In an interview you are usually asked to build the list by hand, with sentinel head and tail nodes to avoid special cases.`,
};

export const prefixCount: CodingProblem = {
  id: 'prefix-count',
  title: 'Autocomplete Counts',
  rating: 1400,
  tags: ['strings', 'trie', 'binary search', 'sorting'],
  timeLimitMs: 2000,
  legend: `A search box has a list of $n$ words (repeats allowed, and each occurrence counts). For each of $q$ typed prefixes, report **how many words** of the list start with that prefix.`,
  inputSpec: `The first line contains $n$ and $q$ ($1 \\le n, q \\le 10^5$). Each of the next $n$ lines contains a word, then each of the next $q$ lines contains a prefix. All strings are non-empty, made of lowercase letters, and the total length of all strings is at most $2 \\cdot 10^6$.`,
  outputSpec: `Print the $q$ counts, separated by spaces.`,
  samples: [{ input: '5 4\napple\napp\napply\napt\nbanana\napp\nap\nb\nc\n', output: '3 4 1 0\n', note: `\`app\` is a prefix of \`apple\`, \`app\` and \`apply\`.` }],
  generateTests() {
    const r = rng(5106);
    const build = (n: number, q: number, sigma: number, maxLen: number) => {
      const w = Array.from({ length: n }, () => word(r, r.int(1, maxLen), sigma));
      const qs = Array.from({ length: q }, () => { const s = w[r.int(0, n - 1)]; return r.next() < 0.7 ? s.slice(0, r.int(1, s.length)) : word(r, r.int(1, maxLen), sigma); });
      return `${n} ${q}\n${w.join('\n')}\n${qs.join('\n')}\n`;
    };
    const deep = Array.from({ length: 1000 }, (_, i) => 'a'.repeat(500 + (i % 7)) + word(r, 3, 2));
    return [T('5 4\napple\napp\napply\napt\nbanana\napp\nap\nb\nc\n'), T('1 1\na\na\n'), T(build(10, 10, 2, 4)), T(build(1000, 1000, 3, 8)), T(build(100000, 100000, 26, 10)), T(build(100000, 100000, 2, 12)), T(`1000 3\n${deep.join('\n')}\n${'a'.repeat(500)}\n${'a'.repeat(503)}\n${'a'.repeat(506)}b\n`)];
  },
  reference(input) {
    const t = tokens(input);
    const n = Number(t[0]), q = Number(t[1]);
    const w = t.slice(2, 2 + n).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const lowerBound = (x: string) => { let lo = 0, hi = n; while (lo < hi) { const mid = (lo + hi) >> 1; if (w[mid] < x) lo = mid + 1; else hi = mid; } return lo; };
    const out: number[] = [];
    for (let i = 0; i < q; i++) { const p = t[2 + n + i]; out.push(lowerBound(p + '{') - lowerBound(p)); } // '{' comes right after 'z'
    return out.join(' ');
  },
  editorial: `**Sorted array.** In a sorted list, all the words starting with a given prefix $p$ form one contiguous block: it begins at the first word $\\ge p$ and ends just before the first word $\\ge p$ followed by a character larger than every letter (here \`{\`, the character after \`z\`). Two binary searches give the count: $O(|p| \\log n)$ per query.

**Trie.** The classic alternative stores the words in a trie with a counter at each node (the number of words passing through it). A query walks down $|p|$ nodes and reads the counter: $O(|p|)$ per query, at the price of more memory, $O(\\text{total length} \\cdot \\sigma)$ with arrays of children. Interviewers like to see you weigh these two, and then the extension to "return the top 3 completions", which needs more data in each node.`,
};

export const splitArray: CodingProblem = {
  id: 'split-array',
  title: 'Splitting the Workload',
  rating: 1700,
  tags: ['binary search', 'greedy', 'dp'],
  timeLimitMs: 2000,
  legend: `You have $n$ tasks in a fixed order, the $i$-th needing $a_i$ units of work. You must hand them to exactly $k$ workers, each receiving a **non-empty contiguous block** of tasks. The finishing time is the largest total work of a worker.

What is the **smallest** finishing time achievable?`,
  inputSpec: `The first line contains $n$ and $k$ ($1 \\le k \\le n \\le 10^5$). The second line contains $a_1, \\dots, a_n$ ($1 \\le a_i \\le 10^9$).`,
  outputSpec: `Print the minimum possible largest block sum.`,
  samples: [{ input: '5 2\n7 2 5 10 8\n', output: '18\n', note: `Split as $[7,2,5]$ and $[10,8]$: sums 14 and 18.` }],
  generateTests() {
    const r = rng(5107);
    const n = 100000;
    return [T('5 2\n7 2 5 10 8\n'), T('1 1\n5\n'), T('4 4\n1 2 3 4\n'), T(`8 3\n${ints(r, 8, 1, 9)}\n`), T(`30 7\n${ints(r, 30, 1, 100)}\n`), T(`${n} 1\n${ints(r, n, 1, 1e9)}\n`), T(`${n} ${n}\n${ints(r, n, 1, 1e9)}\n`), T(`${n} 777\n${ints(r, n, 1, 1e9)}\n`), T(`${n} 50000\n${ints(r, n, 1, 10)}\n`)];
  },
  reference(input) {
    const t = tokens(input).map(Number);
    const n = t[0], k = t[1];
    let lo = 0, hi = 0;
    for (let i = 0; i < n; i++) { lo = Math.max(lo, t[2 + i]); hi += t[2 + i]; }
    const parts = (cap: number) => { let c = 1, cur = 0; for (let i = 0; i < n; i++) { if (cur + t[2 + i] > cap) { c++; cur = 0; } cur += t[2 + i]; } return c; };
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (parts(mid) <= k) hi = mid; else lo = mid + 1; }
    return String(lo);
  },
  editorial: `Instead of searching for the split, **binary search the answer**. For a candidate finishing time $C$ the question "can the tasks be split into at most $k$ blocks of sum $\\le C$?" is answered greedily in $O(n)$: fill each block as much as possible, and start a new one when the next task does not fit. The predicate is monotone in $C$ (a larger limit never hurts), so a binary search between $\\max a_i$ (a block must hold the largest task) and $\\sum a_i$ (one block) finds the smallest feasible $C$: $O(n \\log \\sum a_i)$.

Using *at most* $k$ blocks is the same as using exactly $k$ because $k \\le n$: any block of two or more tasks can be cut in two without raising the maximum. The $O(n^2 k)$ dynamic programme also works but is far too slow here; mentioning it first and then improving on it is a good interview narrative.`,
};

export const editDistance: CodingProblem = {
  id: 'edit-distance',
  title: 'Edit Distance',
  rating: 1600,
  tags: ['dp', 'strings'],
  timeLimitMs: 2000,
  legend: `The **edit distance** between two strings is the minimum number of single-character operations that turn the first into the second, where an operation is an insertion, a deletion or a replacement of one character.

Compute the edit distance between $a$ and $b$.`,
  inputSpec: `The first line contains $a$ and the second line contains $b$: non-empty strings of lowercase letters, each of length at most $2000$.`,
  outputSpec: `Print the edit distance.`,
  samples: [{ input: 'horse\nros\n', output: '3\n', note: `\`horse\` → \`rorse\` (replace h with r) → \`rose\` (delete r) → \`ros\` (delete e).` }],
  generateTests() {
    const r = rng(5108);
    const mutate = (s: string, k: number) => { const a = [...s]; for (let i = 0; i < k; i++) { const p = r.int(0, a.length - 1), c = r.int(0, 2); if (c === 0) a[p] = String.fromCharCode(97 + r.int(0, 25)); else if (c === 1) a.splice(p, 1); else a.splice(p, 0, String.fromCharCode(97 + r.int(0, 25))); if (!a.length) a.push('a'); } return a.join(''); };
    const base = word(r, 2000, 26), small = word(r, 2000, 2);
    return [T('horse\nros\n'), T('a\na\n'), T('a\nb\n'), T('abc\nabc\n'), T(`${word(r, 8, 3)}\n${word(r, 7, 3)}\n`), T(`${word(r, 60, 4)}\n${word(r, 55, 4)}\n`), T(`${word(r, 2000, 26)}\n${word(r, 2000, 26)}\n`), T(`${small}\n${mutate(small, 300)}\n`), T(`${base}\n${base}\n`), T(`${'a'.repeat(2000)}\n${'b'.repeat(1)}\n`), T(`${base}\n${mutate(base, 50)}\n`)];
  },
  reference(input) {
    const [a, b] = tokens(input);
    const n = a.length, m = b.length;
    let prev = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const cur = new Array<number>(m + 1);
      cur[0] = i;
      for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return String(prev[m]);
  },
  editorial: `Let $f(i, j)$ be the edit distance between the first $i$ characters of $a$ and the first $j$ characters of $b$. Looking at the last characters:
$$f(i,j) = \\min\\bigl(f(i-1,j) + 1,\\ f(i,j-1) + 1,\\ f(i-1,j-1) + [a_i \\ne b_j]\\bigr),$$
that is, delete $a_i$, insert $b_j$, or match / replace the two characters. The base cases are $f(i, 0) = i$ and $f(0, j) = j$. The table has $nm = 4 \\cdot 10^6$ cells; since a row depends only on the previous one, the memory can be $O(m)$.

*Follow-ups that Google interviewers like.* Recover the actual operations (keep the table, or use Hirschberg's trick to keep linear memory); handle $10^5$-character strings when the distance is known to be at most $d$ (compute only a band of width $2d+1$, in $O(nd)$); give the operations different costs.`,
};

export const gCodeA: CodingProblem[] = [meetingRooms, longestFreeGap, wordLadder, alienDictionary, lruCache, prefixCount, splitArray, editDistance];

import type { TestCase } from '../types';
import type { rng } from '../lib/rng';

export const T = (input: string): TestCase => ({ input });

type Rng = ReturnType<typeof rng>;

/** `n` random integers in [lo, hi], separated by spaces. */
export const ints = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi)).join(' ');

/** A random lowercase string of length `n` over the first `sigma` letters. */
export const word = (r: Rng, n: number, sigma: number) => Array.from({ length: n }, () => String.fromCharCode(97 + r.int(0, sigma - 1))).join('');

/** A random permutation of 1..n. */
export function permutation(r: Rng, n: number): number[] {
  const p = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = r.int(0, i); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}

/** A binary min-heap of [key, value] pairs, ordered by key and then by value. */
export class MinHeap {
  private a: [number, number][] = [];
  get size() { return this.a.length; }
  private less(x: [number, number], y: [number, number]) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }
  push(key: number, value: number) {
    const a = this.a;
    a.push([key, value]);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): [number, number] {
    const a = this.a, top = a[0], last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, rr = l + 1;
        let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (rr < a.length && this.less(a[rr], a[m])) m = rr;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

import type { CodingProblem } from '../types';
import { assembleWinter } from './winter';
import { winCodeVariants } from './win-code-a';
import { winCodeB } from './win-code-b';
import { winCodeC } from './win-code-c';
import { winRl1Code, winSwercCode, winRl2Code } from './win-code-themed';

const byId = Object.fromEntries([...winCodeVariants, ...winCodeB, ...winCodeC].map((p) => [p.id, p]));
const pick = (ids: string[]): CodingProblem[] => ids.map((id) => { if (!byId[id]) throw new Error(`unknown winter problem ${id}`); return byId[id]; });

/** The 29 ordinary days of the winter stretch, in order. Eight of them are variations of earlier problems. */
const FREE = pick([
  // 1 – 11 December
  'majority-vote', 'odd-xor', 'kth-ancestor', 'median-cost', 'coin-ways', 'sliding-window-max', 'sparse-range-min', 'radar-cover', 'rect-sum-2d', 'interval-scheduling', 'diagonal-paths',
  // 20 – 26 December
  'fibonacci-huge', 'max-xor-pair', 'few-distinct-count', 'dag-longest-path', 'shortest-period', 'longest-divisible-stretch', 'divisor-count-queries',
  // 31 December – 10 January
  'subset-sum-count', 'ends-game', 'distinct-substrings-length', 'leftover-staircase', 'kth-pair-sum', 'assignment-bitmask', 'linear-congruence', 'bridges-count', 'cheapest-clusters', 'meet-in-the-middle', 'scc-count',
]);

export const winterCode: CodingProblem[] = assembleWinter(FREE, winRl1Code, winSwercCode, winRl2Code);

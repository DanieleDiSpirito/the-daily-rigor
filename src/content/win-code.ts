import type { CodingProblem } from '../types';
import { assembleWinter } from './winter';
import { winCodeVariants } from './win-code-a';
import { winCodeB } from './win-code-b';
import { winCodeC } from './win-code-c';
import { gCodeA } from './g-code-a';
import { gCodeB } from './g-code-b';
import { winRl1Code, winSwercCode } from './win-code-themed';

const byId = Object.fromEntries([...winCodeVariants, ...winCodeB, ...winCodeC, ...gCodeA, ...gCodeB].map((p) => [p.id, p]));
const pick = (ids: string[]): CodingProblem[] => ids.map((id) => { if (!byId[id]) throw new Error(`unknown winter problem ${id}`); return byId[id]; });

/** The 15 ordinary days of the winter stretch, in order. Four of them are variations of earlier problems. */
const FREE = pick([
  // 1 – 11 December
  'majority-vote', 'odd-xor', 'kth-ancestor', 'median-cost', 'coin-ways', 'sliding-window-max', 'sparse-range-min', 'radar-cover', 'rect-sum-2d', 'interval-scheduling', 'diagonal-paths',
  // 20 – 23 December
  'fibonacci-huge', 'max-xor-pair', 'few-distinct-count', 'dag-longest-path',
]);

/** 24 December – 10 January: the questions that big-tech coding interviews keep asking (arrays and intervals, strings, graphs, design, dynamic programming). */
const INTERVIEW = pick([
  // 24 – 31 December
  'meeting-rooms', 'longest-free-gap', 'prefix-count', 'rain-water', 'merge-accounts', 'median-stream', 'split-array', 'lru-cache',
  // 1 – 10 January
  'word-ladder', 'min-window', 'alien-dictionary', 'histogram-rectangle', 'nesting-dolls', 'edit-distance', 'knight-dialer', 'bridges-count', 'ends-game', 'kth-pair-sum',
]);

export const winterCode: CodingProblem[] = assembleWinter(FREE, winRl1Code, winSwercCode, INTERVIEW);

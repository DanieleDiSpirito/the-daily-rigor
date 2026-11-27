import type { Paper } from '../types';
import { assembleWinter } from './winter';
import { winPapersA } from './win-papers-a';
import { winPapersB } from './win-papers-b';
import { winPapersC } from './win-papers-c';
import { winRl1Papers, winSwercPapers, winRl2Papers } from './win-papers-themed';

const byId = Object.fromEntries([...winPapersA, ...winPapersB, ...winPapersC].map((p) => [p.id, p]));
const pick = (ids: string[]): Paper[] => ids.map((id) => { if (!byId[id]) throw new Error(`unknown winter paper ${id}`); return byId[id]; });

/** The 29 ordinary days of the winter stretch, in order. */
const FREE = pick([
  // 1 – 11 December
  'cook-1971', 'srivastava-2014', 'bahdanau-2014', 'mikolov-2013', 'ongaro-2014', 'sutskever-2014', 'ghemawat-2003', 'radford-2019', 'rivest-1978', 'ioffe-2015', 'codd-1970',
  // 20 – 26 December
  'hoare-1962', 'dosovitskiy-2020', 'decandia-2007', 'kingma-2013', 'karp-1972', 'thompson-1984', 'radford-2021',
  // 31 December – 10 January
  'raffel-2019', 'shor-1994', 'goodfellow-2015', 'turing-1936', 'ronneberger-2015', 'su-2021', 'lamport-2001', 'gu-2023', 'touvron-2023', 'hamming-1950', 'rombach-2022',
]);

export const winterPapers: Paper[] = assembleWinter(FREE, winRl1Papers, winSwercPapers, winRl2Papers);

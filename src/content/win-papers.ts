import type { Paper } from '../types';
import { assembleWinter } from './winter';
import { winPapersA } from './win-papers-a';
import { winPapersB } from './win-papers-b';
import { winPapersC } from './win-papers-c';
import { gPapersA } from './g-papers-a';
import { gPapersB } from './g-papers-b';
import { winRl1Papers, winSwercPapers } from './win-papers-themed';

const byId = Object.fromEntries([...winPapersA, ...winPapersB, ...winPapersC, ...gPapersA, ...gPapersB].map((p) => [p.id, p]));
const pick = (ids: string[]): Paper[] => ids.map((id) => { if (!byId[id]) throw new Error(`unknown winter paper ${id}`); return byId[id]; });

/** The 15 ordinary days of the winter stretch, in order. */
const FREE = pick([
  // 1 – 11 December
  'cook-1971', 'srivastava-2014', 'bahdanau-2014', 'mikolov-2013', 'ongaro-2014', 'sutskever-2014', 'ghemawat-2003', 'radford-2019', 'rivest-1978', 'ioffe-2015', 'codd-1970',
  // 20 – 23 December
  'hoare-1962', 'dosovitskiy-2020', 'decandia-2007', 'kingma-2013',
]);

/** 24 December – 10 January: the data structures and the Google systems that interviews are built around. */
const INTERVIEW = pick([
  // 24 – 31 December
  'bloom-1970', 'pugh-1990', 'karger-1997', 'pagh-2001', 'cormode-2005', 'flajolet-2007', 'oneil-1996', 'lamport-2001',
  // 1 – 10 January
  'fischer-1985', 'burrows-2006', 'gilbert-2002', 'chang-2006', 'melnik-2010', 'malewicz-2010', 'sigelman-2010', 'verma-2015', 'abadi-2016', 'corbett-2012',
]);

export const winterPapers: Paper[] = assembleWinter(FREE, winRl1Papers, winSwercPapers, INTERVIEW);

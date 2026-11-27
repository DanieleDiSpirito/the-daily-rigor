/** The winter stretch of the programme: days 36 to 76 (1 December 2026 – 10 January 2027), 41 days.
 *
 *  Each pool gets 29 ordinary items and three themed groups, which are slotted at fixed dates:
 *    12 – 16 Dec  reinforcement learning (5)
 *    17 – 19 Dec  contest essentials, for the SWERC on the 20th (3)
 *    27 – 30 Dec  reinforcement learning again (4)
 *  The ordinary items fill all the other days in the order given. */
export const WINTER_FIRST_DAY = 36;
export const WINTER_DAYS = 41;

export function assembleWinter<T>(free: T[], rl1: T[], swerc: T[], rl2: T[]): T[] {
  if (free.length !== 29 || rl1.length !== 5 || swerc.length !== 3 || rl2.length !== 4) {
    throw new Error(`Winter layout needs 29 + 5 + 3 + 4 items, got ${free.length} + ${rl1.length} + ${swerc.length} + ${rl2.length}`);
  }
  return [...free.slice(0, 11), ...rl1, ...swerc, ...free.slice(11, 18), ...rl2, ...free.slice(18)];
}

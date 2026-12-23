/** The winter stretch of the programme: days 36 to 76 (1 December 2026 – 10 January 2027), 41 days.
 *
 *  Three themed groups are slotted at fixed dates:
 *    12 – 16 Dec  reinforcement learning (5)
 *    17 – 19 Dec  contest essentials, for the SWERC on the 20th (3)
 *    24 Dec – 10 Jan  interview classics, in preparation for the Google interviews (18)
 *  The 15 ordinary items fill the remaining days (1 – 11 Dec and 20 – 23 Dec) in the order given. */
export const WINTER_FIRST_DAY = 36;
export const WINTER_DAYS = 41;

export function assembleWinter<T>(free: T[], rl1: T[], swerc: T[], interview: T[]): T[] {
  if (free.length !== 15 || rl1.length !== 5 || swerc.length !== 3 || interview.length !== 18) {
    throw new Error(`Winter layout needs 15 + 5 + 3 + 18 items, got ${free.length} + ${rl1.length} + ${swerc.length} + ${interview.length}`);
  }
  return [...free.slice(0, 11), ...rl1, ...swerc, ...free.slice(11), ...interview];
}

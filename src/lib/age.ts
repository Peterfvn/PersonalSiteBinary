// Age in years, to the sub-second. Used at build time (for the first render)
// and in the browser (src/scripts/age.ts), so both agree.

// Local midnight, October 2, 2003. Month index 9 is October.
export const BIRTH_DATE = new Date(2003, 9, 2);

const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

export function ageInYears(now: number = Date.now()): number {
	return (now - BIRTH_DATE.getTime()) / MS_PER_YEAR;
}

const BIRTH_DATE = new Date(2003, 9, 2); // October 2; months count from 0
const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

/** Used for the first render at build time, then to keep it ticking in the browser. */
export function ageInYears(now: number = Date.now()): number {
	return (now - BIRTH_DATE.getTime()) / MS_PER_YEAR;
}

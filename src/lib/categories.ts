// In stack order, from silicon up. PROJECTS and SCENES follow the same order.
// Keep `short` to one word, so the line of categories stays compact.
export const CATEGORIES = [
	{ name: 'Hardware & Embedded Systems', short: 'hardware' },
	{ name: 'Systems', short: 'systems' },
	{ name: 'Compilers', short: 'compilers' },
	{ name: 'Machine Learning', short: 'ml' },
];
// Where the page starts, with nothing chosen. SCENES has one more entry, for this.
export const HOME = CATEGORIES.length;
export const HOME_CAPTION = 'pick a category';

/** A word as bits, one per letter (the last bit of its character code), so the width stays the same. */
export const toBits = (word: string) => [...word].map((c) => c.charCodeAt(0) & 1).join('');

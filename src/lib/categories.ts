// In stack order, from silicon up. PROJECTS and SCENES follow the same order.
// Keep `short` to one word, so the line of categories stays compact.
export const CATEGORIES = [
	{ name: 'Hardware & Embedded Systems', short: 'hardware' },
	{ name: 'Systems', short: 'systems' },
	{ name: 'Compilers', short: 'compilers' },
	{ name: 'Machine Learning', short: 'ml' },
];
export const START = 1; // Systems: it builds itself from a point

/** A word as bits, one per letter (the last bit of its character code), so the width stays the same. */
export const toBits = (word: string) => [...word].map((c) => c.charCodeAt(0) & 1).join('');

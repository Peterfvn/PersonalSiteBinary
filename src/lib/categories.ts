// Categories in stack order, from silicon up. Web is left out until there is enough for it.
// The order matches SCENES in src/scripts/scenes/scenes.ts.
// `short` is the name in the index line; keep it to one word so the line stays compact.
export const CATEGORIES = [
	{ name: 'Hardware & Embedded Systems', short: 'hardware' },
	{ name: 'Systems', short: 'systems' },
	{ name: 'Compilers', short: 'compilers' },
	{ name: 'Machine Learning', short: 'ml' },
];
export const START = 1; // Systems: it builds itself from a point

/** A word as bits, one per letter (the last bit of its character code), so it keeps its width. */
export const toBits = (word: string) => [...word].map((c) => c.charCodeAt(0) & 1).join('');

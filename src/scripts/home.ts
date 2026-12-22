// Opening sequence for the home page.
// The name is typed between braces in the centered layout, then it moves to the
// top middle, where the static layout (the no-JS page) takes over.
// Timings are in milliseconds from the start of the opening.

import { startCategories } from './categories';

const T = {
	bracesAt: 200, // braces fade in
	bracesFor: 150,
	firstKey: 450, // first letter is typed
	keyGap: 120, // time between letters
	keyFor: 300, // each letter flashes the accent, then settles
	handoffAt: 1400, // name starts moving to the top middle
	handoffFor: 500,
};

const root = document.documentElement;

// The opening only runs when the head script set the `intro` class.
// Without JS, or with reduced motion, the page is already in its final layout.
if (root.classList.contains('intro')) {
	runOpening();
} else {
	startCategories();
}

function runOpening(): void {
	const nameEl = document.getElementById('name') as HTMLElement;
	const caret = document.getElementById('caret') as HTMLElement;
	const braces = Array.from(nameEl.querySelectorAll<HTMLElement>('.brace'));
	const letters = Array.from(nameEl.querySelectorAll<HTMLElement>('.letter'));

	const styles = getComputedStyle(root);
	const line = styles.getPropertyValue('--line').trim();
	const accent = styles.getPropertyValue('--accent').trim();

	braces.forEach((el) => {
		el.animate([{ opacity: 0 }, { opacity: 1 }], {
			delay: T.bracesAt,
			duration: T.bracesFor,
			fill: 'both',
		});
	});

	letters.forEach((el, i) => {
		const at = T.firstKey + i * T.keyGap;
		el.animate(
			[
				{ opacity: 0, color: accent },
				{ opacity: 1, color: accent, offset: 0.4 },
				{ opacity: 1, color: line },
			],
			{ delay: at, duration: T.keyFor, fill: 'both' },
		);
		// The caret moves along with the typing.
		setTimeout(() => el.after(caret), at);
	});

	setTimeout(() => handoff(nameEl, caret), T.handoffAt);
}

// FLIP: measure the centered name, switch to the final layout, then animate
// from the old box to the new one. The final layout is the static page itself.
function handoff(nameEl: HTMLElement, caret: HTMLElement): void {
	const from = nameEl.getBoundingClientRect();
	caret.remove();
	root.classList.remove('intro');
	const to = nameEl.getBoundingClientRect();

	const scale = from.width / to.width;
	const dx = from.left + from.width / 2 - (to.left + to.width / 2);
	const dy = from.top + from.height / 2 - (to.top + to.height / 2);

	nameEl.animate(
		[
			{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
			{ transform: 'none' },
		],
		{ duration: T.handoffFor, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' },
	);

	// The intro text and categories appear under the name once it has landed.
	document.querySelectorAll<HTMLElement>('.after').forEach((el) => {
		el.animate([{ opacity: 0 }, { opacity: 1 }], {
			delay: T.handoffFor * 0.6,
			duration: 400,
			fill: 'backwards',
		});
	});
	setTimeout(startCategories, T.handoffFor * 0.6 + 200);
}

// The opening: the name is typed between braces in the center of the page, then
// moves up to its place in the final layout. Without JS, or with reduced motion,
// the page starts in the final layout.
import { startCategories } from './categories';

// Milliseconds from the start of the opening.
const T = {
	bracesAt: 200, // braces fade in
	bracesFor: 150,
	firstKey: 450, // first letter is typed
	keyGap: 120, // time between letters
	keyFor: 300, // each letter flashes the accent, then settles
	handoffAt: 1400, // name starts moving to the top middle
	handoffFor: 500,
	contentAfter: 300, // the rest of the page fades in, this long after the handoff starts
	contentFor: 400,
};

const root = document.documentElement;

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
		setTimeout(() => el.after(caret), at);
	});

	setTimeout(() => handoff(nameEl, caret), T.handoffAt);
}

// Measure the centered name, switch to the final layout, then animate from the old box to the new one.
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

	document.querySelectorAll<HTMLElement>('.after').forEach((el) => {
		el.animate([{ opacity: 0 }, { opacity: 1 }], {
			delay: T.contentAfter,
			duration: T.contentFor,
			fill: 'backwards',
		});
	});
	setTimeout(startCategories, T.contentAfter + T.contentFor / 2);
}

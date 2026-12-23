// The project lists. One that is too long for its place gets a box to scroll in: rows turn
// to bits at its edges, and a column of bits on the right shows how far along you are.
import { PROJECTS } from '../lib/projects';
import { decodeText } from './decode-text';
import { clamp } from './scenes/draw';

const area = document.getElementById('projects') as HTMLElement;
const outline = document.getElementById('list-outline') as HTMLElement;
const total = document.getElementById('list-total') as HTMLElement;
const rail = document.getElementById('list-rail') as HTMLElement;
const more = document.getElementById('list-more') as HTMLButtonElement;
const lists = Array.from(area.querySelectorAll<HTMLElement>('.project-list'));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const EDGE = 52; // px over which rows turn to bits
const RAIL_BIT = 17; // px per bit of the rail

let shown = -1; // -1 when no list is
let beat = 0; // the bits change with it

const names = (i: number) => Array.from(lists[i]?.querySelectorAll<HTMLElement>('.project-name') ?? []);
const scrolls = (ul: HTMLElement) => ul.scrollHeight > ul.clientHeight + 2;
const bit = (n: number) => (n % 3 === 1 ? '1' : '0');

/** Swap the list; each name decodes out of the one that was in its row. Without a list for `to`, none is shown. */
export function showProjects(to: number): void {
	const old = names(shown).map((el) => el.textContent ?? '');
	const opening = !lists[shown];
	lists[shown]?.classList.remove('shown');
	shown = lists[to] ? to : -1;
	const ul = lists[shown];
	if (ul) {
		ul.classList.add('shown');
		ul.scrollTop = 0;
		names(to).forEach((el, row) => {
			el.textContent = old[row] ?? '';
			decodeText(el, PROJECTS[to][row].name);
		});
	}
	fit();
	if (opening && ul && scrolls(ul) && !reduce.matches) drawBorder(ul);
}

/** Work out which lists need the box. */
function fit(): void {
	const ul = lists[shown];
	area.classList.toggle('has-long', lists.some(scrolls)); // keeps room for the box, so the page never jumps
	area.classList.toggle('boxed', !!ul && scrolls(ul));
	for (const l of lists) l.tabIndex = scrolls(l) ? 0 : -1;
	update();
}

function update(): void {
	const ul = lists[shown];
	if (!ul) return;
	const box = ul.getBoundingClientRect();
	const left = ul.scrollHeight - ul.clientHeight - ul.scrollTop;
	// An edge only dissolves when there is more behind it.
	const above = Math.min(EDGE, ul.scrollTop);
	const below = Math.min(EDGE, left);
	let unseen = 0;

	Array.from(ul.children).forEach((li, row) => {
		const { top, bottom } = li.getBoundingClientRect();
		if (bottom > box.bottom + 8) unseen++;
		const inView = bottom > box.top && top < box.bottom;
		const fromTop = above > 1 ? (top - box.top + 14) / above : 1;
		const fromBottom = below > 1 ? (box.bottom - bottom + 14) / below : 1;
		dissolve(li as HTMLElement, row, inView ? clamp(Math.min(fromTop, fromBottom)) : 1);
	});

	if (!scrolls(ul)) return;

	total.textContent = `[ ${ul.children.length} projects ]`;
	more.textContent = left < 2 ? '[ ↑ back to top ]' : `[ ↓ ${Math.max(1, unseen)} more ]`;

	const bits = Math.floor(rail.clientHeight / RAIL_BIT);
	const lit = Math.max(2, Math.round((ul.clientHeight / ul.scrollHeight) * bits));
	const first = Math.round((ul.scrollTop / (ul.scrollTop + left)) * (bits - lit));
	rail.replaceChildren(
		...Array.from({ length: bits }, (_, i) => {
			const el = document.createElement('i');
			el.textContent = bit(i * 7 + Math.floor((beat + i * 3) / 9));
			el.classList.toggle('lit', i >= first && i < first + lit);
			return el;
		}),
	);
}

/** Show a row as text up to `solid` (0 to 1) of its length, and as bits after that. */
function dissolve(li: HTMLElement, row: number, solid: number): void {
	if (solid === 1 && !li.style.opacity) return; // already plain text
	li.style.opacity = solid === 1 ? '' : String(0.25 + 0.75 * solid);
	const { name, line } = PROJECTS[shown][row];
	const texts: [string, string][] = [['.project-name', name], ['.project-line', line]];
	for (const [part, text] of texts) {
		const keep = Math.floor(text.length * solid);
		const bits = [...text.slice(keep)].map((c, i) => (c === ' ' ? c : bit(row * 5 + (keep + i) * 7 + Math.floor((beat + (keep + i) * 3) / 4))));
		li.querySelector(part)!.textContent = text.slice(0, keep) + bits.join('');
	}
}

/** The box opens by drawing its border clockwise, while the list fades in. */
function drawBorder(ul: HTMLElement): void {
	const sides = (top: string, right: string, bottom: string, left: string, offset: number) => ({
		opacity: 1,
		backgroundSize: `${top} 1px, 1px ${right}, ${bottom} 1px, 1px ${left}`,
		offset,
	});
	outline.animate(
		[
			sides('0', '0', '0', '0', 0),
			sides('100%', '0', '0', '0', 0.35),
			sides('100%', '100%', '0', '0', 0.5),
			sides('100%', '100%', '100%', '0', 0.85),
			sides('100%', '100%', '100%', '100%', 1),
		],
		{ duration: 650 },
	);
	area.animate({ borderColor: ['transparent', 'transparent'] }, { duration: 650 });
	for (const el of [ul, total, rail, more]) el.animate({ opacity: [0, 1] }, { duration: 350, delay: 250, fill: 'backwards' });
}

for (const ul of lists) ul.addEventListener('scroll', update);
new ResizeObserver(fit).observe(area);
setInterval(() => {
	if (reduce.matches) return;
	beat++;
	update();
}, 140);

more.addEventListener('click', () => {
	const ul = lists[shown];
	const atEnd = ul.scrollTop + ul.clientHeight >= ul.scrollHeight - 2;
	ul.scrollTo({ top: atEnd ? 0 : ul.scrollTop + ul.clientHeight * 0.75, behavior: reduce.matches ? 'auto' : 'smooth' });
});

// Click or drag the rail to move through the list.
function jump(e: PointerEvent): void {
	const ul = lists[shown];
	const { top, height } = rail.getBoundingClientRect();
	ul.scrollTop = ((e.clientY - top) / height) * ul.scrollHeight - ul.clientHeight / 2;
}
rail.addEventListener('pointerdown', (e) => {
	rail.setPointerCapture(e.pointerId);
	jump(e);
});
rail.addEventListener('pointermove', (e) => {
	if (rail.hasPointerCapture(e.pointerId)) jump(e);
});

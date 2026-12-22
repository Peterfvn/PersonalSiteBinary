// Category navigation: one drawing with its name as a caption, and a line of every
// category. The chosen one is up in the caption, so its place in the line holds bits.
// Until one is chosen the page is at HOME, which has a drawing but no projects.
import { CATEGORIES, HOME, HOME_CAPTION, toBits } from '../lib/categories';
import { PROJECTS } from '../lib/projects';
import { decodeText } from './decode-text';
import { SCENES } from './scenes/scenes';
import { Stage } from './scenes/stage';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const nameCategory = document.getElementById('name-category') as HTMLElement;
const caption = document.getElementById('category') as HTMLElement;
const status = document.getElementById('category-status') as HTMLElement;
const slots = Array.from(document.querySelectorAll<HTMLButtonElement>('#category-index button'));
const lists = Array.from(document.querySelectorAll<HTMLElement>('.project-list'));

// Shown on screen so people know the arrow keys work.
const arrows = [
	{ key: 'ArrowLeft', el: document.getElementById('arrow-left') as HTMLButtonElement, step: -1 },
	{ key: 'ArrowRight', el: document.getElementById('arrow-right') as HTMLButtonElement, step: 1 },
];

let index = HOME;
let stage: Stage | null = null;

// Each element has at most one text animation running.
const running = new Map<HTMLElement, () => void>();
function decode(el: HTMLElement, text: string): void {
	running.get(el)?.();
	running.set(el, decodeText(el, text));
}

/** Called once the home content is on screen, so the first drawing builds in view. */
export function startCategories(): void {
	stage = new Stage(canvas, index);
	describe();
}

function describe(): void {
	canvas.setAttribute('aria-label', `Drawing of ${SCENES[index].label}`);
}

/** Show a category as chosen, or not, in the line of categories. */
function press(i: number, chosen: boolean): void {
	if (i === HOME) return;
	const { short } = CATEGORIES[i];
	decode(slots[i], chosen ? toBits(short) : short);
	slots[i].setAttribute('aria-pressed', String(chosen));
}

/** Swap the project list; each name decodes out of the one that was in its row. */
function showProjects(from: number, to: number): void {
	const names = (i: number) => Array.from(lists[i]?.querySelectorAll<HTMLElement>('.project-name') ?? []);
	const old = names(from).map((el) => el.textContent ?? '');
	names(to).forEach((el, row) => {
		el.textContent = old[row] ?? '';
		decode(el, PROJECTS[to][row].name);
	});
	lists[from]?.classList.remove('shown');
	lists[to]?.classList.add('shown');
}

function select(i: number): void {
	if (!stage || i === index) return;
	const category = i === HOME ? null : CATEGORIES[i];
	press(index, false);
	press(i, true);
	decode(caption, category?.name ?? HOME_CAPTION);
	decode(nameCategory, category ? `.${category.short}` : '');
	status.textContent = category?.name ?? 'No category';
	showProjects(index, i);
	stage.go(i);
	index = i;
	describe();
	for (const { el, step } of arrows) el.setAttribute('aria-disabled', String(index !== HOME && !CATEGORIES[index + step]));
}

/** One step along the categories, stopping at both ends. From HOME, right goes to the first and left to the last. */
function move(step: number): void {
	const to = index === HOME && step > 0 ? 0 : index + step;
	if (CATEGORIES[to]) select(to);
}

// Clicking the chosen category again goes back to HOME.
slots.forEach((el, i) => el.addEventListener('click', () => select(i === index ? HOME : i)));
for (const { el, step } of arrows) el.addEventListener('click', () => move(step));

// A clicked button keeps focus, and the next arrow key would outline it. Presses from the
// keyboard have no click count, so those keep their focus and outline.
for (const el of [...slots, ...arrows.map((a) => a.el)]) el.addEventListener('click', (e) => e.detail && el.blur());

addEventListener('keydown', (e) => {
	if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
	const arrow = arrows.find((a) => a.key === e.key);
	if (!arrow) return;
	e.preventDefault();
	arrow.el.classList.add('down');
	move(arrow.step);
	if (slots.includes(document.activeElement as HTMLButtonElement)) slots[index]?.focus();
});

const lift = () => arrows.forEach(({ el }) => el.classList.remove('down'));
addEventListener('keyup', lift);
addEventListener('blur', lift);

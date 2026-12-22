// Category navigation: one drawing with its name as a caption, and a line of every
// category. The chosen one is up in the caption, so its place in the line holds bits.
import { CATEGORIES, START, toBits } from '../lib/categories';
import { PROJECTS } from '../lib/projects';
import { decodeText } from './decode-text';
import { SCENES } from './scenes/scenes';
import { Stage } from './scenes/stage';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const caption = document.getElementById('category') as HTMLElement;
const status = document.getElementById('category-status') as HTMLElement;
const slots = Array.from(document.querySelectorAll<HTMLButtonElement>('#category-index button'));
const lists = Array.from(document.querySelectorAll<HTMLElement>('.project-list'));

// Shown on screen so people know the arrow keys work.
const arrows = {
	ArrowLeft: { el: document.getElementById('arrow-left') as HTMLButtonElement, step: -1 },
	ArrowRight: { el: document.getElementById('arrow-right') as HTMLButtonElement, step: 1 },
};

let index = START;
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
}

/** Swap the project list; each name decodes out of the one that was in its row. */
function showProjects(from: number, to: number): void {
	const names = (i: number) => Array.from(lists[i].querySelectorAll<HTMLElement>('.project-name'));
	const old = names(from).map((el) => el.textContent ?? '');
	names(to).forEach((el, row) => {
		el.textContent = old[row] ?? '';
		decode(el, PROJECTS[to][row].name);
	});
	lists[from].classList.remove('shown');
	lists[to].classList.add('shown');
}

function select(i: number): void {
	if (!stage || !CATEGORIES[i] || i === index) return;
	decode(slots[index], CATEGORIES[index].short);
	decode(slots[i], toBits(CATEGORIES[i].short));
	decode(caption, CATEGORIES[i].name);
	slots[index].setAttribute('aria-pressed', 'false');
	slots[i].setAttribute('aria-pressed', 'true');
	status.textContent = CATEGORIES[i].name;
	canvas.setAttribute('aria-label', `Drawing of ${SCENES[i].label}`);
	showProjects(index, i);
	stage.go(i);
	index = i;
	for (const { el, step } of Object.values(arrows)) el.setAttribute('aria-disabled', String(!CATEGORIES[index + step]));
}

slots.forEach((el, i) => el.addEventListener('click', () => select(i)));
for (const { el, step } of Object.values(arrows)) el.addEventListener('click', () => select(index + step));

addEventListener('keydown', (e) => {
	if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
	const arrow = arrows[e.key as keyof typeof arrows];
	if (!arrow) return;
	e.preventDefault();
	arrow.el.classList.add('down');
	select(index + arrow.step);
	if (slots.includes(document.activeElement as HTMLButtonElement)) slots[index].focus();
});

const lift = () => Object.values(arrows).forEach(({ el }) => el.classList.remove('down'));
addEventListener('keyup', lift);
addEventListener('blur', lift);

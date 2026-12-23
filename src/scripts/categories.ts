// Category navigation: one drawing with its name as a caption, and a line of every
// category. The chosen one is up in the caption, so its place in the line holds bits.
// Until one is chosen the page is at HOME, which has a drawing but no projects.
import { CATEGORIES, HOME, HOME_CAPTION, toBits } from '../lib/categories';
import { decodeText } from './decode-text';
import { showProjects } from './project-list';
import { SCENES, changeHome } from './scenes/scenes';
import { Stage } from './scenes/stage';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const nameCategory = document.getElementById('name-category') as HTMLElement;
const caption = document.getElementById('category') as HTMLElement;
const status = document.getElementById('category-status') as HTMLElement;
const slots = Array.from(document.querySelectorAll<HTMLButtonElement>('#category-index button'));

// Shown on screen so people know the arrow keys work.
const arrows = [
	{ key: 'ArrowLeft', el: document.getElementById('arrow-left') as HTMLButtonElement, step: -1 },
	{ key: 'ArrowRight', el: document.getElementById('arrow-right') as HTMLButtonElement, step: 1 },
];

let index = HOME;
let stage: Stage | null = null;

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
	decodeText(slots[i], chosen ? toBits(short) : short);
	slots[i].setAttribute('aria-pressed', String(chosen));
}

function select(i: number): void {
	if (!stage || i === index) return;
	const category = i === HOME ? null : CATEGORIES[i];
	press(index, false);
	press(i, true);
	decodeText(caption, category?.name ?? HOME_CAPTION);
	decodeText(nameCategory, category ? `.${category.short}` : '');
	status.textContent = category?.name ?? 'No category';
	showProjects(i);
	if (i === HOME) changeHome();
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

// Something clicked keeps focus, and the next key would outline it. Presses from the keyboard
// have no click count, so those keep their focus and outline.
addEventListener('click', (e) => e.detail && (document.activeElement as HTMLElement).blur());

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

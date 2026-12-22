// Category navigation on the home page: one drawing, its name as a caption, and
// an index line of every category. The chosen category's word is in the caption,
// so its place in the index holds bits until another one is picked.
import { CATEGORIES, START, toBits } from '../lib/categories';
import { decodeText } from './decode-text';
import { SCENES } from './scenes/scenes';
import { Stage } from './scenes/stage';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const caption = document.getElementById('category') as HTMLElement;
const status = document.getElementById('category-status') as HTMLElement;
const slots = Array.from(document.querySelectorAll<HTMLButtonElement>('#category-index button'));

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

function select(i: number): void {
	if (!stage || !CATEGORIES[i] || i === index) return;
	decode(slots[index], CATEGORIES[index].short);
	decode(slots[i], toBits(CATEGORIES[i].short));
	decode(caption, CATEGORIES[i].name);
	slots[index].setAttribute('aria-pressed', 'false');
	slots[i].setAttribute('aria-pressed', 'true');
	status.textContent = CATEGORIES[i].name;
	canvas.setAttribute('aria-label', `Drawing of ${SCENES[i].label}`);
	stage.go(i);
	index = i;
}

slots.forEach((el, i) => el.addEventListener('click', () => select(i)));

addEventListener('keydown', (e) => {
	if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
	const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
	if (!step) return;
	e.preventDefault();
	select(index + step);
	if (slots.includes(document.activeElement as HTMLButtonElement)) slots[index].focus();
});

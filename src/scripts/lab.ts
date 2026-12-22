// Temporary: see lab.astro.
import { HOME } from '../lib/categories';
import { PROJECTS } from '../lib/projects';
import { HOMES, SCENES, clamp } from './scenes/scenes';
import { Stage } from './scenes/stage';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The page keeps its Stage to itself, so catch it as it draws.
let stage: any = null;
const proto = Stage.prototype as any;
const render = proto.render;
proto.render = function (now: number) { stage = this; render.call(this, now); };

function setCenter(i: number): void {
	const next = HOMES[i];
	if (next === SCENES[HOME]) return;
	const chosen = document.querySelector<HTMLElement>('#category-index [aria-pressed="true"]');
	SCENES[9] = SCENES[HOME];
	SCENES[HOME] = next;
	if (!stage) return;
	stage.startAt[HOME] = 0;
	if (chosen) chosen.click();
	else {
		if (stage.shown === HOME) stage.shown = 9;
		stage.go(HOME);
	}
}

// --- Long lists ------------------------------------------------------
const area = document.querySelector<HTMLElement>('.projects')!;
const lists = Array.from(area.querySelectorAll<HTMLElement>('.project-list'));
const real = PROJECTS.map((l) => [...l]);
const LINES = ['A short line about what it does', 'Built to learn how the thing works', 'Course project, later rewritten', 'Small tool I use every week'];

const make = (tag: string, cls: string) => {
	const el = document.createElement(tag);
	el.className = cls;
	area.append(el);
	return el;
};
const total = make('div', 'list-total');
const rail = make('div', 'list-rail');
const more = make('button', 'list-more') as HTMLButtonElement;
more.type = 'button';
const shown = () => lists.find((l) => l.classList.contains('shown'));

function fill(count: number): void {
	lists.forEach((ul, c) => {
		ul.querySelectorAll('.sample').forEach((li) => li.remove());
		PROJECTS[c].splice(0, Infinity, ...real[c]);
		for (let i = real[c].length; i < count; i++) {
			const p = { name: `Sample project ${String(i + 1).padStart(2, '0')}`, line: LINES[i % LINES.length] };
			PROJECTS[c].push(p);
			const li = document.createElement('li');
			li.className = 'sample';
			li.innerHTML = '<span class="project-name"></span><span class="project-line"></span>';
			li.children[0].textContent = p.name;
			li.children[1].textContent = p.line;
			ul.append(li);
		}
		ul.scrollTop = 0;
		Array.from(ul.children).forEach((node, row) => {
			const li = node as HTMLElement;
			li.style.opacity = '';
			li.dataset.bits = '';
			li.querySelector('.project-name')!.textContent = PROJECTS[c][row].name;
			li.querySelector('.project-line')!.textContent = PROJECTS[c][row].line;
		});
	});
}

more.onclick = () => {
	const ul = shown();
	if (!ul) return;
	const end = ul.scrollTop + ul.clientHeight >= ul.scrollHeight - 2;
	ul.scrollTo({ top: end ? 0 : ul.scrollTop + ul.clientHeight * 0.75, behavior: reduced ? 'auto' : 'smooth' });
};

// Click or drag the rail to move through the list.
const jump = (e: PointerEvent) => {
	const ul = shown();
	const r = rail.getBoundingClientRect();
	if (ul) ul.scrollTop = ((e.clientY - r.top) / r.height) * ul.scrollHeight - ul.clientHeight / 2;
};
rail.onpointerdown = (e) => { rail.setPointerCapture(e.pointerId); jump(e); };
rail.onpointermove = (e) => { if (rail.hasPointerCapture(e.pointerId)) jump(e); };

const EDGE = 52;
const bitChar = (n: number) => (n % 3 === 1 ? '1' : '0');
let last: HTMLElement | undefined;

function frame(now: number): void {
	requestAnimationFrame(frame);
	const ul = shown();
	if (ul !== last) {
		if (ul) ul.scrollTop = 0;
		last = ul;
	}
	const scrolls = !!ul && ul.scrollHeight > ul.clientHeight + 2;
	area.classList.toggle('scrolls', scrolls);
	if (!ul || !scrolls) return;
	ul.tabIndex = 0;

	const c = lists.indexOf(ul);
	const box = ul.getBoundingClientRect();
	const left = ul.scrollHeight - ul.clientHeight - ul.scrollTop;
	const above = Math.min(EDGE, ul.scrollTop);
	const below = Math.min(EDGE, left);
	const beat = reduced ? 0 : Math.floor(now / 140);
	let unseen = 0;

	// Rows turn to bits as they reach an edge that has more behind it.
	Array.from(ul.children).forEach((node, row) => {
		const li = node as HTMLElement;
		const r = li.getBoundingClientRect();
		if (r.bottom > box.bottom + 8) unseen++;
		if (r.bottom < box.top || r.top > box.bottom) return;
		const solid = Math.min(above > 1 ? clamp((r.top - box.top + 14) / above) : 1, below > 1 ? clamp((box.bottom - r.bottom + 14) / below) : 1);
		if (solid === 1 && !li.dataset.bits) return;
		li.dataset.bits = solid === 1 ? '' : '1';
		li.style.opacity = String(0.25 + 0.75 * solid);
		for (const [cls, text] of [['.project-name', PROJECTS[c][row].name], ['.project-line', PROJECTS[c][row].line]]) {
			const keep = Math.floor(text.length * solid);
			li.querySelector(cls)!.textContent = [...text].map((ch, i) => (i < keep || ch === ' ' ? ch : bitChar(row * 5 + i * 7 + Math.floor((beat + i * 3) / 4)))).join('');
		}
	});

	total.textContent = `[ ${PROJECTS[c].length} projects ]`;
	const label = left < 2 ? '[ ↑ back to top ]' : `[ ↓ ${Math.max(1, unseen)} more ]`;
	if (more.textContent !== label) more.textContent = label;

	// The rail: a column of bits, lit where you are.
	const n = Math.max(1, Math.floor(rail.clientHeight / 17));
	while (rail.children.length < n) rail.append(document.createElement('i'));
	while (rail.children.length > n) rail.lastChild!.remove();
	const size = Math.max(2, Math.round((ul.clientHeight / ul.scrollHeight) * n));
	const at = Math.round((ul.scrollTop / (ul.scrollHeight - ul.clientHeight)) * (n - size));
	Array.from(rail.children).forEach((el, i) => {
		el.className = i >= at && i < at + size ? 'lit' : '';
		el.textContent = bitChar(i * 7 + Math.floor((beat + i * 3) / 9));
	});
}
requestAnimationFrame(frame);

// --- Switches, remembered in the address so a reload keeps them ------
const state = new URLSearchParams(location.hash.slice(1));
function choices(id: string, names: string[], act: (i: number) => void, start: number): void {
	const box = document.getElementById(id)!;
	const pick = (i: number) => {
		Array.from(box.children).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
		state.set(id, String(i));
		history.replaceState(null, '', `#${state}`);
		act(i);
	};
	names.forEach((n, i) => {
		const b = document.createElement('button');
		b.type = 'button';
		b.textContent = n;
		b.onclick = () => pick(i);
		box.append(b);
	});
	const saved = Number(state.get(id) ?? start);
	pick(names[saved] ? saved : start);
}
const COUNTS = [0, 12, 24, 60];
choices('lab-count', ['real', '12', '24', '60'], (i) => fill(COUNTS[i]), 2);
choices('lab-center', ['donut', 'code'], setCenter, HOMES.indexOf(SCENES[HOME]));

// Shows one drawing and decodes it into another: the old one turns to bits from the
// center out, and the bits settle into the new one.
import { W, H, clamp, drawSegs, type Ctx, type Seg } from './draw';
import { SCENES } from './scenes';

const CELL = 5; // one bit covers a 5x5 cell of the drawing
const S = 2; // offscreen supersampling
const PX = CELL * S; // one cell in offscreen pixels
const R = Math.random;

interface Cell {
	x: number;
	y: number;
}
// A cell shows a bit from `start` to `end` (ms into the transition).
interface Bit extends Cell {
	start: number;
	end: number;
}
interface Transition {
	to: number;
	t0: number;
	total: number;
	fromImg: HTMLCanvasElement;
	toImg: HTMLCanvasElement;
	out: Bit[]; // pieces leaving the old drawing
	in: Bit[]; // pieces arriving in the new one
}

export class Stage {
	private ctx: Ctx;
	private layer = offscreen();
	private transition: Transition | null = null;
	private landed = performance.now(); // when the shown scene's clock was at 0
	private startAt = SCENES.map(() => 0); // moves past a build-up once it has played to the end
	private line: string;
	private accent: string;
	private reduce = matchMedia('(prefers-reduced-motion: reduce)');

	constructor(private canvas: HTMLCanvasElement, private shown: number) {
		this.ctx = canvas.getContext('2d')!;
		const css = getComputedStyle(document.documentElement);
		this.line = css.getPropertyValue('--line').trim();
		this.accent = css.getPropertyValue('--accent').trim();
		new ResizeObserver(() => this.fit()).observe(canvas);
		this.fit();
		// The back button can restore the page without loading it, so replay the build-ups here.
		addEventListener('pageshow', (e) => {
			if (!e.persisted) return;
			this.startAt.fill(0);
			this.landed = performance.now();
		});
		const loop = (now: number) => {
			this.render(now);
			requestAnimationFrame(loop);
		};
		requestAnimationFrame(loop);
	}

	go(to: number): void {
		if (this.reduce.matches) {
			this.transition = null;
			this.shown = to;
			return;
		}
		const now = performance.now();
		const old = this.transition;
		let fromImg: HTMLCanvasElement;
		let flying: Cell[] = [];
		if (old) {
			// Interrupted: carry on from exactly what is on screen.
			const elapsed = now - old.t0;
			this.compose(old, elapsed);
			fromImg = offscreen();
			fromImg.getContext('2d')!.drawImage(this.layer, 0, 0);
			flying = [...old.out, ...old.in].filter((b) => elapsed > b.start && elapsed < b.end);
		} else {
			fromImg = this.raster(SCENES[this.shown].segs((now - this.landed) / 1000));
		}
		const toImg = this.raster(SCENES[to].segs(this.startAt[to]));

		const wave = (c: Cell) => clamp(Math.hypot(c.x - W / 2, c.y - H / 2) / 260) * 450 + R() * 130;
		const bit = ({ x, y }: Cell, start: number, spread: number): Bit => ({ x, y, start, end: start + 260 + R() * spread });
		const out = [...sample(fromImg).map((c) => bit(c, wave(c), 220)), ...flying.map((c) => bit(c, 0, 220))];
		const arriving = sample(toImg).map((c) => bit(c, 260 + wave(c), 260));
		const total = [...out, ...arriving].reduce((max, b) => Math.max(max, b.end), 0);
		this.transition = { to, t0: now, total, fromImg, toImg, out, in: arriving };
	}

	private render(now: number): void {
		const g = this.ctx;
		if (this.transition && now - this.transition.t0 >= this.transition.total) {
			this.shown = this.transition.to;
			this.landed = now - this.startAt[this.shown] * 1000;
			this.transition = null;
		}
		g.clearRect(0, 0, W, H);
		g.strokeStyle = this.line;
		g.fillStyle = this.accent;

		const tr = this.transition;
		if (!tr) {
			const scene = SCENES[this.shown];
			const rest = scene.rest ?? 0;
			if (this.reduce.matches) {
				drawSegs(g, scene.segs(rest));
				return;
			}
			const t = (now - this.landed) / 1000;
			if (t >= rest) this.startAt[this.shown] = rest;
			drawSegs(g, scene.segs(t));
			scene.over?.(g, t);
			g.globalAlpha = 1;
			return;
		}

		const elapsed = now - tr.t0;
		this.compose(tr, elapsed);
		g.drawImage(this.layer, 0, 0, W, H);
		this.drawBits(tr.out, elapsed, true);
		this.drawBits(tr.in, elapsed, false);
	}

	/** Old drawing minus the pieces that left, plus the pieces that arrived. */
	private compose(tr: Transition, elapsed: number): void {
		const g = this.layer.getContext('2d')!;
		g.clearRect(0, 0, W * S, H * S);
		g.drawImage(tr.fromImg, 0, 0);
		for (const b of tr.out) if (elapsed >= b.start) g.clearRect(b.x * S, b.y * S, PX, PX);
		for (const b of tr.in) {
			if (elapsed < b.end) continue;
			g.clearRect(b.x * S, b.y * S, PX, PX);
			g.drawImage(tr.toImg, b.x * S, b.y * S, PX, PX, b.x * S, b.y * S, PX, PX);
		}
	}

	private drawBits(bits: Bit[], elapsed: number, leaving: boolean): void {
		const g = this.ctx;
		bits.forEach((b, i) => {
			const u = (elapsed - b.start) / (b.end - b.start);
			if (u <= 0 || u >= 1) return;
			g.globalAlpha = Math.min(1, u / 0.08, leaving ? (1 - u) / 0.15 : 1);
			// Each bit flips on its own beat.
			const char = (i * 7 + Math.floor(elapsed / 90 + i * 0.37)) % 3 === 1 ? '1' : '0';
			g.fillText(char, b.x + CELL / 2, b.y + CELL / 2);
		});
		g.globalAlpha = 1;
	}

	private raster(segs: Seg[]): HTMLCanvasElement {
		const image = offscreen();
		const g = image.getContext('2d', { willReadFrequently: true })!;
		g.scale(S, S);
		g.strokeStyle = this.line;
		g.lineCap = 'round';
		drawSegs(g, segs);
		return image;
	}

	private fit(): void {
		const k = (this.canvas.clientWidth * devicePixelRatio) / W;
		if (!k) return;
		this.canvas.width = Math.round(W * k);
		this.canvas.height = Math.round(H * k);
		const g = this.ctx;
		g.setTransform(k, 0, 0, k, 0, 0);
		g.lineCap = 'round';
		g.font = '10px ui-monospace, Menlo, monospace';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
	}
}

function offscreen(): HTMLCanvasElement {
	const c = document.createElement('canvas');
	c.width = W * S;
	c.height = H * S;
	return c;
}

/** The cells of the grid that any part of the drawing touches. */
function sample(image: HTMLCanvasElement): Cell[] {
	const { width, height } = image;
	const { data } = image.getContext('2d')!.getImageData(0, 0, width, height);
	const drawn = (cx: number, cy: number) => {
		for (let y = cy; y < cy + PX; y++) for (let x = cx; x < cx + PX; x++) if (data[(y * width + x) * 4 + 3] > 10) return true;
		return false;
	};
	const cells: Cell[] = [];
	for (let y = 0; y < height; y += PX) for (let x = 0; x < width; x += PX) if (drawn(x, y)) cells.push({ x: x / S, y: y / S });
	return cells;
}

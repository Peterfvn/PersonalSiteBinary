// The category drawings, each a list of line segments that changes with time.

export const W = 680;
export const H = 300;

export interface Seg {
	x1: number; y1: number; x2: number; y2: number;
	w: number; // line width
	a: number; // opacity
}
export type Ctx = CanvasRenderingContext2D;

interface Scene {
	label: string;
	// t is in seconds since the drawing appeared.
	segs(t: number): Seg[];
	over?(g: Ctx, t: number): void; // accent effects on top
	rest?: number; // the t when the drawing is complete, if it builds itself up
}

export const clamp = (u: number) => Math.max(0, Math.min(1, u));
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const TAU = Math.PI * 2;
const seg = (x1: number, y1: number, x2: number, y2: number, w: number, a = 1): Seg => ({ x1, y1, x2, y2, w, a });
// A filled dot is a tiny line with round caps.
const dot = (x: number, y: number, r: number) => seg(x, y, x + 0.01, y, r * 2);
// `rx` is the width, when it is not a circle.
const ring = (x: number, y: number, r: number, w: number, n: number, a = 1, rx = r) =>
	Array.from({ length: n }, (_, i) => {
		const p = (i / n) * TAU;
		const q = ((i + 1) / n) * TAU;
		return seg(x + rx * Math.cos(p), y + r * Math.sin(p), x + rx * Math.cos(q), y + r * Math.sin(q), w, a);
	});
const disc = (g: Ctx, x: number, y: number, r: number) => {
	g.beginPath();
	g.arc(x, y, r, 0, 7);
	g.fill();
};
// Chip, tree and code are authored in a 200x120 sketch space.
const X = (x: number) => 100 + x * 2.4;
const Y = (y: number) => 6 + y * 2.4;

type Pt = [number, number];
const path = (p: Pt[], w: number) => p.slice(1).map((q, i) => seg(...p[i], ...q, w));
const rotate = (p: number, q: number, r: number): Pt => [p * Math.cos(r) - q * Math.sin(r), p * Math.sin(r) + q * Math.cos(r)];

// --- Hardware: chip with traces -------------------------------------
const traces: Pt[][] = [-10, 0, 10].flatMap((o): Pt[][] => [
	[[100 + o, 42], [100 + o, 32], [100 + o * 3, 18]],
	[[100 + o, 78], [100 + o, 88], [100 + o * 3, 102]],
	[[82, 60 + o], [68, 60 + o], [50, 60 + o * 2.2], [26, 60 + o * 2.2]],
	[[118, 60 + o], [132, 60 + o], [150, 60 + o * 2.2], [174, 60 + o * 2.2]],
]).map((p) => p.map(([x, y]): Pt => [X(x), Y(y)]));

function along(pts: Pt[], f: number): Pt {
	const len = (i: number) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
	let d = f * pts.slice(1).reduce((s, _, i) => s + len(i), 0);
	for (let i = 0; i < pts.length - 1; i++) {
		const l = len(i);
		if (d <= l) return [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * d) / l, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * d) / l];
		d -= l;
	}
	return pts[pts.length - 1];
}
const rect = (x: number, y: number, s: number, w: number) => {
	const [l, t, r, b] = [X(x), Y(y), X(x + s), Y(y + s)];
	return [seg(l, t, r, t, w), seg(r, t, r, b, w), seg(r, b, l, b, w), seg(l, b, l, t, w)];
};
const chip: Seg[] = [
	...rect(82, 42, 36, 3.1),
	...rect(90, 50, 20, 1.7),
	...traces.flatMap((p) => [...path(p, 2), ...ring(...p[p.length - 1], 5.8, 2, 14)]),
];

// --- Systems: 4D hypercube ------------------------------------------
// Builds up one dimension at a time (point, line, square, cube, tesseract), then turns.
const STEP = 0.45; // seconds per dimension
const STEP_START = 0.2; // hold on the single point first
const BUILT = STEP_START + STEP * 4;
const grown = (t: number, dim: number) => ease(ramp(t, STEP_START + dim * STEP, STEP_START + (dim + 0.85) * STEP));

function cube(t: number): Pt[] {
	const turning = Math.max(0, t - BUILT);
	const angle = 0.45 * (turning < 1 ? turning ** 2 / 2 : turning - 0.5); // ease into the rotation
	return Array.from({ length: 16 }, (_, i): Pt => {
		let [x, y, z, w] = [0, 1, 2, 3].map((j): number => ((i >> j) & 1 ? 1 : -1) * grown(t, j));
		[x, w] = rotate(x, w, angle);
		[y, z] = rotate(y, z, 0.42);
		[x, z] = rotate(x, z, 0.55);
		const k4 = 3 / (3 - w * 0.9);
		const k3 = 5 / (5 - z * k4);
		return [W / 2 + x * k4 * k3 * 46, H / 2 + y * k4 * k3 * 46];
	});
}

// --- Compilers: parse tree ------------------------------------------
function tree(t: number): { segs: Seg[]; tips: Pt[] } {
	const segs: Seg[] = [];
	const tips: Pt[] = [];
	const amp = ramp(t, 0, 2);
	const branch = (x: number, y: number, len: number, ang: number, d: number) => {
		if (!d) return;
		const a = ang + amp * 0.035 * Math.sin(t * 1.3 + (9 - d) * 0.6);
		const x2 = x + len * Math.cos(a);
		const y2 = y + len * Math.sin(a);
		segs.push(seg(X(x), Y(y), X(x2), Y(y2), d * 0.53));
		if (d === 1) tips.push([X(x2), Y(y2)]);
		branch(x2, y2, len * 0.72, a - 0.45, d - 1);
		branch(x2, y2, len * 0.72, a + 0.45, d - 1);
	};
	branch(100, 116, 29, -Math.PI / 2, 9);
	return { segs, tips };
}
const restTips = tree(0).tips;

// --- Machine learning: neural network --------------------------------
const layers = [130, 265, 405, 545].map((x, i) => {
	const n = [3, 5, 5, 2][i];
	return Array.from({ length: n }, (_, j): Pt => [x, H / 2 + (j - (n - 1) / 2) * 52]);
});
const edges = layers.slice(0, 3).flatMap((lay, i) =>
	lay.flatMap((a, ai) =>
		layers[i + 1].map((b, bi) => {
			const k = 17 / Math.hypot(b[0] - a[0], b[1] - a[1]); // stop short of the node rings
			const dx = (b[0] - a[0]) * k;
			const dy = (b[1] - a[1]) * k;
			const s = i * 25 + ai * 5 + bi;
			return { a: [a[0] + dx, a[1] + dy], b: [b[0] - dx, b[1] - dy], from: i * 10 + ai, to: (i + 1) * 10 + bi, sp: 0.6 + ((s * 0.37) % 1) * 1.2, ph: s * 2.4 };
		}),
	),
);
const droppable = layers.slice(0, 3).flatMap((lay, i) => lay.map((_, j) => i * 10 + j));

// --- Home: a donut of bits, or a block of code ------------------------
function donut(t: number): Seg[] {
	const turn = (x: number, y: number, z: number) => {
		[y, z] = rotate(y, z, 1 + t * 0.5);
		return [...rotate(x, y, t * 0.3), z];
	};
	const out: Seg[] = [];
	for (let i = 0; i < 46; i++)
		for (let j = 0; j < 20; j++) {
			const u = (i / 46) * TAU;
			const v = (j / 20) * TAU;
			const [, ny, nz] = turn(Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v));
			if (nz > 0.05) continue; // on the far side
			const r = 2 + 0.85 * Math.cos(v);
			const [px, py, pz] = turn(r * Math.cos(u), r * Math.sin(u), 0.85 * Math.sin(v));
			const k = 330 / (8 + pz);
			const x = W / 2 + px * k;
			const y = H / 2 + py * k;
			const h = k / 12; // half the height of a bit
			const lit = 0.2 + 0.8 * clamp((-nz - ny * 0.7) / 1.2);
			if (i % 3 === 1) out.push(seg(x, y - h, x, y + h, 1.8, lit)); // a 1
			else out.push(...ring(x, y, h, 1.5, 6, lit, h * 0.6)); // a 0
		}
	return out;
}

// Points from a to b, bending toward c.
const curve = (a: Pt, c: Pt, b: Pt): Pt[] =>
	Array.from({ length: 9 }, (_, i): Pt => {
		const u = i / 8;
		const mix = (k: 0 | 1) => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * c[k] + u * u * b[k];
		return [mix(0), mix(1)];
	});
const brace = [
	...curve([60, 15], [45, 15], [45, 30]),
	...curve([45, 50], [45, 60], [35, 60]),
	...curve([35, 60], [45, 60], [45, 70]),
	...curve([45, 90], [45, 105], [60, 105]),
];
// Lines of code: left end, right end, height.
const lines = [[70, 118, 35], [82, 138, 48], [82, 126, 61], [94, 134, 74], [70, 96, 87]].map(([l, r, y]) => [X(l), X(r), Y(y)]);
const code: Seg[] = [
	...path(brace.map(([x, y]) => [X(x), Y(y)]), 3.1),
	...path(brace.map(([x, y]) => [X(200 - x), Y(y)]), 3.1),
	...lines.map(([l, r, y]) => seg(l, y, r, y, 5.3)),
];

export const HOMES: Scene[] = [
	{ label: 'a spinning donut made of zeros and ones', segs: donut },
	{
		label: 'a block of code between braces, running line by line',
		segs: () => code,
		over(g, t) {
			// The running line fills with the accent, with a cursor at its head.
			const step = Math.max(0, t - 0.4) / 1.2;
			const [l, r, y] = lines[Math.floor(step) % lines.length];
			const u = step % 1;
			const x = l + (r - l) * ease(ramp(u, 0, 0.6));
			g.strokeStyle = g.fillStyle;
			g.lineWidth = 5.3;
			g.globalAlpha = ramp(t, 0.4, 0.7) * (1 - ramp(u, 0.8, 1));
			g.beginPath();
			g.moveTo(l, y);
			g.lineTo(x, y);
			g.stroke();
			g.fillRect(x + 7, y - 9, 3, 18);
		},
	},
];

export const SCENES: Scene[] = [
	{
		label: 'a chip with signals pulsing along its traces',
		segs: () => chip,
		over(g, t) {
			const a = ramp(t, 0.3, 0.8);
			traces.forEach((p, k) => {
				const ph = (t * 0.45 + k * 0.29) % 1;
				if (ph < 0.8) {
					g.globalAlpha = a;
					disc(g, ...along(p, ease(ph / 0.8)), 2.6);
				} else {
					g.globalAlpha = a * (1 - (ph - 0.8) / 0.2);
					disc(g, ...p[p.length - 1], 5.8);
				}
			});
			g.globalAlpha = a * (0.1 + 0.08 * Math.sin(t * 2.4));
			g.fillRect(X(90), Y(50), 48, 48);
		},
	},
	{
		label: 'a point growing into a rotating four-dimensional hypercube',
		rest: BUILT,
		segs(t) {
			const p = cube(t);
			const out: Seg[] = [];
			for (let i = 0; i < 16; i++)
				for (let j = 0; j < 4; j++) {
					const o = i ^ (1 << j);
					if (o > i) out.push(seg(...p[i], ...p[o], 1.5, j === 3 ? 0.75 : 1));
				}
			return [...out, ...p.map((q) => dot(...q, 3))];
		},
		over(g, t) {
			const p = cube(t);
			if (t < BUILT + 0.4) {
				// Nodes light up while they split, then settle.
				const u = ((t - STEP_START) / STEP) % 1;
				g.globalAlpha = t < STEP_START || t >= BUILT ? 0 : 1 - ramp(u, 0.7, 1);
				p.forEach((q) => disc(g, ...q, 4));
				return;
			}
			const cycle = (t - BUILT - 0.4) / 1.1;
			const f = ease(cycle % 1);
			for (let i = 0; i < 16; i++) {
				const o = i ^ (1 << (Math.floor(cycle) % 4));
				disc(g, p[i][0] + (p[o][0] - p[i][0]) * f, p[i][1] + (p[o][1] - p[i][1]) * f, 2.6);
			}
		},
	},
	{
		label: 'a branching parse tree dropping bits like leaves',
		segs: (t) => tree(t).segs,
		over(g, t) {
			for (let n = Math.max(0, Math.floor((t - 3) * 5)); n < (t - 0.5) * 5; n++) {
				const age = t - 0.5 - n / 5;
				if (age < 0 || age > 3) continue;
				const [x, y] = restTips[(n * 97) % restTips.length];
				const fallen = y + age * 26 + age * age * 6;
				// Fade with age, and before reaching the bottom of the canvas.
				g.globalAlpha = Math.min(1, age * 4) * (1 - age / 3) * clamp((H - 5 - fallen) / 30);
				g.fillText(n % 3 ? '1' : '0', x + Math.sin(age * 2 + n) * 8, fallen);
			}
		},
	},
	{
		label: 'a neural network with shimmering weights',
		segs(t) {
			const amp = ramp(t, 0, 1.5);
			const phase = (t % 2.6) / 2.6;
			const drop = t > 1.2 ? droppable[(Math.floor(t / 2.6) * 7 + 3) % droppable.length] : -1;
			const fade = phase < 0.7 ? 1 - 0.75 * Math.sin((Math.PI * phase) / 0.7) : 1;
			return [
				...edges.map((e) => {
					const s = Math.sin(t * e.sp + e.ph);
					return seg(e.a[0], e.a[1], e.b[0], e.b[1], 1.5 * (1 + amp * 0.55 * s), (1 - amp * 0.3 * (0.5 - 0.5 * s)) * (e.from === drop || e.to === drop ? fade : 1));
				}),
				...layers.flatMap((lay, i) => lay.flatMap((p, j) => ring(...p, 15, 3, 22, i * 10 + j === drop ? fade : 1))),
			];
		},
	},
	HOMES[Math.random() < 0.5 ? 0 : 1], // a coin flip on each load
];

export function drawSegs(g: Ctx, segs: Seg[]): void {
	// Neighbours that look the same share one stroke, which is much faster.
	segs.forEach((s, i) => {
		const same = (o?: Seg) => o?.a === s.a && o.w === s.w;
		if (!same(segs[i - 1])) g.beginPath();
		g.moveTo(s.x1, s.y1);
		g.lineTo(s.x2, s.y2);
		if (same(segs[i + 1])) return;
		g.globalAlpha = s.a;
		g.lineWidth = s.w;
		g.stroke();
	});
	g.globalAlpha = 1;
}

// A block of code between braces that keeps being worked on. It plays short acts in a random
// order, and each act starts from the code the last one left behind.
import { X, Y, clamp, ease, path, ramp, seg, type Pt, type Scene, type Seg } from './draw';

interface Word {
	l: number;
	r: number;
	color: string;
}
type Row = Word[]; // always three words, so rows can turn into each other; spare ones have no width
interface Bar extends Word {
	y: number;
	a: number; // opacity
	tint: number; // how much of its color shows, from 0 (white) to 1
}
interface Frame {
	bars: Bar[];
	cursor?: { x: number; y: number; a?: number };
	marker?: { y: number; a: number };
}
interface Act {
	lasts: number; // seconds
	next?(code: Row[], n: number): Row[]; // the code it leaves behind, if it changes it
	draw(t: number, code: Row[], next: Row[]): Frame;
}

const PAUSE = 0.9; // seconds between acts
const THICK = 5.3;
const ACCENT = '#1d9e75';
const COLORS = [ACCENT, '#5b8def', '#e0a458']; // the topic colors of the intro

// --- The braces and the code ----------------------------------------
// Points from a to b, bending toward c.
const curve = (a: Pt, c: Pt, b: Pt): Pt[] =>
	Array.from({ length: 9 }, (_, i): Pt => {
		const u = i / 8;
		const along = (k: 0 | 1) => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * c[k] + u * u * b[k];
		return [along(0), along(1)];
	});
const brace = [
	...curve([60, 15], [45, 15], [45, 30]),
	...curve([45, 50], [45, 60], [35, 60]),
	...curve([35, 60], [45, 60], [45, 70]),
	...curve([45, 90], [45, 105], [60, 105]),
];
const braces: Seg[] = [
	...path(brace.map(([x, y]) => [X(x), Y(y)]), 3.1),
	...path(brace.map(([x, y]) => [X(200 - x), Y(y)]), 3.1),
];

const GAP = 12; // between words
const ROW_GAP = 31.2;
const rowY = (i: number) => Y(35) + i * ROW_GAP;

/** A row from its indent and word widths. `shift` picks which color comes first. */
const row = (indent: number, widths: number[], shift: number): Row => {
	let x = X(70) + indent * 29;
	return [0, 1, 2].map((i) => {
		const l = i && widths[i] ? x + GAP : x;
		x = l + (widths[i] ?? 0);
		return { l, r: x, color: COLORS[(i + shift) % 3] };
	});
};
const FILES = [
	[row(0, [33, 70], 0), row(1, [23, 50, 37], 2), row(1, [47, 47], 1), row(2, [23, 19, 30], 0), row(0, [62], 2)],
	[row(0, [52, 30], 1), row(1, [28, 64], 0), row(2, [40, 22, 26], 2), row(2, [64], 1), row(1, [24, 50, 30], 0)],
	[row(0, [24, 60, 34], 0), row(0, [70], 2), row(1, [44, 60], 1), row(1, [26, 26, 40], 0), row(0, [50, 36], 2)],
	[row(0, [80], 2), row(1, [22, 44], 0), row(2, [30, 56], 1), row(1, [60, 20, 36], 2), row(0, [40], 0)],
];
const TYPED = [row(0, [30, 74], 1), row(0, [24, 30, 44], 0), row(0, [96], 2)];

const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const end = (r: Row) => r[2].r;
const another = (code: Row[], n: number) => FILES.filter((f) => f[0] !== code[0])[n % 3];

const show = (code: Row[]): Bar[] =>
	code.flatMap((r, i) => r.filter((w) => w.r - w.l > 0.5).map((w) => ({ ...w, y: rowY(i), a: clamp((w.r - w.l) / 8), tint: 0 })));

// --- The acts, each drawn `t` seconds after it starts ----------------
const ACTS: Act[] = [
	// Syntax: words light up in color, hold, and go back to white.
	{
		lasts: 4.8,
		draw: (t, code) => ({
			bars: show(code).map((b) => {
				const at = (b.y - rowY(0)) / 156 + (b.l - X(70)) / 450; // sweeps down and to the right
				return { ...b, tint: ramp(t, at, at + 0.35) - ramp(t, at + 3.3, at + 3.65) };
			}),
		}),
	},
	// Typing: the last row is deleted, and another is typed in its place.
	{
		lasts: 2.7,
		next: (code, n) => [...code.slice(0, 4), TYPED.filter((r) => r !== code[4])[n % 2]],
		draw(t, code, next) {
			const deleting = t < 0.8;
			const typed = deleting ? code[4] : next[4];
			const x = deleting ? mix(end(typed), typed[0].l, ease(ramp(t, 0.25, 0.75))) : mix(typed[0].l, end(typed), ramp(t, 1, 2.1));
			const cut = typed.map((w) => ({ ...w, l: Math.min(w.l, x), r: Math.min(w.r, x) }));
			return { bars: show([...code.slice(0, 4), cut]), cursor: { x, y: rowY(4), a: ramp(t, 0, 0.15) - ramp(t, 2.5, 2.7) } };
		},
	},
	// Debugger: a marker steps down the rows, and the others dim.
	{
		lasts: 4.7,
		draw(t, code) {
			const on = ramp(t, 0, 0.35) - ramp(t, 4.3, 4.7);
			const step = ramp(t, 0.35, 4.35) * 5;
			const i = Math.min(4, Math.floor(step));
			const y = i ? mix(rowY(i - 1), rowY(i), ease(ramp(step - i, 0, 0.35))) : rowY(0);
			const far = (b: Bar) => clamp(Math.abs(b.y - y) / ROW_GAP);
			return { bars: show(code).map((b) => ({ ...b, a: b.a * (1 - 0.65 * on * far(b)) })), marker: { y, a: on } };
		},
	},
	// Edit: the rows are rewritten one after another, in the accent while they change.
	{
		lasts: 1.8,
		next: another,
		draw(t, code, next) {
			const at = (i: number) => ramp(t, i * 0.22, i * 0.22 + 0.7);
			const between = code.map((r, i) => r.map((w, k) => ({ l: mix(w.l, next[i][k].l, ease(at(i))), r: mix(w.r, next[i][k].r, ease(at(i))), color: ACCENT })));
			return { bars: show(between).map((b) => ({ ...b, tint: Math.sin(Math.PI * at(Math.round((b.y - rowY(0)) / ROW_GAP))) })) };
		},
	},
	// Run: each row fills with the accent, then fades back.
	{
		lasts: 4.1,
		draw(t, code) {
			const f: Frame = { bars: show(code) };
			code.forEach((r, i) => {
				const at = i * 0.7;
				const x = mix(r[0].l, end(r), ease(ramp(t, at, at + 0.55)));
				const a = ramp(t, at, at + 0.05) - ramp(t, at + 0.75, at + 1.2);
				for (const w of r) if (x > w.l && w.r > w.l) f.bars.push({ l: w.l, r: Math.min(w.r, x), color: ACCENT, y: rowY(i), a, tint: 1 });
				if (t >= at && t < at + 0.7) f.cursor = { x, y: rowY(i) };
			});
			return f;
		},
	},
	// Scroll: another file comes up from below.
	{
		lasts: 1.7,
		next: another,
		draw(t, code, next) {
			const page = 6 * ROW_GAP;
			const up = ease(ramp(t, 0, 1.7)) * page;
			const both = [...show(code), ...show(next).map((b) => ({ ...b, y: b.y + page }))];
			return { bars: both.map((b) => ({ ...b, y: b.y - up, a: b.a * clamp((b.y - up - 64) / 26) * clamp((241 - b.y + up) / 26) })) };
		},
	},
];

// --- The running order, worked out as it is reached ------------------
interface Cue {
	at: number; // when it starts, in seconds
	act: Act;
	code: Row[];
	next: Row[];
}
const cues: Cue[] = [];
let round: Act[] = [];

function addCue(): void {
	const last = cues.at(-1);
	if (!round.length) {
		round = ACTS.map((act) => ({ act, order: Math.random() })).sort((a, b) => a.order - b.order).map(({ act }) => act);
		if (round[0] === last?.act) round.reverse(); // never the same act twice in a row
	}
	const act = round.shift()!;
	const code = last?.next ?? FILES[0];
	cues.push({ at: PAUSE + (last ? last.at + last.act.lasts : 0), act, code, next: act.next?.(code, cues.length) ?? code });
}

function frame(t: number): Frame {
	while (!cues.length || cues.at(-1)!.at <= t) addCue();
	const cue = cues.findLast((c) => c.at <= t);
	if (!cue) return { bars: show(FILES[0]) };
	return t - cue.at < cue.act.lasts ? cue.act.draw(t - cue.at, cue.code, cue.next) : { bars: show(cue.next) };
}

export const code: Scene = {
	label: 'a block of code between braces, being edited and run',
	segs: (t) => [...braces, ...frame(t).bars.filter((b) => b.a > 0).map((b) => seg(b.l, b.y, b.r, b.y, THICK, b.a))],
	over(g, t) {
		const { bars, cursor, marker } = frame(t);
		if (marker) {
			g.globalAlpha = marker.a * 0.16;
			g.fillRect(226, marker.y - 13, 228, 26);
			g.globalAlpha = marker.a;
			g.beginPath();
			g.moveTo(234, marker.y - 7);
			g.lineTo(246, marker.y);
			g.lineTo(234, marker.y + 7);
			g.fill();
		}
		g.lineWidth = THICK;
		for (const b of bars) {
			if (!b.tint) continue;
			g.strokeStyle = b.color;
			g.globalAlpha = b.a * b.tint;
			g.beginPath();
			g.moveTo(b.l, b.y);
			g.lineTo(b.r, b.y);
			g.stroke();
		}
		if (cursor) {
			g.globalAlpha = cursor.a ?? 1;
			g.fillRect(cursor.x + 7, cursor.y - 9, 3, 18);
		}
	},
};

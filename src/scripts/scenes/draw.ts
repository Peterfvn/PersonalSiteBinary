// What the drawings are made of: line segments, and helpers to build and draw them.

export const W = 680;
export const H = 300;

export interface Seg {
	x1: number; y1: number; x2: number; y2: number;
	w: number; // line width
	a: number; // opacity
}
export type Ctx = CanvasRenderingContext2D;

export interface Scene {
	label: string;
	// t is in seconds since the drawing appeared.
	segs(t: number): Seg[];
	over?(g: Ctx, t: number): void; // accent effects on top
	rest?: number; // the t when the drawing is complete, if it builds itself up
}

export const clamp = (u: number) => Math.max(0, Math.min(1, u));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
export const TAU = Math.PI * 2;
export const seg = (x1: number, y1: number, x2: number, y2: number, w: number, a = 1): Seg => ({ x1, y1, x2, y2, w, a });
// A filled dot is a tiny line with round caps.
export const dot = (x: number, y: number, r: number) => seg(x, y, x + 0.01, y, r * 2);
// `rx` is the width, when it is not a circle.
export const ring = (x: number, y: number, r: number, w: number, n: number, a = 1, rx = r) =>
	Array.from({ length: n }, (_, i) => {
		const p = (i / n) * TAU;
		const q = ((i + 1) / n) * TAU;
		return seg(x + rx * Math.cos(p), y + r * Math.sin(p), x + rx * Math.cos(q), y + r * Math.sin(q), w, a);
	});
export const disc = (g: Ctx, x: number, y: number, r: number) => {
	g.beginPath();
	g.arc(x, y, r, 0, 7);
	g.fill();
};
// Chip, tree and code are authored in a 200x120 sketch space.
export const X = (x: number) => 100 + x * 2.4;
export const Y = (y: number) => 6 + y * 2.4;

export type Pt = [number, number];
export const path = (p: Pt[], w: number) => p.slice(1).map((q, i) => seg(...p[i], ...q, w));
export const rotate = (p: number, q: number, r: number): Pt => [p * Math.cos(r) - q * Math.sin(r), p * Math.sin(r) + q * Math.cos(r)];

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

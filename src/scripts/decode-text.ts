/** Text turns to bits, then settles into the new word from left to right. Returns a cancel function. */
export function decodeText(el: HTMLElement, text: string): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		el.textContent = text;
		return () => {};
	}
	const from = el.textContent ?? '';
	const t0 = performance.now();
	let id = 0;
	const step = (now: number) => {
		const u = Math.max(0, Math.min(1, (now - t0) / 650));
		const n = Math.round(from.length + (text.length - from.length) * Math.min(1, u * 2));
		const solid = Math.floor(Math.max(0, (u - 0.3) / 0.7) * text.length);
		let out = text.slice(0, solid);
		for (let i = solid; i < n; i++) out += u < 0.25 && i / n > u * 4 ? (from[i] ?? '0') : text[i] === ' ' ? ' ' : Math.random() < 0.5 ? '0' : '1';
		el.textContent = u < 1 ? out : text;
		if (u < 1) id = requestAnimationFrame(step);
	};
	id = requestAnimationFrame(step);
	return () => cancelAnimationFrame(id);
}

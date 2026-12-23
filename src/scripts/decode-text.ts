const running = new WeakMap<HTMLElement, number>(); // the next frame of each element's animation

/** Text turns to bits, then settles into the new word from left to right. Replaces any animation the element is in. */
export function decodeText(el: HTMLElement, text: string): void {
	cancelAnimationFrame(running.get(el) ?? 0);
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		el.textContent = text;
		return;
	}
	const from = el.textContent ?? '';
	const start = performance.now();

	const step = (now: number) => {
		const u = Math.max(0, (now - start) / 650);
		if (u >= 1) {
			el.textContent = text;
			return;
		}
		const length = Math.round(from.length + (text.length - from.length) * Math.min(1, u * 2));
		const settled = Math.floor(Math.max(0, (u - 0.3) / 0.7) * text.length);
		let out = text.slice(0, settled);
		for (let i = settled; i < length; i++) {
			const untouched = u < 0.25 && i / length > u * 4;
			if (untouched) out += from[i] ?? '0';
			else if (text[i] === ' ') out += ' ';
			else out += Math.random() < 0.5 ? '0' : '1';
		}
		el.textContent = out;
		running.set(el, requestAnimationFrame(step));
	};
	running.set(el, requestAnimationFrame(step));
}

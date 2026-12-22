// Keeps the live age counter on the home page ticking.
import { ageInYears } from '../lib/age';

const ageEl = document.getElementById('age');

// A 50ms timer is smooth enough for the counter and cheaper than a per-frame loop.
if (ageEl) {
	const tick = () => {
		ageEl.textContent = ageInYears().toFixed(9);
	};
	tick();
	setInterval(tick, 50);
}

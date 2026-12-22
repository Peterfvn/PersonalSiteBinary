import { ageInYears } from '../lib/age';

const ageEl = document.getElementById('age')!;

// 50ms looks smooth and is cheaper than updating every frame.
setInterval(() => {
	ageEl.textContent = ageInYears().toFixed(9);
}, 50);

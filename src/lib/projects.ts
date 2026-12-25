// One list per category, in the order of CATEGORIES.
interface Project {
	name: string;
	line: string;
	repo?: string; // owner/name on GitHub, left out when there is no public repository
}

export const PROJECTS: Project[][] = [
	[
		{ name: 'IoT hygiene system', line: 'Sensors, firmware and a dashboard for tracking patient hygiene, from a startup I founded' },
		{ name: 'EdgePark', line: 'Finds parked cars and matches them across cameras' },
	],
	[
		{ name: 'CUDA B-Tree', line: 'Faster database lookups by searching a B-Tree on the GPU', repo: 'Peterfvn/CudaBTree' },
		{ name: 'Load-balanced sort', line: 'Parallel sorting with MPI that evens out the work before sorting' },
		{ name: 'Parallel benchmarks', line: 'Gaussian elimination and matrix multiplication across MPI, OpenMP, pthreads and CUDA' },
		{ name: 'File sharing', line: 'Peer-to-peer file transfer between operating systems. Hackathon winner', repo: 'Peterfvn/UniversalFileSharing' },
	],
	[{ name: 'Cardinal compiler', line: 'Compiles Cardinal, a C-like language, to MIPS assembly', repo: 'Peterfvn/Compiler' }],
	[
		{ name: 'Yield analysis agents', line: 'LLM agents at AMD that cut root-cause analysis from 8 hours to 45 minutes' },
		{ name: 'VMIN prediction', line: 'Models at AMD that predict the lowest voltage a CPU die can run at' },
		{ name: 'Audio pipeline', line: 'Fingerprinting 52TB of audio on AWS, from weeks to under a day' },
		{ name: 'AI Class-Advisor', line: 'Plans courses with a prerequisite graph and an LLM. 1st place at a hackathon', repo: 'Hack-Beta/Earth_Fire_Doss_Peter' },
		{ name: 'Neural spike data', line: 'Predicting reward-seeking in rats from their neuron recordings', repo: 'Peterfvn/Senior_Project' },
	],
];

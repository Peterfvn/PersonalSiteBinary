// One list per category, in the order of CATEGORIES.
interface Project {
	name: string;
	line: string;
	repo?: string; // left out when there is no public repository
}

export const PROJECTS: Project[][] = [
	[
		{ name: 'IoT hygiene system', line: 'Connected device and its dashboard' },
		{ name: 'EdgeVision', line: 'Bedside DNA sequencing to identify sepsis faster, animated in Manim', repo: 'EdgeVisionManim' },
	],
	[
		{ name: 'CUDA B-Tree', line: 'Faster database lookups by searching a B-Tree on the GPU', repo: 'CudaBTree' },
		{ name: 'File sharing', line: 'Sends files between operating systems over a network', repo: 'UniversalFileSharing' },
		{ name: 'Parallel benchmarks', line: 'MPI, OpenMP, pthreads and CUDA compared' },
	],
	[{ name: 'Cardinal compiler', line: 'Compiles Cardinal, a C-like language, to MIPS assembly', repo: 'Compiler' }],
	[
		{ name: 'Neural spike data', line: 'Contrastive learning on neuron recordings from rats', repo: 'Senior_Project' },
		{ name: 'Audio pipeline', line: 'Processing 52TB of audio' },
		{ name: 'AMD agents & VMIN', line: 'Machine learning engineering internship' },
	],
];

// Site-wide data. Import it anywhere with `import { ... } from '../consts'`.

export const SITE_TITLE = 'Sangjin Lee';
export const SITE_DESCRIPTION =
	'Notes, TILs, and projects from a student developer learning in public, in English.';

export const AUTHOR = {
	name: 'Sangjin Lee',
	// Shown on the home page. Replace with your own words.
	intro: [
		'Student developer working toward a global, remote-first team.',
		'I build AI/LLM apps, backend, and full-stack projects, and write down what I learn.',
	],
	github: 'https://github.com/genie-99',
};

// Newest first. Works for any collection entry with a pubDate.
export const byNewest = (a: { data: { pubDate: Date } }, b: { data: { pubDate: Date } }) =>
	b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

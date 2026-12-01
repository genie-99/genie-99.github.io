// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://genie-99.github.io',
	integrations: [mdx(), sitemap()],
	// Fonts are downloaded at build time and self-hosted.
	fonts: [
		{
			// Headings
			name: 'Fraunces',
			cssVariable: '--font-serif',
			provider: fontProviders.fontsource(),
			weights: ['400 700'],
			styles: ['normal'],
			fallbacks: ['Georgia', 'serif'],
		},
		{
			// Body
			name: 'Inter',
			cssVariable: '--font-sans',
			provider: fontProviders.fontsource(),
			weights: ['400 700'],
			styles: ['normal'],
			fallbacks: ['sans-serif'],
		},
		{
			// Code
			name: 'Fira Code',
			cssVariable: '--font-mono',
			provider: fontProviders.fontsource(),
			weights: ['400 600'],
			styles: ['normal'],
			fallbacks: ['monospace'],
		},
	],
	markdown: {
		shikiConfig: {
			// Light and dark code themes; global.css picks one with light-dark().
			themes: { light: 'github-light', dark: 'github-dark' },
			defaultColor: false,
			wrap: true,
		},
	},
});

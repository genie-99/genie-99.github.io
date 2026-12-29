// @ts-check

import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { responsiveImages, scrollableTables } from './src/markdown/plugins.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://stillgrow.ing',
	integrations: [mdx(), sitemap()],
	// Fonts are downloaded at build time and self-hosted.
	fonts: [
		{
			// Headings
			name: 'Fraunces',
			cssVariable: '--font-serif',
			// From Google (downloaded at build, still self-hosted): Fontsource's file also carries two
			// axes this site doesn't use, and is 50 KB bigger. opsz adapts the shapes to the text size.
			provider: fontProviders.google(),
			options: { experimental: { variableAxis: { opsz: [['9', '144']] } } },
			subsets: ['latin'],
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
			// Italics download only on pages that use them.
			styles: ['normal', 'italic'],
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
		processor: satteri({ hastPlugins: [scrollableTables, responsiveImages] }),
		shikiConfig: {
			// Light and dark code themes; global.css picks one with light-dark().
			// The "-default" versions pass WCAG AA (4.5:1); plain github-light and github-dark don't.
			themes: { light: 'github-light-default', dark: 'github-dark-default' },
			defaultColor: false,
			wrap: true,
		},
	},
});

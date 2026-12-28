import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// When you change a schema, update templates/, the pages that render it,
// and scripts/post.mjs together.

const tags = z.array(z.string()).default([]);

// Long posts, about one a month.
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			// Big photo under the title, with a credit line under it:
			// "Photo by <heroCredit> on <heroSource>", each linked when its URL is set.
			heroImage: z.optional(image()),
			heroAlt: z.string().optional(),
			heroCredit: z.string().optional(),
			heroCreditUrl: z.url().optional(),
			heroSource: z.string().optional(),
			heroSourceUrl: z.url().optional(),
			tags,
		}),
});

// Short notes, 2-3 a week. No description on purpose: less friction.
const til = defineCollection({
	loader: glob({ base: './src/content/til', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		pubDate: z.coerce.date(),
		tags,
	}),
});

// Experiments and study, written by /write-project: what I built, bottlenecks, fixes, lessons, progress.
const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			// Set by /write-project when it adds new progress to a published page.
			updatedDate: z.coerce.date().optional(),
			// A screenshot of the project, shown under the title like a blog cover photo.
			heroImage: z.optional(image()),
			heroAlt: z.string().optional(),
			// The two main tools at most, shown as tags under the title and on the card in /projects/.
			stack: z.array(z.string()).max(2).default([]),
			repo: z.url().optional(),
			demo: z.url().optional(),
			// One line under the screenshot, for example when its text is not in English.
			heroCaption: z.string().optional(),
			// One problem and its result, shown on the home page with a link to that section of the project page.
			highlight: z.object({ text: z.string(), section: z.string() }).optional(),
			featured: z.boolean().default(false),
		}),
});

export const collections = { blog, til, projects };

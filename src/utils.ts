// Small helpers shared by pages.

// Newest first. Works for any collection entry with a pubDate.
export const byNewest = (a: { data: { pubDate: Date } }, b: { data: { pubDate: Date } }) =>
	b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

// Featured projects first, then newest first.
export const byFeatured = (
	a: { data: { featured: boolean; pubDate: Date } },
	b: { data: { featured: boolean; pubDate: Date } },
) => Number(b.data.featured) - Number(a.data.featured) || byNewest(a, b);

// Rough reading time from the raw Markdown body, at about 200 words a minute.
export function readingTime(body: string | undefined): string {
	const words = (body ?? '')
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<!--[\s\S]*?-->/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;
	return `${Math.max(1, Math.round(words / 200))} min read`;
}

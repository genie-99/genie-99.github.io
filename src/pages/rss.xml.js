import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// One feed for blog posts and TILs, newest first.
export async function GET(context) {
	const posts = (await getCollection('blog')).map((post) => ({
		title: post.data.title,
		description: post.data.description,
		pubDate: post.data.pubDate,
		categories: post.data.tags,
		link: `/blog/${post.id}/`,
	}));
	const tils = (await getCollection('til')).map((til) => ({
		title: `TIL: ${til.data.title}`,
		pubDate: til.data.pubDate,
		categories: til.data.tags,
		link: `/til/${til.id}/`,
	}));

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: [...posts, ...tils].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()),
	});
}

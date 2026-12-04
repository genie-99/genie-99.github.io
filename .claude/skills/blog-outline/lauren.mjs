#!/usr/bin/env node
// Reads Lauren Tan's blog (https://no.lol) for /blog-outline. Pages are fetched fresh and never saved.
//   node .claude/skills/blog-outline/lauren.mjs list         -> every post: <path><TAB><title>
//   node .claude/skills/blog-outline/lauren.mjs new          -> posts not yet recorded in lauren-tan.md
//   node .claude/skills/blog-outline/lauren.mjs read <path>  -> one post as structure plus text, for reading
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SITE = 'https://no.lol';
const RECORD = path.join(import.meta.dirname, 'lauren-tan.md');

const NAMED = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	mdash: '—',
	ndash: '–',
	hellip: '…',
	rsquo: '’',
	lsquo: '‘',
	ldquo: '“',
	rdquo: '”',
};
const decode = (s) =>
	s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e) => {
		if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? whole;
		return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
	});
const text = (html) =>
	decode(html.replace(/<[^>]+>/g, ''))
		.replace(/\s+/g, ' ')
		.trim();
const words = (s) => (s.match(/\S+/g) ?? []).length;

function fail(message) {
	console.error(`✖ ${message}`);
	process.exit(1);
}

async function get(url) {
	const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
	if (!res.ok) fail(`${url}: HTTP ${res.status}`);
	return res.text();
}

async function list() {
	const html = await get(`${SITE}/`);
	const posts = [...html.matchAll(/<h2[^>]*><a[^>]*href="(\/\d{4}-\d{2}-\d{2}-[^"]+\/)"[^>]*>([\s\S]*?)<\/a><\/h2>/g)].map(
		([, p, title]) => ({ path: p, title: text(title) }),
	);
	if (posts.length === 0) fail('Found no posts on no.lol. The page layout may have changed.');
	return posts;
}

// A post is recorded when lauren-tan.md links to its full URL.
async function fresh() {
	const record = existsSync(RECORD) ? readFileSync(RECORD, 'utf8') : '';
	const posts = await list();
	const missing = posts.filter((p) => !record.includes(`(${SITE}${p.path})`));
	if (missing.length === 0) console.log(`No new posts: all ${posts.length} are recorded.`);
	for (const p of missing) console.log(`${p.path}\t${p.title}`);
}

const BLOCK =
	/<(h[1-6]|p|pre|blockquote|ul|ol|table|iframe)\b([^>]*)>([\s\S]*?)<\/\1>|⟦image: ([^⟧]*)⟧|<hr\b[^>]*>/g;

function describe(tag, attrs, inner, image) {
	if (image !== undefined) return `[image: ${image || 'no alt'}]`;
	if (tag === undefined) return '[divider]';
	const t = text(inner);
	if (/^h[1-6]$/.test(tag)) return `${'#'.repeat(Number(tag[1]))} ${t}`;
	if (tag === 'p') {
		// An image inside a paragraph: its own line. Text that only repeats the alt is a caption.
		const alts = [...t.matchAll(/⟦image: ([^⟧]*)⟧/g)].map(([, alt]) => alt);
		const rest = t.replace(/⟦image: [^⟧]*⟧/g, '').trim();
		const lines = alts.map((alt) => `[image: ${alt || 'no alt'}]`);
		if (rest && !alts.includes(rest)) lines.push(`[p, ${words(rest)} words] ${rest}`);
		return lines.join('\n');
	}
	if (tag === 'pre') {
		const lang = (attrs + inner).match(/language-([\w-]+)/)?.[1] ?? 'text';
		const lines = decode(inner.replace(/<[^>]+>/g, '')).trimEnd().split('\n').length;
		return `[code: ${lang}, ${lines} lines]`;
	}
	if (tag === 'blockquote') return `[quote, ${words(t)} words] ${t}`;
	if (tag === 'ul' || tag === 'ol') {
		const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => text(li));
		return `[${tag === 'ol' ? 'numbered ' : ''}list, ${items.length} items] ${items.join(' / ')}`;
	}
	if (tag === 'iframe') return `[embed: ${attrs.match(/src="https?:\/\/([^/"]+)/)?.[1] ?? 'unknown'}]`;
	return `[${tag}]`;
}

async function read(arg) {
	if (!arg) fail('Missing post path. Example: lauren.mjs read /2020-05-11-this-time-is-different/');
	const url = new URL(arg, SITE);
	if (url.origin !== SITE) fail(`Not a no.lol URL: ${arg}`);
	const html = await get(url.href);
	const start = html.indexOf('<div class="blog-post">');
	// The styled divider before the author bio ends the post; a plain <hr> inside the post is a divider.
	const end = html.indexOf('<hr style="margin:1.75rem 0"', start);
	if (start < 0 || end < 0) fail(`${url.href}: could not find the post body. The page layout may have changed.`);

	let post = html
		.slice(start, end)
		.replace(/<(script|noscript|style|svg)\b[\s\S]*?<\/\1>/g, '')
		// Real images only: Gatsby's blurred placeholders are aria-hidden.
		.replace(/<img\b[^>]*>/g, (img) =>
			/aria-hidden="true"/.test(img) ? '' : `⟦image: ${decode(img.match(/\balt="([^"]*)"/)?.[1] ?? '')}⟧`,
		);

	const title = text(post.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
	const meta = text(post.match(/<small[^>]*>([\s\S]*?)<\/small>/)?.[1] ?? '');
	const pills = post.match(/<div class="pills">([\s\S]*?)<\/div>/);
	const category =
		[...(pills?.[1] ?? '').matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/g)].map(([, pill]) => text(pill)).join(', ') ||
		'none';
	if (pills) post = post.slice(pills.index + pills[0].length);

	// Cover photo: a full-width image right after the header, then a "Photo by ..." credit line.
	let cover = 'no';
	const credit = post.match(/^[\s\S]*?u-full-width[\s\S]*?<small[^>]*>([\s\S]*?)<\/small>/);
	if (credit && /u-full-width/.test(post.slice(0, 300))) {
		cover = `yes (${text(credit[1])})`;
		post = post.slice(credit[0].length);
	}

	const blocks = [...post.matchAll(BLOCK)]
		.flatMap(([, tag, attrs = '', inner = '', image]) => describe(tag, attrs, inner, image).split('\n'))
		.filter(Boolean);
	const count = (re) => blocks.filter((b) => re.test(b)).length;
	const total = blocks.reduce((n, b) => n + Number(b.match(/^\[(?:p|quote), (\d+) words\]/)?.[1] ?? 0), 0);

	console.log(`# ${title}`);
	console.log(`url: ${url.href}`);
	console.log(`meta: ${meta} | category: ${category} | cover photo: ${cover}`);
	console.log(
		`stats: ${total} words in prose, ${count(/^\[p,/)} paragraphs, ${count(/^#{2,}/)} headings, ` +
			`${count(/^\[code:/)} code blocks, ${count(/^\[image:/)} images, ${count(/^\[quote,/)} quotes, ` +
			`${count(/^\[(numbered )?list,/)} lists`,
	);
	console.log('');
	for (const b of blocks) console.log(b);
}

const [command, arg] = process.argv.slice(2);
if (command === 'list') for (const p of await list()) console.log(`${p.path}\t${p.title}`);
else if (command === 'new') await fresh();
else if (command === 'read') await read(arg);
else fail('Usage: lauren.mjs list | new | read <post path>');

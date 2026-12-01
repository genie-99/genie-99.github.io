#!/usr/bin/env node
// Draft and publish helper.
//   npm run new -- <blog|til|project> "Title"         -> drafts/<collection>/<slug>.md
//   npm run publish -- drafts/<collection>/<slug>.md  -> src/content/<collection>/<slug>.md
// When you change a collection schema in src/content.config.ts, update this file too.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DRAFTS = path.join(ROOT, 'drafts');

// CLI type -> collection folder and template file.
const TYPES = {
	blog: { collection: 'blog', template: 'blog.md' },
	til: { collection: 'til', template: 'til.md' },
	project: { collection: 'projects', template: 'project.md' },
	projects: { collection: 'projects', template: 'project.md' },
};
const COLLECTIONS = new Set(Object.values(TYPES).map((t) => t.collection));
const NEEDS_DESCRIPTION = new Set(['blog', 'projects']);
const GUIDE_COMMENT = /<!--\s*guide:[\s\S]*?-->/g;
// Optional sections that are dropped on publish when left empty.
const OPTIONAL_SECTIONS = ['## Questions I still have'];

// YYYY-MM-DD in local time.
const today = () => new Date().toLocaleDateString('en-CA');
const rel = (p) => path.relative(ROOT, p);

function fail(message) {
	console.error(`✖ ${message}`);
	process.exit(1);
}

function slugify(title) {
	return title
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/[\s-]+/g, '-');
}

function splitFrontmatter(text) {
	const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!match) fail('No frontmatter found. The file must start with ---.');
	return { frontmatter: match[1], body: match[2] };
}

function newDraft(type, title) {
	const config = TYPES[type];
	if (!config) fail(`Unknown type "${type ?? ''}". Use one of: blog, til, project.`);
	if (!title) fail('Missing title. Example: npm run new -- til "How content collections work"');
	const slug = slugify(title);
	if (!slug) fail('Could not make a URL from the title. Use an English title.');

	const file = path.join(DRAFTS, config.collection, `${slug}.md`);
	const published = path.join(ROOT, 'src', 'content', config.collection, `${slug}.md`);
	if (existsSync(file)) fail(`${rel(file)} already exists.`);
	if (existsSync(published)) fail(`${rel(published)} is already published. Pick another title.`);

	const template = readFileSync(path.join(ROOT, 'templates', config.template), 'utf8');
	// JSON strings are valid YAML, so quotes and colons in the title are safe.
	const content = template.replace('{{title}}', JSON.stringify(title)).replace('{{date}}', today());
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, content);

	console.log(`✔ Created ${rel(file)}`);
	console.log(`  Next: write it, run /review-english ${rel(file)}, then npm run publish -- ${rel(file)}`);
}

function emptySections(body) {
	const lines = body.split('\n').map((l) => l.trim());
	return lines.filter((line, i) => {
		if (!line.startsWith('#')) return false;
		const next = lines.slice(i + 1).find((l) => l !== '');
		return next === undefined || next.startsWith('#');
	});
}

function publish(input) {
	if (!input) fail('Missing draft path. Example: npm run publish -- drafts/til/my-note.md');
	// npm runs scripts from the project root; resolve against where the command was typed.
	const file = path.resolve(process.env.INIT_CWD ?? process.cwd(), input);
	const [collection, name, ...rest] = path.relative(DRAFTS, file).split(path.sep);
	if (!COLLECTIONS.has(collection) || !name?.endsWith('.md') || rest.length > 0) {
		fail(`Expected a file like drafts/<${[...COLLECTIONS].join('|')}>/<slug>.md, got ${input}`);
	}
	if (!existsSync(file)) fail(`${rel(file)} does not exist.`);

	const { frontmatter, body } = splitFrontmatter(readFileSync(file, 'utf8'));
	let cleanBody = body.replace(GUIDE_COMMENT, '').replace(/\n{3,}/g, '\n\n').trim();
	for (const heading of emptySections(cleanBody).filter((h) => OPTIONAL_SECTIONS.includes(h))) {
		cleanBody = cleanBody
			.split('\n')
			.filter((line) => line.trim() !== heading)
			.join('\n')
			.replace(/\n{3,}/g, '\n\n')
			.trim();
		console.log(`  Removed empty optional section: ${heading}`);
	}

	const hasText = cleanBody.split('\n').some((l) => l.trim() && !l.trim().startsWith('#'));
	if (!hasText) fail('The draft has no text yet, only headings and guide comments.');
	if (/^title:\s*(""|'')?\s*$/m.test(frontmatter)) fail('Fill in the title.');
	if (NEEDS_DESCRIPTION.has(collection) && /^description:\s*(""|'')?\s*$/m.test(frontmatter)) {
		fail('Fill in the description: one sentence shown in lists and search results.');
	}
	if (!/^pubDate:/m.test(frontmatter)) fail('The frontmatter has no pubDate line.');

	const target = path.join(ROOT, 'src', 'content', collection, name);
	if (existsSync(target)) fail(`${rel(target)} already exists.`);

	for (const heading of emptySections(cleanBody)) {
		console.warn(`! Empty section: ${heading} (fill it in or delete the heading)`);
	}

	const date = today();
	const updated = frontmatter.replace(/^pubDate:.*$/m, `pubDate: ${date}`);
	writeFileSync(target, `---\n${updated}\n---\n\n${cleanBody}\n`);
	unlinkSync(file);

	console.log(`✔ Published ${rel(target)} (pubDate ${date})`);
	console.log('  Next: npm run build, then commit and push to deploy.');
}

const [command, ...args] = process.argv.slice(2);
if (command === 'new') newDraft(args[0], args.slice(1).join(' ').trim());
else if (command === 'publish') publish(args[0]);
else fail('Usage: npm run new -- <blog|til|project> "Title" | npm run publish -- <draft path>');

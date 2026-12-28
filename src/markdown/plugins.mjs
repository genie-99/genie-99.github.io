// Plugins for Astro's Markdown processor (Sätteri), used in astro.config.mjs.
// They change the generated HTML of every post, TIL, and project page.

// Wide tables scroll inside their own box, so they never widen the page on a phone.
// tabindex makes the box reachable by keyboard; the role and label name it for screen readers.
export const scrollableTables = {
	name: 'scrollable-tables',
	element: {
		filter: ['table'],
		visit(node, ctx) {
			ctx.wrapNode(node, {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-scroll'], tabIndex: 0, role: 'group', ariaLabel: 'Table' },
				children: [],
			});
		},
	},
};

// Images in the text are at most 680px wide (--content), so offer smaller copies of the original.
export const responsiveImages = {
	name: 'responsive-images',
	element: {
		filter: ['img'],
		visit(node, ctx) {
			ctx.setProperty(node, 'widths', [680, 1020, 1360]);
			ctx.setProperty(node, 'sizes', '(min-width: 720px) 680px, 100vw');
		},
	},
};

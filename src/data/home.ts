export const github = 'https://github.com/carneloot';

export const rows = [
	{
		id: 'sheetz',
		name: 'Sheetz',
		subtitle: 'Scores, recordings and repertoires for choirs',
		metadata: ['Choir software', 'Open to everyone'],
		color: 'oklch(.58 .15 32)',
		tint: 'oklch(.9 .05 40)',
		hint: 'Open to everyone',
		description:
			'I’m building Sheetz to help choir directors organize scores, recordings and repertoires. Singers get a link and can open it without an account. I’m also working on an editor for arranging singers on stage.',
		technologies:
			'TypeScript · React 19 · TanStack Start, Router, Query · Convex with Confect · Effect · Cloudflare via Alchemy · Astro for usesheetz.com',
		links: [
			{ name: 'Visit usesheetz.com', url: 'https://usesheetz.com', status: '' },
		],
	},
	{
		id: 'applications',
		name: 'Interactive applications',
		subtitle: 'Interfaces for touch, pointer and keyboard',
		metadata: ['React · TanStack', 'Effect UI · atom-react'],
		color: 'oklch(.5 .1 230)',
		tint: 'oklch(.91 .04 230)',
		hint: 'Try the setup demo',
		description:
			'Set up a board game on one iPad. Split a restaurant bill by what each person ordered, then request their share via PIX. My Mistborn companion and Divide Aqui are two examples of the apps I build.',
		technologies:
			'React · TanStack Router · Effect atom-react · Effect UI · Effect Schema',
		links: [
			{
				name: 'Mistborn companion',
				url: 'https://mistborn.carneloot.com',
				status: 'Live',
			},
			{
				name: 'Divide Aqui',
				url: `${github}/divideaqui`,
				status: 'Public source',
			},
		],
	},
	{
		id: 'bots',
		name: 'Bots & background jobs',
		subtitle: 'Telegram messages, scheduled jobs and reminders',
		metadata: ['Bun · grammY', 'BullMQ · Redis · LibSQL'],
		color: 'oklch(.52 .12 280)',
		tint: 'oklch(.9 .04 280)',
		hint: 'Run a sample feeding',
		description:
			'Send a Telegram message when you feed a pet. The bot saves it and schedules a reminder for the people looking after them. I built the message handlers and background jobs, with OpenTelemetry traces to follow a request through the services.',
		technologies:
			'Bun · grammY · BullMQ · Redis · Drizzle · LibSQL · Effect · OpenTelemetry',
		links: [
			{
				name: 'Carneloot-bot',
				url: `${github}/carneloot-bot`,
				status: 'Public source',
			},
		],
	},
	{
		id: 'infrastructure',
		name: 'Infrastructure in code',
		subtitle: 'Databases and deployments declared in TypeScript',
		metadata: ['Alchemy · Cloudflare', 'Workers · D1'],
		color: 'oklch(.56 .14 55)',
		tint: 'oklch(.92 .05 70)',
		hint: 'Real excerpt, abridged',
		description:
			'I define the app, its database and their connection in TypeScript, then deploy them together with Alchemy. This excerpt creates the Cloudflare D1 database for my Steam organizer. I use Alchemy to deploy Sheetz and the Ledger too.',
		technologies: 'Alchemy · Cloudflare Workers · D1 · Effect',
		links: [
			{
				name: 'Steam organizer source',
				url: `${github}/steam-organizer/blob/HEAD/alchemy.run.ts`,
				status: 'Private app · public source',
			},
			{ name: 'Sheetz', status: 'Private repository' },
			{
				name: 'The Wayfarer’s Ledger',
				url: 'https://bg3.carneloot.com',
				status: 'Live',
			},
		],
	},
	{
		id: 'websites',
		name: 'Websites & guides',
		subtitle: 'Pages built to stay open beside the game',
		metadata: ['Astro', 'Guides · product pages'],
		color: 'oklch(.52 .1 165)',
		tint: 'oklch(.91 .05 165)',
		hint: 'Real screenshot',
		description:
			'The Wayfarer’s Ledger turns Baldur’s Gate 3 builds into level-by-level guides and equipment checklists you can tick off while you play. I also use Astro for Sheetz’s public site.',
		technologies: 'Astro',
		links: [
			{
				name: 'The Wayfarer’s Ledger',
				url: 'https://bg3.carneloot.com/builds/light-cleric/',
				status: 'Live · bg3.carneloot.com',
			},
			{
				name: 'usesheetz.com',
				url: 'https://usesheetz.com',
				status: 'Astro site',
			},
		],
	},
];

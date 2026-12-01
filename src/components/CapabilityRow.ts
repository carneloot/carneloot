import { Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

import { rows } from '../data/home.ts';
import { BotFlow } from './BotFlow.ts';
import { PlayerSetup } from './PlayerSetup.ts';
import { StageMap } from './StageMap.ts';

const CapabilityRowMessage = UiSchema.TaggedEnum({
	ToggledRow: { open: Schema.Boolean },
	MovedPointer: { x: Schema.Number, y: Schema.Number },
	LeftPointer: {},
	ScrolledPage: {},
	ChangedHoverSupport: { enabled: Schema.Boolean },
});

export const CapabilityRow = Html.component({
	name: 'CapabilityRow',
	props: Schema.Struct({ index: Schema.Number, ready: Schema.Boolean }),
	model: Schema.Struct({
		open: Schema.Boolean,
		hint: Schema.Boolean,
		hover: Schema.Boolean,
		x: Schema.Number,
		y: Schema.Number,
	}),
	message: CapabilityRowMessage,
}).make({
	init: () => ({ open: false, hint: false, hover: false, x: 0, y: 0 }),
	update: {
		ToggledRow: ($, { open }) => $.evolve({ open }),
		MovedPointer: ($, { x, y }) => $.evolve({ hint: $.model.hover, x, y }),
		LeftPointer: ($) => $.evolve({ hint: false }),
		ScrolledPage: ($) => $.evolve({ hint: false }),
		ChangedHoverSupport: ($, { enabled }) =>
			$.evolve({ hover: enabled, hint: false }),
	},
	subscriptions: ({ model }) => [
		HtmlSubscription.onMediaQuery(
			'(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
			(enabled) => CapabilityRowMessage.ChangedHoverSupport({ enabled }),
		),
		model.hint &&
			Subscription.make(
				'scroll',
				Stream.suspend(() =>
					Stream.fromEventListener(window, 'scroll', { capture: true }).pipe(
						Stream.map(() => CapabilityRowMessage.ScrolledPage()),
					),
				),
			),
	],
	view: (h, model) => {
		const { index, ready } = h.props;
		const row = rows[index];
		return h.li.children(
			h.details
				.class('ix-row', index === 0 && 'flag')
				.attrs({ id: row.id, name: 'capabilities' })
				.style({ '--soft': row.tint, '--accent': row.color })
				.open(model.open)
				.on('toggle', ({ open }) => CapabilityRowMessage.ToggledRow({ open }))
				.children(
					h.summary
						.class('ix-head')
						.attr('data-ix', String(index))
						.on('pointermove', ({ x, y }) =>
							CapabilityRowMessage.MovedPointer({ x, y }),
						)
						.on('pointerleave', CapabilityRowMessage.LeftPointer())
						.children(
							h.span
								.class('ix-no mono')
								.attr('aria-hidden', 'true')
								.children(String(index).padStart(2, '0')),
							h.h3.class('ix-nm').children(row.name, h.small(row.subtitle)),
							h.span
								.class('ix-meta mono')
								.children(row.metadata.map((line) => h.span(line))),
							h.span
								.class('ix-meter')
								.attr('aria-hidden', 'true')
								.children(h.i, h.i, h.i, h.i),
						),
					h.div
						.class('ix-panel')
						.attr('id', `ix-p${index}`)
						.children(
							h.div.class('ix-body').children(
								h.div.class('cap-text').children(
									h.p(row.description),
									h.p
										.class('mono built')
										.children(h.b('Built with'), ` ${row.technologies}`),
									index === 0
										? h.a
												.class('cta')
												.attrs({
													href: row.links[0].url,
													target: '_blank',
													rel: 'noopener',
												})
												.children(`${row.links[0].name} ↗`)
										: h.ul.class('cap-links').children(
												row.links.map((link) =>
													h.li.children(
														'url' in link && link.url
															? h.a
																	.attrs({
																		href: link.url,
																		target: '_blank',
																		rel: 'noopener',
																	})
																	.children(`${link.name} ↗`)
															: h.span.class('link-name').children(link.name),
														h.span.class('mono').children(link.status),
													),
												),
											),
								),
								h.div.class('cap-fig').children(
									row.id === 'sheetz' && StageMap(h, { props: { ready } }),
									row.id === 'applications' &&
										PlayerSetup(h, { props: { ready } }),
									row.id === 'bots' &&
										BotFlow(h, {
											key: model.open ? 'open' : 'closed',
											props: { ready },
										}),
									row.id === 'infrastructure' &&
										h.pre
											.class('code')
											.attrs({
												tabindex: '0',
												'aria-label':
													'Abridged excerpt from steam-organizer alchemy.run.ts',
											})
											.children(
												h.code.children(
													h.span
														.class('cm')
														.children(
															'// steam-organizer/alchemy.run.ts · abridged',
														),
													'\n',
													h.span.class('k').children('const'),
													' database = ',
													h.span.class('k').children('yield*'),
													' Cloudflare.D1.Database(',
													h.span.class('s').children("'Library'"),
													', {\n  migrations: ',
													h.span.class('s').children("'./web/migrations'"),
													',\n});\n\n',
													h.span
														.class('cm')
														.children(
															'// …then a Cloudflare.Website.Foldkit resource',
														),
													'\n',
													h.span
														.class('cm')
														.children('// whose env binds DB: database'),
												),
											),
									row.id === 'websites' &&
										h.figure.class('shot').children(
											h.img.attrs({
												src: '/images/ledger-checklist.webp',
												width: '880',
												height: '550',
												loading: 'lazy',
												decoding: 'async',
												alt: 'Equipment checklist from the Wayfarer’s Ledger Light Cleric guide: item cards with rarity, map location, how to obtain each item and a checkbox.',
											}),
											h.figcaption
												.class('mono')
												.children(
													'Screenshot of bg3.carneloot.com, November 2026. Build content credited on the site to Hack the Minotaur; I built the guide site.',
												),
										),
								),
							),
						),
				),
			h.div
				.class('ix-float', model.hint && 'on')
				.attr('aria-hidden', 'true')
				.style({
					'--accent': row.color,
					transform: `translate(clamp(8px, ${model.x + 28}px, calc(100vw - 250px)), ${Math.max(model.y - 170, 8)}px)`,
				})
				.children(h.b(row.name), h.span.class('mono').children(row.hint)),
		);
	},
});

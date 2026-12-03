import { Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Var } from '@pleat/core';
import { css } from '@pleat/ui';
import { Schema, Stream } from 'effect';

import { rows } from '../data/home.ts';
import { m } from '../paraglide/messages.js';
import { mono } from '../styles/shared.ts';
import { BotFlow } from './BotFlow.ts';
import * as styles from './CapabilityRow.styles.ts';
import { I18nProvider } from './I18nProvider.ts';
import { PlayerSetup } from './PlayerSetup.ts';
import { StageMap } from './StageMap.ts';

const CapabilityRowMessage = UiSchema.TaggedEnum({
	ToggledRow: { open: Schema.Boolean },
	EnteredPointer: {},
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
		inside: Schema.Boolean,
		x: Schema.Number,
		y: Schema.Number,
	}),
	message: CapabilityRowMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => ({
		open: false,
		hint: false,
		hover: false,
		inside: false,
		x: 0,
		y: 0,
	}),
	update: {
		ToggledRow: ($, { open }) => $.evolve({ open }),
		EnteredPointer: ($) => $.evolve({ inside: true }),
		MovedPointer: ($, { x, y }) =>
			$.evolve({ hint: $.model.hover && $.model.inside, x, y }),
		LeftPointer: ($) => $.evolve({ inside: false, hint: false }),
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
		const { locale } = h.reads.provider;
		const row = rows(locale)[index];
		return h.li.children(
			h.details
				.pipe(css(styles.row, Var.bind(styles.tint, row.tint)))
				.attrs({ id: row.id, name: 'capabilities' })
				.open(model.open)
				.on('toggle', ({ open }) => CapabilityRowMessage.ToggledRow({ open }))
				.children(
					h.summary
						.pipe(css(styles.head))
						.attr('data-ix', String(index))
						.on('pointerenter', CapabilityRowMessage.EnteredPointer())
						.on('pointermove', ({ x, y }) =>
							CapabilityRowMessage.MovedPointer({ x, y }),
						)
						.on('pointerleave', CapabilityRowMessage.LeftPointer())
						.children(
							h.span
								.pipe(css(styles.number))
								.attr('aria-hidden', 'true')
								.children(String(index).padStart(2, '0')),
							h.h3
								.pipe(css(index === 0 ? styles.flagshipName : styles.name))
								.children(
									row.name,
									h.small.pipe(css(styles.subtitle)).children(row.subtitle),
								),
							h.span
								.class('ix-meta')
								.pipe(css(styles.metadata))
								.children(
									row.metadata.map((line) =>
										h.span.pipe(css(styles.metadataLine)).children(line),
									),
								),
							h.span
								.pipe(css(styles.meter))
								.attr('aria-hidden', 'true')
								.children(
									Array.from({ length: 4 }, () => h.i.pipe(css(styles.bar))),
								),
						),
					h.div.attr('id', `ix-p${index}`).children(
						h.div.pipe(css(styles.body)).children(
							h.div.pipe(css(styles.text)).children(
								h.p.pipe(css(styles.description)).children(row.description),
								h.p
									.pipe(css(styles.built))
									.children(
										h.b
											.pipe(css(styles.builtLabel))
											.children(m.built_with({}, { locale })),
										` ${row.technologies}`,
									),
								index === 0
									? h.a
											.pipe(css(styles.cta))
											.attrs({
												href: row.links[0].url,
												target: '_blank',
												rel: 'noopener',
											})
											.children(`${row.links[0].name} ↗`)
									: h.ul.pipe(css(styles.links)).children(
											row.links.map((link) =>
												h.li.pipe(css(styles.linkRow)).children(
													'url' in link && link.url
														? h.a
																.pipe(css(styles.linkName))
																.attrs({
																	href: link.url,
																	target: '_blank',
																	rel: 'noopener',
																})
																.children(`${link.name} ↗`)
														: h.span
																.pipe(css(styles.linkName))
																.children(link.name),
													h.span
														.pipe(css(styles.linkStatus))
														.children(link.status),
												),
											),
										),
							),
							h.div.pipe(css(styles.figure)).children(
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
										.pipe(css(styles.code))
										.attrs({
											tabindex: '0',
											'aria-label': m.code_excerpt({}, { locale }),
										})
										.children(
											h.code
												.pipe(css(styles.codeText))
												.children(
													h.span
														.pipe(css(styles.comment))
														.children(
															'// steam-organizer/alchemy.run.ts · abridged',
														),
													'\n',
													h.span.pipe(css(styles.keyword)).children('const'),
													' database = ',
													h.span.pipe(css(styles.keyword)).children('yield*'),
													' Cloudflare.D1.Database(',
													h.span.pipe(css(styles.string)).children("'Library'"),
													', {\n  migrations: ',
													h.span
														.pipe(css(styles.string))
														.children("'./web/migrations'"),
													',\n});\n\n',
													h.span
														.pipe(css(styles.comment))
														.children(
															'// …then a Cloudflare.Website.Foldkit resource',
														),
													'\n',
													h.span
														.pipe(css(styles.comment))
														.children('// whose env binds DB: database'),
												),
										),
								row.id === 'websites' &&
									h.figure.pipe(css(styles.shot)).children(
										h.img.pipe(css(styles.image)).attrs({
											src: '/images/ledger-checklist.webp',
											width: '880',
											height: '550',
											loading: 'lazy',
											decoding: 'async',
											alt: m.ledger_alt({}, { locale }),
										}),
										h.figcaption
											.pipe(css(styles.caption))
											.children(m.ledger_caption({}, { locale })),
									),
							),
						),
					),
				),
			h.div
				.pipe(
					css(
						styles.hint,
						model.hint && styles.visibleHint,
						Var.bind(styles.accent, row.color),
						Var.bind(
							styles.hintTransform,
							`translate(clamp(8px, ${model.x + 28}px, calc(100vw - 250px)), ${Math.max(model.y - 170, 8)}px)`,
						),
					),
				)
				.attr('aria-hidden', 'true')
				.children(
					h.b.pipe(css(styles.hintTitle)).children(row.name),
					h.span.pipe(css(mono)).children(row.hint),
				),
		);
	},
});

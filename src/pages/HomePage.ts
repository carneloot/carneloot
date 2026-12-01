import { Component, Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlCommand } from '@effect/ui/html';
import { Schema, Stream } from 'effect';

import { CapabilityRow } from '../components/CapabilityRow.ts';
import { github, rows } from '../data/home.ts';

const AboutLink = Html.ref('AboutLink', 'a');
const HomePageMessage = UiSchema.TaggedEnum({
	HydratedPage: {},
	ClickedAbout: {},
	ClickedCloseAbout: {},
	CancelledAbout: {},
	ClosedAbout: {},
});

export const HomePage = Html.component({
	name: 'HomePage',
	model: Schema.Struct({ ready: Schema.Boolean, aboutOpen: Schema.Boolean }),
	message: HomePageMessage,
}).make({
	init: () => ({ ready: false, aboutOpen: false }),
	update: {
		HydratedPage: ($) => $.evolve({ ready: true }),
		ClickedAbout: ($) => $.evolve({ aboutOpen: true }),
		ClickedCloseAbout: ($) =>
			$.evolve({ aboutOpen: false }).run(
				HtmlCommand.focus(AboutLink, () => Component.noop),
			),
		CancelledAbout: ($) =>
			$.evolve({ aboutOpen: false }).run(
				HtmlCommand.focus(AboutLink, () => Component.noop),
			),
		ClosedAbout: ($) =>
			$.model.aboutOpen
				? $.evolve({ aboutOpen: false }).run(
						HtmlCommand.focus(AboutLink, () => Component.noop),
					)
				: $.model,
	},
	subscriptions: () => [
		Subscription.make(
			'hydrated',
			Stream.succeed(HomePageMessage.HydratedPage()),
		),
	],
	view: (h, model) =>
		h.div
			.class('page ix')
			.attr('data-ready', String(model.ready))
			.children(
				h.a
					.class('skip-link')
					.attr('href', '#main')
					.children('Skip to content'),
				h.header.class('topnav').children(
					h.a
						.class('brand')
						.attrs({ href: '/', 'aria-label': 'carneloot home' })
						.children('carneloot'),
					h.nav.attr('aria-label', 'Personal links').children(
						h.a
							.ref(AboutLink)
							.attrs({ href: '#detail', 'data-about': '' })
							.on('click', HomePageMessage.ClickedAbout(), {
								preventDefault: true,
							})
							.children('About'),
						h.a
							.attrs({ href: github, target: '_blank', rel: 'noopener' })
							.children('GitHub ↗'),
					),
				),
				h.main.attr('id', 'main').children(
					h.div
						.class('ix-lead')
						.children(
							h.h1(
								'I’m Matheus. I build software, mostly in TypeScript. Right now, I’m working on Sheetz.',
							),
							h.p
								.class('mono')
								.children(
									'Londrina, Brazil',
									h.br,
									'Open a row to look around',
								),
						),
					h.section.attr('aria-labelledby', 'building-heading').children(
						h.div
							.class('ix-sec mono')
							.children(
								h.h2
									.attr('id', 'building-heading')
									.children('What I’m building'),
								h.span('Choir software'),
							),
						h.ul.class('ix-list').children(
							CapabilityRow(h, {
								key: 'sheetz',
								props: { index: 0, ready: model.ready },
							}),
						),
					),
					h.section.attr('aria-labelledby', 'capabilities-heading').children(
						h.div
							.class('ix-sec mono')
							.children(
								h.h2
									.attr('id', 'capabilities-heading')
									.children('What else I build'),
								h.span('Demos, code and screenshots'),
							),
						h.ul.class('ix-list').children(
							rows.slice(1).map((row, index) =>
								CapabilityRow(h, {
									key: row.id,
									props: { index: index + 1, ready: model.ready },
								}),
							),
						),
					),
				),
				h.footer
					.class('ix-foot mono')
					.children(
						h.span('Matheus Carnelutt · carneloot'),
						h.a
							.attrs({ href: github, target: '_blank', rel: 'noopener' })
							.children('More on GitHub ↗'),
					),
				h.dialog
					.attrs({ id: 'detail', 'aria-labelledby': 'detail-title' })
					.modal(model.aboutOpen)
					.on('cancel', HomePageMessage.CancelledAbout(), {
						preventDefault: true,
					})
					.on('close', HomePageMessage.ClosedAbout())
					.children(
						h.div.class('dl').children(
							h.div.class('dl-head').children(
								h.span.class('mono').children('About'),
								h.button
									.attrs({
										type: 'button',
										id: 'close-detail',
										'aria-label': 'Close',
									})
									.on('click', HomePageMessage.ClickedCloseAbout())
									.children('×'),
							),
							h.h2.attr('id', 'detail-title').children('Hi, I’m Matheus.'),
							h.p(
								'I’m Matheus Carnelutt, a software engineer in Londrina, Brazil. Outside work, I’m building Sheetz and a few smaller tools.',
							),
							h.a
								.attrs({ href: github, target: '_blank', rel: 'noopener' })
								.children('Find me on GitHub ↗'),
						),
					),
			),
});

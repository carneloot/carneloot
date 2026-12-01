import { Component, Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlCommand } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Schema, Stream } from 'effect';

import { CapabilityRow } from '../components/CapabilityRow.ts';
import { ThemeToggle } from '../components/ThemeToggle.ts';
import { github, rows, socials } from '../data/home.ts';
import { mono } from '../styles/shared.ts';
import * as styles from './HomePage.styles.ts';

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
			.pipe(css(styles.page))
			.attr('data-ready', String(model.ready))
			.children(
				h.a
					.pipe(css(styles.skipLink))
					.attr('href', '#main')
					.children('Skip to content'),
				h.header.pipe(css(styles.topnav)).children(
					h.a
						.pipe(css(styles.brand))
						.attrs({ href: '/', 'aria-label': 'carneloot home' })
						.children('carneloot'),
					h.nav
						.pipe(css(styles.nav))
						.attr('aria-label', 'Personal links')
						.children(
							ThemeToggle(h, { props: { ready: model.ready } }),
							h.a
								.pipe(css(styles.navLink))
								.ref(AboutLink)
								.attrs({ href: '#detail', 'data-about': '' })
								.on('click', HomePageMessage.ClickedAbout(), {
									preventDefault: true,
								})
								.children('About'),
							h.a
								.pipe(css(styles.navLink))
								.attrs({ href: github, target: '_blank', rel: 'noopener' })
								.children('GitHub ↗'),
						),
				),
				h.main.attr('id', 'main').children(
					h.div
						.pipe(css(styles.lead))
						.children(
							h.h1
								.pipe(css(styles.title))
								.children(
									'I’m Matheus. I build software, mostly in TypeScript. Right now, I’m working on Sheetz.',
								),
							h.p
								.pipe(css(styles.location))
								.children(
									'Londrina, Brazil',
									h.br,
									'Open a row to look around',
								),
						),
					h.section.attr('aria-labelledby', 'building-heading').children(
						h.div
							.pipe(css(styles.section))
							.children(
								h.h2
									.pipe(css(styles.sectionTitle))
									.attr('id', 'building-heading')
									.children('What I’m building'),
								h.span('Choir software'),
							),
						h.ul.pipe(css(styles.list)).children(
							CapabilityRow(h, {
								key: 'sheetz',
								props: { index: 0, ready: model.ready },
							}),
						),
					),
					h.section.attr('aria-labelledby', 'capabilities-heading').children(
						h.div
							.pipe(css(styles.section))
							.children(
								h.h2
									.pipe(css(styles.sectionTitle))
									.attr('id', 'capabilities-heading')
									.children('What else I build'),
								h.span('Demos, code and screenshots'),
							),
						h.ul.pipe(css(styles.list)).children(
							rows.slice(1).map((row, index) =>
								CapabilityRow(h, {
									key: row.id,
									props: { index: index + 1, ready: model.ready },
								}),
							),
						),
					),
				),
				h.footer.pipe(css(styles.footer)).children(
					h.span('Matheus Carnelutt · carneloot'),
					h.ul
						.pipe(css(styles.socials))
						.attr('aria-label', 'Elsewhere')
						.children(
							socials.map((social) =>
								h.li.children(
									h.a
										.pipe(css(styles.socialLink))
										.attrs({
											href: social.url,
											target: '_blank',
											rel: 'me noopener',
											'aria-label': social.name,
											title: social.name,
										})
										.children(
											h.svg
												.pipe(css(styles.socialIcon))
												.attrs({
													viewBox: '0 0 24 24',
													'aria-hidden': 'true',
												})
												.children(h.path.attr('d', social.icon)),
										),
								),
							),
						),
				),
				h.dialog
					.pipe(css(styles.dialog))
					.attrs({
						id: 'detail',
						'aria-labelledby': 'detail-title',
						closedby: 'any',
					})
					.modal(model.aboutOpen)
					.on('cancel', HomePageMessage.CancelledAbout(), {
						preventDefault: true,
					})
					.on('close', HomePageMessage.ClosedAbout())
					.children(
						h.div.pipe(css(styles.dialogBody)).children(
							h.div.pipe(css(styles.dialogHead)).children(
								h.span.pipe(css(mono)).children('About'),
								h.button
									.pipe(css(styles.close))
									.attrs({
										type: 'button',
										id: 'close-detail',
										'aria-label': 'Close',
									})
									.on('click', HomePageMessage.ClickedCloseAbout())
									.children('×'),
							),
							h.h2
								.pipe(css(styles.aboutTitle))
								.attr('id', 'detail-title')
								.children('Hi, I’m Matheus.'),
							h.p
								.pipe(css(styles.aboutText))
								.children(
									'I’m Matheus Carnelutt, a software engineer in Londrina, Brazil. Outside work, I’m building Sheetz and a few smaller tools.',
								),
							h.a
								.pipe(css(styles.aboutLink))
								.attrs({ href: github, target: '_blank', rel: 'noopener' })
								.children('Find me on GitHub ↗'),
						),
					),
			),
});

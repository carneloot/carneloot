import { Component, Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlCommand } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Schema, Stream } from 'effect';

import { CapabilityRow } from '../components/CapabilityRow.ts';
import { CopyEmail } from '../components/CopyEmail.ts';
import { I18nProvider, Locale } from '../components/I18nProvider.ts';
import { LanguageSwitcher } from '../components/LanguageSwitcher.ts';
import { ThemeToggle } from '../components/ThemeToggle.ts';
import { email, github, rows, socials } from '../data/home.ts';
import { m } from '../paraglide/messages.js';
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

const HomePageContent = Html.component({
	name: 'HomePageContent',
	model: Schema.Struct({ ready: Schema.Boolean, aboutOpen: Schema.Boolean }),
	message: HomePageMessage,
	reads: { provider: I18nProvider },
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
	view: (h, model) => {
		const { locale } = h.reads.provider;
		return h.div
			.pipe(css(styles.page))
			.attr('data-ready', String(model.ready))
			.children(
				h.a
					.pipe(css(styles.skipLink))
					.attr('href', '#main')
					.children(m.skip_content({}, { locale })),
				h.header.pipe(css(styles.topnav)).children(
					h.a
						.pipe(css(styles.brand))
						.attrs({ href: '/', 'aria-label': m.home_label({}, { locale }) })
						.children('carneloot'),
					h.nav
						.pipe(css(styles.nav))
						.attr('aria-label', m.personal_links({}, { locale }))
						.children(
							ThemeToggle(h, { props: { ready: model.ready } }),
							h.a
								.pipe(css(styles.navLink))
								.ref(AboutLink)
								.attrs({ href: '#detail', 'data-about': '' })
								.on('click', HomePageMessage.ClickedAbout(), {
									preventDefault: true,
								})
								.children(m.about({}, { locale })),
							h.a
								.pipe(css(styles.navLink))
								.attr('href', '#contact')
								.children(m.contact({}, { locale })),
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
							h.h1.pipe(css(styles.title)).children(m.intro({}, { locale })),
							h.p
								.pipe(css(styles.location))
								.children(
									m.location({}, { locale }),
									h.br,
									m.explore_rows({}, { locale }),
								),
						),
					h.section.attr('aria-labelledby', 'building-heading').children(
						h.div
							.pipe(css(styles.section))
							.children(
								h.h2
									.pipe(css(styles.sectionTitle))
									.attr('id', 'building-heading')
									.children(m.building_heading({}, { locale })),
								h.span(m.choir_software({}, { locale })),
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
									.children(m.other_heading({}, { locale })),
								h.span(m.demos_caption({}, { locale })),
							),
						h.ul.pipe(css(styles.list)).children(
							rows(locale)
								.slice(1)
								.map((row, index) =>
									CapabilityRow(h, {
										key: row.id,
										props: { index: index + 1, ready: model.ready },
									}),
								),
						),
					),
					h.section
						.attrs({ id: 'contact', 'aria-labelledby': 'contact-heading' })
						.children(
							h.div
								.pipe(css(styles.section))
								.children(
									h.h2
										.pipe(css(styles.sectionTitle))
										.attr('id', 'contact-heading')
										.children(m.contact_heading({}, { locale })),
									h.span(m.contact_caption({}, { locale })),
								),
							h.div
								.pipe(css(styles.contact))
								.children(
									h.p
										.pipe(css(styles.contactText))
										.children(m.contact_body({}, { locale })),
									h.div
										.pipe(css(styles.contactRow))
										.children(
											h.a
												.pipe(css(styles.email))
												.attr('href', `mailto:${email}`)
												.children(email),
											CopyEmail(h, { props: { email, ready: model.ready } }),
										),
								),
						),
				),
				h.footer.pipe(css(styles.footer)).children(
					h.span('Matheus Carnelutt · carneloot'),
					h.div.pipe(css(styles.footerControls)).children(
						LanguageSwitcher(h, { props: { ready: model.ready } }),
						h.ul
							.pipe(css(styles.socials))
							.attr('aria-label', m.elsewhere({}, { locale }))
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
								h.span.pipe(css(mono)).children(m.about({}, { locale })),
								h.button
									.pipe(css(styles.close))
									.attrs({
										type: 'button',
										id: 'close-detail',
										'aria-label': m.close({}, { locale }),
									})
									.on('click', HomePageMessage.ClickedCloseAbout())
									.children('×'),
							),
							h.h2
								.pipe(css(styles.aboutTitle))
								.attr('id', 'detail-title')
								.children(m.about_title({}, { locale })),
							h.p
								.pipe(css(styles.aboutText))
								.children(m.about_body({}, { locale })),
							h.a
								.pipe(css(styles.aboutLink))
								.attrs({ href: github, target: '_blank', rel: 'noopener' })
								.children(m.github_profile({}, { locale })),
						),
					),
			);
	},
});

export const HomePage = Html.component({
	name: 'HomePage',
	props: Schema.Struct({ initialLocale: Schema.optional(Locale) }),
	model: Schema.Null,
	message: Schema.Never,
}).make({
	init: () => null,
	update: ($) => $.model,
	view: (h) =>
		I18nProvider(h, {
			props: h.props,
			view: () => HomePageContent(h, {}),
		}),
});

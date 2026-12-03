import { Mount, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Effect, Schema } from 'effect';

import { m } from '../paraglide/messages.js';
import { locales } from '../paraglide/runtime.js';
import { I18nProvider, I18nProviderMessage, Locale } from './I18nProvider.ts';
import * as styles from './LanguageSwitcher.styles.ts';

const LanguageSwitcherMessage = UiSchema.TaggedEnum({
	ClickedLanguage: { locale: Locale },
	CompletedReadLocale: { locale: Schema.NullOr(Locale) },
});
const ReadLocale = Mount.make('ReadLocale', {}, (_node: HTMLDivElement) =>
	Effect.sync(() => {
		let saved: string | null = null;
		try {
			saved = localStorage.getItem('locale');
		} catch {
			// Browser language detection still works when storage is unavailable.
		}
		if (Schema.is(Locale)(saved))
			return LanguageSwitcherMessage.CompletedReadLocale({ locale: saved });
		for (const language of navigator.languages) {
			const locale = locales.find(
				(locale) =>
					locale.split('-')[0].toLowerCase() ===
					language.split('-')[0].toLowerCase(),
			);
			if (locale)
				return LanguageSwitcherMessage.CompletedReadLocale({ locale });
		}
		return LanguageSwitcherMessage.CompletedReadLocale({ locale: null });
	}),
);

export const LanguageSwitcher = Html.component({
	name: 'LanguageSwitcher',
	props: Schema.Struct({ ready: Schema.Boolean }),
	model: Schema.Null,
	message: LanguageSwitcherMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => null,
	update: {
		ClickedLanguage: ($, { locale }) =>
			$.send(I18nProvider, I18nProviderMessage.RequestedLocale({ locale })),
		CompletedReadLocale: ($, { locale }) =>
			locale === null
				? $.model
				: $.send(I18nProvider, I18nProviderMessage.RequestedLocale({ locale })),
	},
	view: (h) =>
		h.div
			.pipe(css(styles.group))
			.attrs({
				role: 'group',
				'aria-label': m.language({}, { locale: h.reads.provider.locale }),
				'data-language-switcher': '',
			})
			.onMount(ReadLocale())
			.children(
				locales.map((locale) =>
					h.button
						.pipe(
							css(
								styles.button,
								locale === h.reads.provider.locale && styles.selected,
							),
						)
						.attrs({
							type: 'button',
							lang: locale,
							'aria-label':
								locale === 'pt-BR' ? 'Português do Brasil' : 'English',
							'aria-pressed':
								locale === h.reads.provider.locale ? 'true' : 'false',
							'data-locale': locale,
						})
						.disabled(!h.props.ready)
						.on('click', LanguageSwitcherMessage.ClickedLanguage({ locale }))
						.children(locale === 'pt-BR' ? 'PT-BR' : 'EN'),
				),
			),
});

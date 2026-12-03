import { Command, Component, UiSchema } from '@effect/ui';
import { Html, HtmlHead } from '@effect/ui/html';
import { Effect, Schema } from 'effect';

import { m } from '../paraglide/messages.js';
import { baseLocale, locales } from '../paraglide/runtime.js';

export const Locale = Schema.Literals(locales);
const I18nProviderProps = Schema.Struct({
	initialLocale: Schema.optional(Locale),
});
const I18nProviderModel = Schema.Struct({ locale: Locale });
export const I18nProviderMessage = UiSchema.TaggedEnum({
	RequestedLocale: { locale: Locale },
});

const PersistLocale = Command.make(
	'PersistLocale',
	{ args: { locale: Locale } },
	({ locale }) =>
		Effect.sync(() => {
			try {
				localStorage.setItem('locale', locale);
			} catch {
				// Language switching still works when storage is unavailable.
			}
			return Component.noop;
		}),
);

export const I18nProvider = Html.component({
	name: 'I18nProvider',
	props: I18nProviderProps,
	model: I18nProviderModel,
	message: I18nProviderMessage,
	shares: {
		schema: I18nProviderModel,
		value: ({ model }) => ({ locale: model.locale }),
		receives: ['RequestedLocale'],
	},
}).make({
	init: ({ props }) => ({ locale: props.initialLocale ?? baseLocale }),
	update: {
		RequestedLocale: ($, { locale }) =>
			$.evolve({ locale }).run(PersistLocale.make({ locale })),
	},
	head: ({ model: { locale } }) => [
		HtmlHead.lang(locale),
		HtmlHead.meta({
			name: 'description',
			content: m.meta_description({}, { locale }),
		}),
		HtmlHead.meta({
			property: 'og:locale',
			content: locale === 'pt-BR' ? 'pt_BR' : 'en_US',
		}),
		HtmlHead.meta({
			property: 'og:description',
			content: m.social_description({}, { locale }),
		}),
		HtmlHead.meta({
			name: 'twitter:description',
			content: m.social_description({}, { locale }),
		}),
	],
});

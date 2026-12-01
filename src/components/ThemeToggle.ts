import { Command, Component, Mount, UiSchema } from '@effect/ui';
import { Html, HtmlCommand, HtmlSubscription } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Effect, Schema, Stream } from 'effect';

import * as styles from './ThemeToggle.styles.ts';

const ThemeButton = Html.ref('ThemeButton', 'button');
const ThemePreference = Schema.Literals(['light', 'dark', 'system']);
const themeOptions = {
	light: {
		label: 'Light theme',
		icon: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
	},
	dark: {
		label: 'Dark theme',
		icon: 'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z',
	},
	system: {
		label: 'System theme',
		icon: 'M4 4h16v12H4zM8 21h8m-4-5v5',
	},
};
const ThemeToggleMessage = UiSchema.TaggedEnum({
	CompletedReadTheme: { theme: ThemePreference },
	ClickedTheme: { theme: ThemePreference },
	HoveredTheme: {},
	LeftTheme: {},
	FocusedTheme: {},
	BlurredTheme: {},
	DismissedTheme: { restoreFocus: Schema.Boolean },
});

const ObserveTheme = Mount.makeStream(
	'ObserveTheme',
	{},
	(node: HTMLDivElement) =>
		Stream.merge(
			Stream.sync(() => {
				const theme = node.ownerDocument.documentElement.dataset.theme;
				return ThemeToggleMessage.CompletedReadTheme({
					theme: Schema.is(ThemePreference)(theme) ? theme : 'system',
				});
			}),
			Stream.fromEventListener<MouseEvent>(node.ownerDocument, 'click').pipe(
				Stream.filter(
					(event) =>
						event.target instanceof Node && !node.contains(event.target),
				),
				Stream.map(() =>
					ThemeToggleMessage.DismissedTheme({ restoreFocus: false }),
				),
			),
		),
);
const ApplyTheme = Command.make(
	'ApplyTheme',
	{ args: { theme: ThemePreference } },
	({ theme }) =>
		Effect.sync(() => {
			document.documentElement.dataset.theme = theme;
			document.documentElement.style.colorScheme =
				theme === 'system' ? 'light dark' : theme;
			try {
				localStorage.setItem('theme', theme);
			} catch {
				// The theme still works when the browser blocks storage.
			}
			return Component.noop;
		}),
);

export const ThemeToggle = Html.component({
	name: 'ThemeToggle',
	props: Schema.Struct({ ready: Schema.Boolean }),
	model: Schema.Struct({
		theme: ThemePreference,
		themeOpen: Schema.Boolean,
		themeFocused: Schema.Boolean,
	}),
	message: ThemeToggleMessage,
}).make({
	init: () => ({ theme: 'system', themeOpen: false, themeFocused: false }),
	update: {
		CompletedReadTheme: ($, { theme }) => $.evolve({ theme }),
		ClickedTheme: ($, { theme }) =>
			$.model.themeOpen
				? $.evolve({ theme, themeOpen: false }).run(
						ApplyTheme.make({ theme }),
						HtmlCommand.focus(ThemeButton.at(theme), () => Component.noop),
					)
				: $.evolve({ themeOpen: true }).run(
						HtmlCommand.focus(ThemeButton.at('light'), () => Component.noop),
					),
		HoveredTheme: ($) => $.evolve({ themeOpen: true }),
		LeftTheme: ($) =>
			$.model.themeFocused ? $.model : $.evolve({ themeOpen: false }),
		FocusedTheme: ($) => $.evolve({ themeFocused: true }),
		BlurredTheme: ($) => $.evolve({ themeFocused: false, themeOpen: false }),
		DismissedTheme: ($, { restoreFocus }) =>
			restoreFocus
				? $.evolve({ themeOpen: false }).run(
						HtmlCommand.focus(
							ThemeButton.at($.model.theme),
							() => Component.noop,
						),
					)
				: $.evolve({ themeOpen: false }),
	},
	subscriptions: ({ model }) => [
		model.themeOpen &&
			HtmlSubscription.onDocument(
				'keydown',
				({ key }) =>
					key === 'Escape'
						? ThemeToggleMessage.DismissedTheme({
								restoreFocus: model.themeFocused,
							})
						: undefined,
				{ preventDefault: true },
			),
	],
	view: (h, model) =>
		h.div.pipe(css(styles.themeSlot)).children(
			h.div
				.pipe(css(styles.themeToggle, model.themeOpen && styles.themeExpanded))
				.attrs({ role: 'group', 'aria-label': 'Color theme' })
				.onMount(ObserveTheme())
				.on('pointerenter', ({ pointerType }) =>
					pointerType === 'mouse'
						? ThemeToggleMessage.HoveredTheme()
						: undefined,
				)
				.on('pointerleave', ({ pointerType }) =>
					pointerType === 'mouse' ? ThemeToggleMessage.LeftTheme() : undefined,
				)
				.on('focusin', ThemeToggleMessage.FocusedTheme())
				.on('focusout', ({ within }) =>
					within ? undefined : ThemeToggleMessage.BlurredTheme(),
				)
				.children(
					ThemePreference.literals.map((theme) =>
						h.button
							.pipe(css(styles.themeButton))
							.ref(ThemeButton.at(theme))
							.attrs({
								type: 'button',
								'aria-label': themeOptions[theme].label,
								title: themeOptions[theme].label,
								'data-theme': theme,
								'data-collapsed': !model.themeOpen ? '' : undefined,
								'aria-hidden':
									!model.themeOpen && model.theme !== theme
										? 'true'
										: undefined,
								'aria-expanded':
									model.theme === theme
										? model.themeOpen
											? 'true'
											: 'false'
										: undefined,
								'aria-controls':
									model.theme === theme ? 'theme-options' : undefined,
								tabindex:
									!model.themeOpen && model.theme !== theme ? '-1' : '0',
								'aria-pressed': model.theme === theme ? 'true' : 'false',
							})
							.disabled(!h.props.ready)
							.on('click', ThemeToggleMessage.ClickedTheme({ theme }))
							.children(
								h.svg
									.pipe(css(styles.themeIcon))
									.attrs({
										viewBox: '0 0 24 24',
										fill: 'none',
										stroke: 'currentColor',
										'stroke-width': '1.5',
										'stroke-linecap': 'round',
										'stroke-linejoin': 'round',
										'aria-hidden': 'true',
									})
									.children(h.path.attr('d', themeOptions[theme].icon)),
							),
					),
				)
				.attr('id', 'theme-options'),
		),
});

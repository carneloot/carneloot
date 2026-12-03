import { Command, Component, Mount, UiSchema } from '@effect/ui';
import { Html, HtmlCommand, HtmlSubscription } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Effect, Random, Schema, Stream } from 'effect';

import { m } from '../paraglide/messages.js';
import { I18nProvider } from './I18nProvider.ts';
import * as styles from './ThemeToggle.styles.ts';

const ThemeButton = Html.ref('ThemeButton', 'button');
const ThemePreference = Schema.Literals(['light', 'dark', 'system']);
const RevealOrigin = Schema.NullOr(
	Schema.Struct({ x: Schema.Number, y: Schema.Number }),
);
const themeOptions = {
	light: {
		label: m.theme_light,
		icon: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
	},
	dark: {
		label: m.theme_dark,
		icon: 'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z',
	},
	system: {
		label: m.theme_system,
		icon: 'M4 4h16v12H4zM8 21h8m-4-5v5',
	},
};
const ThemeToggleMessage = UiSchema.TaggedEnum({
	CompletedReadTheme: { theme: ThemePreference },
	ClickedTheme: { theme: ThemePreference, origin: RevealOrigin },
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
	{ args: { theme: ThemePreference, origin: RevealOrigin } },
	({ theme, origin }) =>
		Effect.gen(function* () {
			const root = document.documentElement;
			const apply = () => {
				root.dataset.theme = theme;
				root.style.colorScheme = theme === 'system' ? 'light dark' : theme;
				try {
					localStorage.setItem('theme', theme);
				} catch {
					// The theme still works when the browser blocks storage.
				}
			};
			if (
				!origin ||
				root.dataset.theme === theme ||
				!document.startViewTransition ||
				matchMedia('(prefers-reduced-motion: reduce)').matches
			) {
				apply();
				return Component.noop;
			}
			const radius = Math.hypot(
				Math.max(origin.x, innerWidth - origin.x),
				Math.max(origin.y, innerHeight - origin.y),
			);
			const segments = 128;
			const phaseOffset = yield* Random.nextBetween(0, Math.PI * 2);
			const noise = yield* Effect.replicateEffect(
				Random.nextBetween(-1, 1),
				17,
			);
			const clipPaths = noise.map((jitter, frame) => {
				const progress = frame / (noise.length - 1);
				// Overscan the polygon so its final edges cover every corner.
				const size = (radius / Math.cos(Math.PI / segments)) * progress;
				const amplitude =
					Math.min(14, size * 0.055) * Math.sin(Math.PI * progress);
				const phase = progress * Math.PI * 1.5 + phaseOffset;
				const points = Array.from({ length: segments }, (_, point) => {
					const angle = (point / segments) * Math.PI * 2;
					const wave =
						Math.sin(angle * 5 + phase) +
						0.35 * Math.sin(angle * 8 - phase) +
						0.12 * jitter * Math.sin(angle * 13 + phase);
					const distance = size + amplitude * wave;
					return `${origin.x + Math.cos(angle) * distance}px ${origin.y + Math.sin(angle) * distance}px`;
				}).join(',');
				return `polygon(${points})`;
			});
			const transition = document.startViewTransition(apply);
			yield* Effect.tryPromise(() => transition.ready).pipe(
				Effect.match({
					// A newer selection or a hidden tab can skip the reveal.
					onFailure: () => undefined,
					onSuccess: () =>
						root.animate(
							{ clipPath: clipPaths },
							{
								duration: 450,
								easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
								pseudoElement: '::view-transition-new(root)',
								fill: 'both',
							},
						),
				}),
			);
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
	reads: { provider: I18nProvider },
}).make({
	init: () => ({ theme: 'system', themeOpen: false, themeFocused: false }),
	update: {
		CompletedReadTheme: ($, { theme }) => $.evolve({ theme }),
		ClickedTheme: ($, { theme, origin }) =>
			$.model.themeOpen
				? $.evolve({ theme, themeOpen: false }).run(
						ApplyTheme.make({ theme, origin }),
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
				.attrs({
					role: 'group',
					'aria-label': m.theme({}, { locale: h.reads.provider.locale }),
					'data-theme-control': '',
				})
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
								'aria-label': themeOptions[theme].label(
									{},
									{ locale: h.reads.provider.locale },
								),
								title: themeOptions[theme].label(
									{},
									{ locale: h.reads.provider.locale },
								),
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
							.on('click', ({ x, y, pointerType }) =>
								ThemeToggleMessage.ClickedTheme({
									theme,
									origin: pointerType ? { x, y } : null,
								}),
							)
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

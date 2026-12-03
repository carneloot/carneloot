import { Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Effect, Schema, Stream } from 'effect';

import * as m from '../paraglide/messages.js';
import {
	demo,
	demoMessage,
	demoRow,
	demoTag,
	mono,
	solidButton,
} from '../styles/shared.ts';
import * as styles from './BotFlow.styles.ts';
import { I18nProvider } from './I18nProvider.ts';

const steps = [
	[m.demo_bot_logged, m.demo_bot_grammy],
	[m.demo_bot_saved, m.demo_bot_database],
	[m.demo_bot_scheduled, m.demo_bot_queue],
	[m.demo_bot_sent, m.demo_bot_grouped],
];
const BotFlowMessage = UiSchema.TaggedEnum({
	ClickedLogFeeding: {},
	CompletedStep: { index: Schema.Number },
	ChangedReducedMotion: { reduced: Schema.Boolean },
});

export const BotFlow = Html.component({
	name: 'BotFlow',
	props: Schema.Struct({ ready: Schema.Boolean }),
	model: Schema.Struct({
		run: Schema.Number,
		progress: Schema.Number,
		reduced: Schema.Boolean,
	}),
	message: BotFlowMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => ({ run: 0, progress: -1, reduced: false }),
	update: {
		ClickedLogFeeding: ($) =>
			$.evolve({
				run: (run) => run + 1,
				progress: $.model.reduced ? steps.length - 1 : -1,
			}),
		CompletedStep: ($, { index }) => $.evolve({ progress: index }),
		ChangedReducedMotion: ($, { reduced }) =>
			$.evolve({
				reduced,
				progress:
					reduced && $.model.run > 0 ? steps.length - 1 : $.model.progress,
			}),
	},
	subscriptions: ({ model }) => [
		HtmlSubscription.onMediaQuery(
			'(prefers-reduced-motion: reduce)',
			(reduced) => BotFlowMessage.ChangedReducedMotion({ reduced }),
		),
		model.run > 0 &&
			model.progress < steps.length - 1 &&
			Subscription.make('feeding', model.run, () =>
				Stream.fromIterable(steps.map((_, index) => index)).pipe(
					Stream.mapEffect((index) =>
						Effect.sleep(index === 0 ? '120 millis' : '520 millis').pipe(
							Effect.as(BotFlowMessage.CompletedStep({ index })),
						),
					),
				),
			),
	],
	view: (h, model) => {
		const options = { locale: h.reads.provider.locale };
		return h.div
			.pipe(css(demo))
			.attr('id', 'bot-flow')
			.children(
				h.div
					.pipe(css(demoTag))
					.children(
						h.span(m.demo_illustration({}, options)),
						h.span(m.demo_bot_caption({}, options)),
					),
				h.ol
					.pipe(css(styles.list))
					.attr('id', 'flow')
					.children(
						steps.map(([label, technology], index) =>
							h.li
								.pipe(
									css(styles.step, index <= model.progress && styles.completed),
								)
								.children(
									h.span.children(
										h.b
											.pipe(
												css(
													styles.label,
													index <= model.progress && styles.completedLabel,
												),
											)
											.children(label({}, options)),
										h.span
											.pipe(css(styles.technology))
											.children(technology({}, options)),
									),
								),
						),
					),
				h.div.pipe(css(demoRow)).children(
					h.p
						.pipe(css(demoMessage))
						.attrs({ id: 'flow-msg', 'aria-live': 'polite' })
						.children(
							model.progress === steps.length - 1
								? m.demo_bot_done({}, options)
								: model.progress >= 0
									? m.demo_bot_progress(
											{ step: steps[model.progress][0]({}, options) },
											options,
										)
									: m.demo_bot_idle({}, options),
						),
					h.button
						.pipe(css(solidButton))
						.attrs({ id: 'flow-go', type: 'button' })
						.disabled(!h.props.ready)
						.on('click', BotFlowMessage.ClickedLogFeeding())
						.children(m.demo_bot_log({}, options)),
				),
				h.p
					.pipe(css(mono))
					.attr('hidden', h.props.ready ? '' : undefined)
					.children(m.demo_bot_javascript({}, options)),
			);
	},
});

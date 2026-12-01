import { Subscription, UiSchema } from '@effect/ui';
import { Html, HtmlSubscription } from '@effect/ui/html';
import { Effect, Schema, Stream } from 'effect';

const steps = [
	['Feeding logged from Telegram', 'grammY handles the message'],
	['Record saved', 'Drizzle · LibSQL'],
	['Next reminder scheduled', 'BullMQ job · Redis'],
	['Reminder sent to the pet’s carers', 'Grouped by carer'],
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
	view: (h, model) =>
		h.div
			.class('demo')
			.attr('id', 'bot-flow')
			.children(
				h.div
					.class('demo-tag mono')
					.children(
						h.span('Simplified illustration'),
						h.span('Sample run · no real chat data'),
					),
				h.ol
					.class('flow')
					.attr('id', 'flow')
					.children(
						steps.map(([label, technology], index) =>
							h.li
								.class(index <= model.progress && 'on')
								.children(
									h.span.children(
										h.b(label),
										h.span.class('mono').children(technology),
									),
								),
						),
					),
				h.div.class('demo-row').children(
					h.p
						.class('demo-msg mono')
						.attrs({ id: 'flow-msg', 'aria-live': 'polite' })
						.children(
							model.progress === steps.length - 1
								? 'Done: carers notified.'
								: model.progress >= 0
									? `${steps[model.progress][0]}…`
									: 'Nothing logged yet.',
						),
					h.button
						.class('demo-btn solid')
						.attrs({ id: 'flow-go', type: 'button' })
						.disabled(!h.props.ready)
						.on('click', BotFlowMessage.ClickedLogFeeding())
						.children('Log a feeding'),
				),
				h.p
					.class('mono')
					.attr('hidden', h.props.ready ? '' : undefined)
					.children('Enable JavaScript to run the sample.'),
			),
});

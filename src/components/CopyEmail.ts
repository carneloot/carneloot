import { Clipboard } from '@effect/platform-browser';
import { Command, Component, Subscription, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Effect, Match, Schema, Stream } from 'effect';

import { m } from '../paraglide/messages.js';
import * as styles from './CopyEmail.styles.ts';
import { I18nProvider } from './I18nProvider.ts';

// Regular-weight icon paths from Phosphor Icons 2.1.1 (MIT), on a 256×256 viewBox.
const copyPath =
	'M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z';
const checkPath =
	'M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z';
const CopyStatus = Schema.Literals(['idle', 'copied', 'failed']);
const CopyEmailMessage = UiSchema.TaggedEnum({
	ClickedCopy: {},
	SucceededCopyText: {},
	FailedCopyText: {},
	ExpiredFeedback: {},
});

class CopyText extends Command.Service<CopyText>()('contact/CopyText', {
	args: { text: Schema.String },
	success: CopyEmailMessage,
}) {
	static readonly layer = this.toLayer(
		Effect.gen(function* () {
			const clipboard = yield* Clipboard.Clipboard;
			return ({ text }) =>
				clipboard.writeString(text).pipe(
					Effect.match({
						onSuccess: () => CopyEmailMessage.SucceededCopyText(),
						// Insecure contexts and denied permissions leave the mailto link usable.
						onFailure: () => CopyEmailMessage.FailedCopyText(),
					}),
				);
		}),
	);
}

const CopyEmailNoDeps = Html.component({
	name: 'CopyEmail',
	props: Schema.Struct({ email: Schema.String, ready: Schema.Boolean }),
	model: Schema.Struct({ status: CopyStatus, attempt: Schema.Number }),
	message: CopyEmailMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => ({ status: 'idle', attempt: 0 }),
	update: {
		ClickedCopy: ($) => $.run(CopyText.make({ text: $.props.email })),
		SucceededCopyText: ($) =>
			$.evolve({ status: 'copied', attempt: $.model.attempt + 1 }),
		FailedCopyText: ($) =>
			$.evolve({ status: 'failed', attempt: $.model.attempt + 1 }),
		ExpiredFeedback: ($) => $.evolve({ status: 'idle' }),
	},
	subscriptions: ({ model }) => [
		model.status !== 'idle' &&
			// Each attempt restarts the timer, so an older attempt cannot clear a newer one.
			Subscription.make('feedback', model.attempt, () =>
				Stream.fromEffect(
					Effect.sleep('2 seconds').pipe(
						Effect.as(CopyEmailMessage.ExpiredFeedback()),
					),
				),
			),
	],
	view: (h, model) => {
		const options = { locale: h.reads.provider.locale };
		const copied = model.status === 'copied';
		return h.span
			.pipe(css(styles.wrap))
			.attr('data-copy-email', '')
			.children(
				h.button
					.pipe(css(styles.button))
					.attrs({
						type: 'button',
						'aria-label': m.copy_email_label({}, options),
						title: m.copy_email_label({}, options),
					})
					.disabled(!h.props.ready)
					.on('click', CopyEmailMessage.ClickedCopy())
					.children(
						h.span
							.pipe(css(styles.pulse, copied && styles.pulsing))
							.attr('aria-hidden', 'true'),
						h.svg
							.pipe(css(styles.copyIcon, copied && styles.copyIconHidden))
							.attrs({ viewBox: '0 0 256 256', 'aria-hidden': 'true' })
							.children(h.path.attr('d', copyPath)),
						h.svg
							.pipe(css(styles.checkIcon, copied && styles.checkIconShown))
							.attrs({ viewBox: '0 0 256 256', 'aria-hidden': 'true' })
							.children(h.path.attr('d', checkPath)),
					),
				h.span
					.pipe(css(styles.status))
					.attr('role', 'status')
					.children(
						Match.value(model.status).pipe(
							Match.when('idle', () => ''),
							Match.when('copied', () => m.email_copied({}, options)),
							Match.when('failed', () => m.email_copy_failed({}, options)),
							Match.exhaustive,
						),
					),
			);
	},
});

export const CopyEmail = CopyEmailNoDeps.pipe(
	Component.provide(CopyText.layer),
);

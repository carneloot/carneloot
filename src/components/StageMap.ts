import { UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Schema } from 'effect';

import * as m from '../paraglide/messages.js';
import {
	demo,
	demoButton,
	demoMessage,
	demoRow,
	demoTag,
	mono,
} from '../styles/shared.ts';
import { I18nProvider } from './I18nProvider.ts';
import * as styles from './StageMap.styles.ts';

const singers = ['S1', 'S2', 'A1', 'A2', 'T1', 'T2', 'B1', 'B2'];
const startingSeats = ['S1', '', 'A1', '', 'T1', 'B1', '', '', '', '', '', ''];
const StageStatus = UiSchema.TaggedEnum({
	Initial: {},
	Selected: { singer: Schema.String },
	Cleared: {},
	PickSinger: {},
	Returned: { singer: Schema.String },
	Placed: {
		singer: Schema.String,
		row: Schema.Number,
		position: Schema.Number,
	},
	Reset: {},
});
const StageMapMessage = UiSchema.TaggedEnum({
	ClickedSinger: { singer: Schema.String },
	ClickedSeat: {
		index: Schema.Number,
		row: Schema.Number,
		position: Schema.Number,
	},
	ClickedReset: {},
});

export const StageMap = Html.component({
	name: 'StageMap',
	props: Schema.Struct({ ready: Schema.Boolean }),
	model: Schema.Struct({
		seats: Schema.Array(Schema.String),
		selected: Schema.NullOr(Schema.String),
		status: StageStatus,
	}),
	message: StageMapMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => ({
		seats: startingSeats,
		selected: null,
		status: StageStatus.Initial(),
	}),
	update: {
		ClickedSinger: ($, { singer }) => {
			const selected = $.model.selected === singer ? null : singer;
			return $.evolve({
				selected,
				status: selected
					? StageStatus.Selected({ singer: selected })
					: StageStatus.Cleared(),
			});
		},
		ClickedSeat: ($, { index, row, position }) => {
			const singer = $.model.seats[index];
			if (!singer && !$.model.selected)
				return $.evolve({ status: StageStatus.PickSinger() });
			return $.evolve({
				seats: (seats) =>
					seats.map((value, seat) =>
						seat === index ? (singer ? '' : ($.model.selected ?? '')) : value,
					),
				selected: null,
				status: singer
					? StageStatus.Returned({ singer })
					: StageStatus.Placed({
							singer: $.model.selected ?? '',
							row,
							position,
						}),
			});
		},
		ClickedReset: ($) =>
			$.evolve({
				seats: startingSeats,
				selected: null,
				status: StageStatus.Reset(),
			}),
	},
	view: (h, model) => {
		const options = { locale: h.reads.provider.locale };
		const status = StageStatus.match(model.status, {
			Initial: () => m.demo_stage_initial({}, options),
			Selected: ({ singer }) => m.demo_stage_selected({ singer }, options),
			Cleared: () => m.demo_stage_cleared({}, options),
			PickSinger: () => m.demo_stage_pick({}, options),
			Returned: ({ singer }) => m.demo_stage_returned({ singer }, options),
			Placed: ({ singer, row, position }) =>
				m.demo_stage_placed({ singer, row, position }, options),
			Reset: () => m.demo_stage_reset_status({}, options),
		});
		return h.div
			.pipe(css(demo))
			.attr('id', 'stage-map')
			.children(
				h.div
					.pipe(css(demoTag))
					.children(
						h.span(m.demo_illustration({}, options)),
						h.span(m.demo_stage_caption({}, options)),
					),
				h.div.pipe(css(styles.map)).children(
					[2, 1, 0].map((row) =>
						h.div
							.pipe(css(styles.row))
							.key(String(row))
							.children(
								Array.from({ length: row + 3 }, (_, seat) => {
									const index = [0, 3, 7][row] + seat;
									const singer = model.seats[index];
									return h.button
										.key(String(index))
										.pipe(css(singer ? styles.occupiedSeat : styles.seat))
										.attrs({
											type: 'button',
											'data-seat': String(index),
											'data-voice': singer[0] ?? '',
											'aria-label': singer
												? m.demo_stage_occupied(
														{ row: row + 1, position: seat + 1, singer },
														options,
													)
												: m.demo_stage_empty(
														{ row: row + 1, position: seat + 1 },
														options,
													),
										})
										.disabled(!h.props.ready)
										.on(
											'click',
											StageMapMessage.ClickedSeat({
												index,
												row: row + 1,
												position: seat + 1,
											}),
										)
										.children(singer);
								}),
							),
					),
					h.span
						.pipe(css(styles.audience))
						.attr('aria-hidden', 'true')
						.children(m.demo_stage_audience({}, options)),
				),
				h.div
					.pipe(css(styles.tray))
					.attrs({
						role: 'group',
						'aria-label': m.demo_stage_unplaced({}, options),
					})
					.children(
						singers.map((singer) =>
							h.button
								.key(singer)
								.pipe(css(styles.chip))
								.attrs({
									type: 'button',
									'data-chip': singer,
									'data-voice': singer[0],
									'aria-label': m.demo_stage_singer({ singer }, options),
									'aria-pressed': model.selected === singer ? 'true' : 'false',
								})
								.attr('hidden', model.seats.includes(singer) ? '' : undefined)
								.disabled(!h.props.ready)
								.on('click', StageMapMessage.ClickedSinger({ singer }))
								.children(singer),
						),
						h.span
							.pipe(css(styles.everyonePlaced))
							.attr('id', 'all-placed')
							.attr(
								'hidden',
								singers.some((singer) => !model.seats.includes(singer))
									? ''
									: undefined,
							)
							.children(m.demo_stage_everyone({}, options)),
					),
				h.div
					.pipe(css(styles.legend))
					.attr('aria-hidden', 'true')
					.children(
						(
							[
								['S', m.demo_stage_soprano],
								['A', m.demo_stage_alto],
								['T', m.demo_stage_tenor],
								['B', m.demo_stage_bass],
							] as const
						).map(([voice, label]) =>
							h.span.children(
								h.i.pipe(css(styles.dot)).attr('data-voice', voice),
								label({}, options),
							),
						),
					),
				h.div
					.pipe(css(demoRow))
					.children(
						h.p
							.pipe(css(demoMessage))
							.attrs({ id: 'sm-msg', 'aria-live': 'polite' })
							.children(status),
						h.button
							.pipe(css(demoButton))
							.attrs({ id: 'sm-reset', type: 'button' })
							.disabled(!h.props.ready)
							.on('click', StageMapMessage.ClickedReset())
							.children(m.demo_stage_reset({}, options)),
					),
				h.p
					.pipe(css(mono))
					.attr('hidden', h.props.ready ? '' : undefined)
					.children(m.demo_stage_javascript({}, options)),
			);
	},
});

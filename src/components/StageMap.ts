import { UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Schema } from 'effect';

import {
	demo,
	demoButton,
	demoMessage,
	demoRow,
	demoTag,
	mono,
} from '../styles/shared.ts';
import * as styles from './StageMap.styles.ts';

const singers = ['S1', 'S2', 'A1', 'A2', 'T1', 'T2', 'B1', 'B2'];
const startingSeats = ['S1', '', 'A1', '', 'T1', 'B1', '', '', '', '', '', ''];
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
		message: Schema.String,
	}),
	message: StageMapMessage,
}).make({
	init: () => ({
		seats: startingSeats,
		selected: null,
		message: 'Tap a singer, then tap an empty seat.',
	}),
	update: {
		ClickedSinger: ($, { singer }) => {
			const selected = $.model.selected === singer ? null : singer;
			return $.evolve({
				selected,
				message: selected
					? `${selected} selected. Tap an empty seat.`
					: 'Selection cleared.',
			});
		},
		ClickedSeat: ($, { index, row, position }) => {
			const singer = $.model.seats[index];
			if (!singer && !$.model.selected)
				return $.evolve({ message: 'Pick a singer from the tray first.' });
			return $.evolve({
				seats: (seats) =>
					seats.map((value, seat) =>
						seat === index ? (singer ? '' : ($.model.selected ?? '')) : value,
					),
				selected: null,
				message: singer
					? `${singer} returned to the tray.`
					: `${$.model.selected} placed in row ${row}, seat ${position}.`,
			});
		},
		ClickedReset: ($) =>
			$.evolve({
				seats: startingSeats,
				selected: null,
				message: 'Back to the starting arrangement.',
			}),
	},
	view: (h, model) =>
		h.div
			.pipe(css(demo))
			.attr('id', 'stage-map')
			.children(
				h.div
					.pipe(css(demoTag))
					.children(
						h.span('Simplified illustration'),
						h.span('Not the Sheetz editor'),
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
											'aria-label': `Row ${row + 1}, seat ${seat + 1}: ${singer ? `${singer}. Activate to return to the tray` : 'empty'}`,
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
						.children('Audience'),
				),
				h.div
					.pipe(css(styles.tray))
					.attrs({ role: 'group', 'aria-label': 'Unplaced singers' })
					.children(
						singers.map((singer) =>
							h.button
								.key(singer)
								.pipe(css(styles.chip))
								.attrs({
									type: 'button',
									'data-chip': singer,
									'data-voice': singer[0],
									'aria-label': `Singer ${singer}`,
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
							.children('Everyone is placed.'),
					),
				h.div
					.pipe(css(styles.legend))
					.attr('aria-hidden', 'true')
					.children(
						['Soprano', 'Alto', 'Tenor', 'Bass'].map((voice) =>
							h.span.children(
								h.i.pipe(css(styles.dot)).attr('data-voice', voice[0]),
								voice,
							),
						),
					),
				h.div
					.pipe(css(demoRow))
					.children(
						h.p
							.pipe(css(demoMessage))
							.attrs({ id: 'sm-msg', 'aria-live': 'polite' })
							.children(model.message),
						h.button
							.pipe(css(demoButton))
							.attrs({ id: 'sm-reset', type: 'button' })
							.disabled(!h.props.ready)
							.on('click', StageMapMessage.ClickedReset())
							.children('Reset'),
					),
				h.p
					.pipe(css(mono))
					.attr('hidden', h.props.ready ? '' : undefined)
					.children('Enable JavaScript to try the stage-map illustration.'),
			),
});

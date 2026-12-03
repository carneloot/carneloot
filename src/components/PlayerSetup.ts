import { Component, UiSchema } from '@effect/ui';
import { Html, HtmlCommand } from '@effect/ui/html';
import { css } from '@pleat/ui';
import { Schema } from 'effect';

import * as m from '../paraglide/messages.js';
import {
	demo,
	demoMessage,
	demoRow,
	demoTag,
	mono,
	muted,
} from '../styles/shared.ts';
import { I18nProvider } from './I18nProvider.ts';
import * as styles from './PlayerSetup.styles.ts';

const players = ['A', 'B', 'C', 'D'];
const PlayerControl = Html.ref('PlayerControl', 'button');
const PlayerSetupMessage = UiSchema.TaggedEnum({
	ClickedPlayerCount: { count: Schema.Number },
	ClickedMovePlayer: {
		player: Schema.String,
		direction: Schema.Literals([-1, 1]),
	},
});

export const PlayerSetup = Html.component({
	name: 'PlayerSetup',
	props: Schema.Struct({ ready: Schema.Boolean }),
	model: Schema.Struct({ order: Schema.Array(Schema.String) }),
	message: PlayerSetupMessage,
	reads: { provider: I18nProvider },
}).make({
	init: () => ({ order: players }),
	update: {
		ClickedPlayerCount: ($, { count }) =>
			$.evolve({ order: players.slice(0, count) }),
		ClickedMovePlayer: ($, { player, direction }) => {
			const order = [...$.model.order];
			const index = order.indexOf(player);
			const next = index + direction;
			if (next < 0 || next >= order.length) return $.model;
			[order[index], order[next]] = [order[next], order[index]];
			const focusDirection =
				next + direction < 0 || next + direction >= order.length
					? -direction
					: direction;
			return $.evolve({ order }).run(
				HtmlCommand.focus(
					PlayerControl.at(`${player}:${focusDirection}`),
					() => Component.noop,
				),
			);
		},
	},
	view: (h, model) => {
		const options = { locale: h.reads.provider.locale };
		return h.div
			.pipe(css(demo))
			.attr('id', 'player-setup')
			.children(
				h.div
					.pipe(css(demoTag))
					.children(
						h.span(m.demo_illustration({}, options)),
						h.span(m.demo_player_caption({}, options)),
					),
				h.div.pipe(css(demoRow)).children(
					h.span.pipe(css(mono, muted)).children(m.demo_players({}, options)),
					h.div
						.pipe(css(styles.segment))
						.attrs({
							role: 'group',
							'aria-label': m.demo_player_count({}, options),
						})
						.children(
							[2, 3, 4].map((count) =>
								h.button
									.pipe(css(styles.count))
									.attrs({
										type: 'button',
										'data-pn': String(count),
										'aria-pressed':
											count === model.order.length ? 'true' : 'false',
									})
									.disabled(!h.props.ready)
									.on('click', PlayerSetupMessage.ClickedPlayerCount({ count }))
									.children(String(count)),
							),
						),
				),
				h.ol
					.pipe(css(styles.list))
					.attrs({ id: 'pl', 'aria-label': m.demo_turn_order({}, options) })
					.children(
						model.order.map((player, index) =>
							h.li
								.pipe(css(styles.player))
								.key(player)
								.attr('data-pl', player)
								.children(
									h.span.children(m.demo_player({ player }, options)),
									([-1, 1] as const).map((direction) =>
										h.button
											.pipe(css(styles.move))
											.ref(PlayerControl.at(`${player}:${direction}`))
											.attrs({
												type: 'button',
												'data-mv': String(direction),
												'aria-label':
													direction === -1
														? m.demo_player_up({ player }, options)
														: m.demo_player_down({ player }, options),
											})
											.disabled(
												!h.props.ready ||
													index + direction < 0 ||
													index + direction >= model.order.length,
											)
											.on(
												'click',
												PlayerSetupMessage.ClickedMovePlayer({
													player,
													direction,
												}),
											)
											.children(direction === -1 ? '↑' : '↓'),
									),
								),
						),
					),
				h.p
					.pipe(css(demoMessage))
					.attrs({ id: 'pl-msg', 'aria-live': 'polite' })
					.children(
						m.demo_turn_status({ order: model.order.join(', ') }, options),
					),
				h.p
					.pipe(css(mono))
					.attr('hidden', h.props.ready ? '' : undefined)
					.children(m.demo_player_javascript({}, options)),
			);
	},
});

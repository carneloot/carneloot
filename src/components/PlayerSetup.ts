import { Component, UiSchema } from '@effect/ui';
import { Html, HtmlCommand } from '@effect/ui/html';
import { Schema } from 'effect';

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
	view: (h, model) =>
		h.div
			.class('demo')
			.attr('id', 'player-setup')
			.children(
				h.div
					.class('demo-tag mono')
					.children(
						h.span('Simplified illustration'),
						h.span('Modelled on the Mistborn companion’s setup'),
					),
				h.div.class('demo-row').children(
					h.span.class('mono muted').children('Players'),
					h.div
						.class('seg')
						.attrs({ role: 'group', 'aria-label': 'Number of players' })
						.children(
							[2, 3, 4].map((count) =>
								h.button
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
					.class('pl')
					.attrs({ id: 'pl', 'aria-label': 'Turn order' })
					.children(
						model.order.map((player, index) =>
							h.li
								.key(player)
								.attr('data-pl', player)
								.children(
									h.span.children(`Player ${player}`),
									([-1, 1] as const).map((direction) =>
										h.button
											.ref(PlayerControl.at(`${player}:${direction}`))
											.attrs({
												type: 'button',
												'data-mv': String(direction),
												'aria-label': `Move player ${player} ${direction === -1 ? 'up' : 'down'}`,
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
					.class('demo-msg mono')
					.attrs({ id: 'pl-msg', 'aria-live': 'polite' })
					.children(`Turn order: ${model.order.join(', ')}.`),
				h.p
					.class('mono')
					.attr('hidden', h.props.ready ? '' : undefined)
					.children('Enable JavaScript to try the player setup.'),
			),
});

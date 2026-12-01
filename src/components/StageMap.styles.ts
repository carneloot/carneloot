import { Style, When } from '@pleat/core';

import {
	hover,
	ink,
	inset,
	mono,
	monoFont,
	mute,
	narrow,
	surface,
	wash,
} from '../styles/shared.ts';

const voice = Style.empty.pipe(
	Style.when(When.data('voice', 'S'), { '--voice': 'oklch(0.55 0.15 20)' }),
	Style.when(When.data('voice', 'A'), { '--voice': 'oklch(0.52 0.12 65)' }),
	Style.when(When.data('voice', 'T'), { '--voice': 'oklch(0.5 0.1 165)' }),
	Style.when(When.data('voice', 'B'), { '--voice': 'oklch(0.48 0.11 255)' }),
);
export const map = Style.make({
	position: 'relative',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: 6,
	padding: '12px 8px 30px',
	background: inset,
	borderRadius: 8,
}).pipe(Style.when(narrow, { padding: '10px 0 28px', gap: 4 }));
export const row = Style.make({
	display: 'flex',
	justifyContent: 'center',
	gap: 6,
}).pipe(Style.when(narrow, { gap: 4 }));
export const audience = mono.pipe(
	Style.merge(
		Style.make({
			position: 'absolute',
			left: '50%',
			bottom: 4,
			transform: 'translateX(-50%)',
			fontSize: 10,
			color: mute,
			letterSpacing: '0.08em',
			textTransform: 'uppercase',
		}),
	),
);
const circle = voice.pipe(
	Style.merge(
		Style.make({
			width: 44,
			height: 44,
			padding: 0,
			borderRadius: '50%',
			font: `600 11px ${monoFont}`,
			color: 'white',
		}),
	),
);
export const seat = circle.pipe(
	Style.merge(
		Style.make({
			border:
				'1px dashed light-dark(oklch(0.16 0.01 260 / 0.35), oklch(0.55 0.01 260))',
			background: surface,
		}),
	),
	Style.when(hover, { background: wash }),
);
export const occupiedSeat = circle.pipe(
	Style.merge(Style.make({ border: 0, background: 'var(--voice)' })),
);
export const chip = occupiedSeat.pipe(
	Style.when(When.pressed, { outline: `2px solid ${ink}`, outlineOffset: 3 }),
);
export const tray = Style.make({
	display: 'flex',
	flexWrap: 'wrap',
	alignItems: 'center',
	gap: 6,
	minHeight: 44,
});
export const everyonePlaced = mono.pipe(
	Style.merge(Style.make({ color: mute })),
);
export const legend = mono.pipe(
	Style.merge(
		Style.make({
			display: 'flex',
			gap: 12,
			flexWrap: 'wrap',
			color: mute,
			fontSize: 11,
		}),
	),
);
export const dot = voice.pipe(
	Style.merge(
		Style.make({
			display: 'inline-block',
			width: 8,
			height: 8,
			borderRadius: '50%',
			background: 'var(--voice)',
			marginRight: 5,
		}),
	),
);

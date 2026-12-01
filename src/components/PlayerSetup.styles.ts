import { Style, When } from '@pleat/core';

import {
	border,
	hover,
	hoverFill,
	ink,
	inset,
	monoFont,
	mute,
	onInk,
	wash,
} from '../styles/shared.ts';

export const segment = Style.make({
	display: 'inline-flex',
	border: `1px solid ${border}`,
	borderRadius: 99,
	padding: 3,
	gap: 2,
});
export const count = Style.make({
	minWidth: 44,
	minHeight: 44,
	border: 0,
	borderRadius: 99,
	background: 'none',
	font: `600 14px ${monoFont}`,
}).pipe(Style.when(When.pressed, { background: ink, color: onInk }));
export const list = Style.make({
	listStyle: 'none',
	margin: 0,
	padding: 0,
	display: 'grid',
	gap: 6,
	counterReset: 'player',
});
export const player = Style.make({
	display: 'grid',
	gridTemplateColumns: '28px 1fr auto auto',
	alignItems: 'center',
	gap: 6,
	border: `1px solid ${border}`,
	borderRadius: 8,
	padding: '4px 4px 4px 10px',
	counterIncrement: 'player',
}).pipe(
	Style.when(When.before, {
		content: 'counter(player, decimal-leading-zero)',
		font: `11px ${monoFont}`,
		color: mute,
	}),
);
export const move = Style.make({
	width: 44,
	height: 44,
	border: 0,
	borderRadius: 6,
	background: wash,
	fontSize: 15,
}).pipe(
	Style.when(hover, { background: hoverFill }),
	Style.when(When.disabled, {
		color: 'light-dark(oklch(0.7 0.01 260), oklch(0.52 0.01 260))',
		background: inset,
	}),
);

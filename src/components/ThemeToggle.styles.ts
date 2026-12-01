import { Global, Style, When } from '@pleat/core';

import {
	border,
	hover,
	ink,
	mute,
	narrow,
	onInk,
	surface,
	wash,
} from '../styles/shared.ts';

Global.rule('::view-transition-old(root), ::view-transition-new(root)', {
	animation: 'none',
	mixBlendMode: 'normal',
});
Global.rule('::view-transition', { pointerEvents: 'none' });

export const themeSlot = Style.make({
	position: 'relative',
	width: 52,
	height: 52,
	flexShrink: 0,
}).pipe(Style.when(narrow, { gridColumn: '1 / -1', justifySelf: 'end' }));
export const themeToggle = Style.make({
	position: 'absolute',
	top: 0,
	right: 0,
	zIndex: 1,
	display: 'inline-flex',
	justifyContent: 'flex-end',
	width: 52,
	gap: 2,
	padding: 3,
	border: `1px solid ${border}`,
	borderRadius: 99,
	background: surface,
	overflow: 'hidden',
}).pipe(
	Style.when(When.motionSafe, {
		transition: 'width 180ms cubic-bezier(0.25, 1, 0.5, 1)',
	}),
);
export const themeExpanded = Style.make({
	width: 144,
});
export const themeButton = Style.make({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,
	width: 44,
	height: 44,
	padding: 0,
	border: 0,
	borderRadius: '50%',
	background: 'none',
	color: mute,
}).pipe(
	Style.when(When.motionSafe, {
		transition: 'transform 180ms cubic-bezier(0.25, 1, 0.5, 1)',
	}),
	Style.when(When.all(When.data('collapsed'), When.not(When.pressed)), {
		visibility: 'hidden',
	}),
	Style.when(When.all(When.data('collapsed'), When.data('theme', 'light')), {
		transform: 'translateX(92px)',
	}),
	Style.when(When.all(When.data('collapsed'), When.data('theme', 'dark')), {
		transform: 'translateX(46px)',
	}),
	Style.when(When.all(hover, When.not(When.pressed)), {
		background: wash,
		color: ink,
	}),
	Style.when(When.pressed, { background: ink, color: onInk }),
	Style.when(When.focusVisible, { outlineOffset: -2 }),
);
export const themeIcon = Style.make({ width: 18, height: 18 });

import { Global, Style, When } from '@pleat/core';

import { border, hover, hoverFill, mono, mute } from '../styles/shared.ts';

const easeOut = 'cubic-bezier(0.19, 1, 0.22, 1)';
const ring = Global.keyframes('copy-ring', {
	from: { opacity: 0.45, transform: 'scale(1)' },
	to: { opacity: 0, transform: 'scale(1.7)' },
});

export const wrap = Style.make({
	display: 'inline-flex',
	alignItems: 'center',
	gap: 12,
});
export const button = Style.make({
	position: 'relative',
	width: 44,
	height: 44,
	display: 'grid',
	placeItems: 'center',
	padding: 0,
	border: `1px solid ${border}`,
	borderRadius: 99,
	background: 'none',
}).pipe(
	Style.when(When.motionSafe, {
		transition: `background-color 150ms ease, transform 160ms ease-out`,
	}),
	Style.when(hover, { background: hoverFill }),
);
export const pulse = Style.make({
	position: 'absolute',
	inset: -1,
	borderRadius: 99,
	border: '1px solid currentColor',
	opacity: 0,
	pointerEvents: 'none',
});
export const pulsing = Style.make({}).pipe(
	Style.when(When.motionSafe, {
		animation: `${ring} 600ms ${easeOut}`,
	}),
);
// Both icons share one grid cell so they crossfade in place.
const icon = Style.make({
	gridArea: '1 / 1',
	width: 18,
	height: 18,
	fill: 'currentColor',
	transition: 'opacity 150ms ease',
});
export const copyIcon = icon.pipe(
	Style.when(When.motionSafe, {
		transition: `opacity 250ms ease 80ms, transform 300ms ${easeOut} 80ms, filter 300ms ${easeOut} 80ms`,
	}),
);
export const copyIconHidden = Style.make({
	opacity: 0,
	transform: 'scale(0.6)',
	filter: 'blur(3px)',
}).pipe(
	Style.when(When.motionSafe, {
		transition: `opacity 150ms ease, transform 200ms ${easeOut}, filter 200ms ${easeOut}`,
	}),
);
export const checkIcon = icon.pipe(
	Style.merge(
		Style.make({
			opacity: 0,
			transform: 'scale(0.6)',
			filter: 'blur(3px)',
			clipPath: 'inset(0 100% 0 0)',
		}),
	),
	Style.when(When.motionSafe, {
		transition: `opacity 150ms ease, transform 200ms ${easeOut}, filter 200ms ${easeOut}, clip-path 0ms linear 200ms`,
	}),
);
// The check draws from left to right after the copy icon starts leaving.
export const checkIconShown = Style.make({
	opacity: 1,
	transform: 'scale(1)',
	filter: 'blur(0)',
	clipPath: 'inset(0 0 0 0)',
}).pipe(
	Style.when(When.motionSafe, {
		transition: `opacity 200ms ease 60ms, transform 400ms ${easeOut} 60ms, filter 300ms ${easeOut} 60ms, clip-path 350ms ${easeOut} 120ms`,
	}),
);
export const status = mono.pipe(Style.merge(Style.make({ color: mute })));

import { Style } from '@pleat/core';

import { hover, ink, monoFont, mute } from '../styles/shared.ts';

export const group = Style.make({ display: 'flex', gap: 2 });
export const button = Style.make({
	minWidth: 44,
	minHeight: 44,
	padding: '0 6px',
	border: 0,
	background: 'none',
	color: mute,
	font: `400 12px ${monoFont}`,
}).pipe(Style.when(hover, { color: ink }));
export const selected = Style.make({
	color: ink,
	textDecoration: 'underline',
	textUnderlineOffset: 5,
});

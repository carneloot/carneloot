import { Style, When } from '@pleat/core';

import { border, ink, mono, mute } from '../styles/shared.ts';

export const list = Style.make({
	listStyle: 'none',
	margin: 0,
	padding: 0,
	display: 'grid',
});
export const step = Style.make({
	display: 'grid',
	gridTemplateColumns: '20px 1fr',
	gap: 10,
	padding: '8px 0',
	borderBottom: `1px solid ${border}`,
}).pipe(
	Style.when(When.before, {
		content: "''",
		width: 9,
		height: 9,
		marginTop: 6,
		borderRadius: '50%',
		border: '1.5px solid currentColor',
	}),
	Style.when(When.all(When.before, When.motionSafe), {
		transition: 'background-color 200ms ease-out, border-color 200ms ease-out',
	}),
);
export const completed = Style.empty.pipe(
	Style.when(When.before, {
		background: 'oklch(0.52 0.12 280)',
		borderColor: 'oklch(0.52 0.12 280)',
	}),
);
export const label = Style.make({
	color: mute,
	fontWeight: 600,
	display: 'block',
}).pipe(Style.when(When.motionSafe, { transition: 'color 200ms ease-out' }));
export const completedLabel = Style.make({ color: ink });
export const technology = mono.pipe(
	Style.merge(Style.make({ color: mute, fontSize: 11 })),
);

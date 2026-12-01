import { Style, Var } from '@pleat/core';

import { ink, mono, mute } from '../styles/shared.ts';

export const tint = Var.string('og-row-tint');

export const card = Style.make({
	width: 1200,
	height: 630,
	padding: '52px 64px 56px',
	display: 'flex',
	flexDirection: 'column',
});
export const header = mono.pipe(
	Style.merge(
		Style.make({
			display: 'flex',
			justifyContent: 'space-between',
			fontSize: 20,
			color: mute,
		}),
	),
);
export const brand = Style.make({ fontWeight: 600, color: ink });
export const title = Style.make({
	marginTop: 28,
	fontSize: 52,
	lineHeight: 1.1,
	letterSpacing: '-0.03em',
	fontWeight: 500,
	maxWidth: '24ch',
});
export const list = Style.make({
	listStyle: 'none',
	padding: 0,
	marginTop: 'auto',
	borderTop: `3px solid ${ink}`,
});
export const row = Style.make({
	display: 'grid',
	gridTemplateColumns: '64px minmax(0, 1fr) auto',
	alignItems: 'center',
	padding: '4px 16px 8px 12px',
	borderBottom: '1.5px solid oklch(0.16 0.01 260 / 0.85)',
	background: tint,
});
export const number = mono.pipe(Style.merge(Style.make({ fontSize: 18 })));
export const name = Style.make({
	fontSize: 54,
	fontWeight: 600,
	letterSpacing: '-0.058em',
	lineHeight: 1.12,
});
export const metadata = mono.pipe(
	Style.merge(
		Style.make({
			fontSize: 16,
			lineHeight: 1.35,
			textAlign: 'right',
			color: 'oklch(0.35 0.01 260)',
		}),
	),
);
export const metadataLine = Style.make({ display: 'block' });

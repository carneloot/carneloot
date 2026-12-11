import { Style, When } from '@pleat/core';

import {
	border,
	hover,
	ink,
	inkHover,
	mono,
	monoFont,
	mute,
	narrow,
	onInk,
} from '../styles/shared.ts';

export const page = Style.make({
	minHeight: '100vh',
	padding: '24px 5% 64px',
}).pipe(Style.when(narrow, { padding: '20px 20px 56px' }));
export const skipLink = Style.make({
	position: 'absolute',
	left: 20,
	top: 0,
	zIndex: 50,
	padding: '12px 18px',
	transform: 'translateY(-100%)',
	background: ink,
	color: onInk,
}).pipe(Style.when(When.focus, { transform: 'translateY(0)' }));
export const topnav = Style.make({
	maxWidth: 1200,
	margin: '0 auto',
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	gap: 16,
}).pipe(Style.when(narrow, { alignItems: 'start' }));
export const nav = Style.make({
	display: 'flex',
	gap: 22,
	alignItems: 'center',
}).pipe(
	Style.when(narrow, {
		display: 'grid',
		gridTemplateColumns: 'repeat(3, auto)',
		gap: '8px 12px',
	}),
);
export const navLink = Style.make({
	minHeight: 44,
	display: 'inline-flex',
	alignItems: 'center',
	textDecorationColor: 'color-mix(in oklch, currentColor 35%, transparent)',
	textUnderlineOffset: 5,
	fontSize: 15,
}).pipe(Style.when(hover, { textDecorationColor: 'currentColor' }));
export const brand = Style.make({
	font: `600 14px ${monoFont}`,
	textDecoration: 'none',
	minHeight: 44,
	display: 'inline-flex',
	alignItems: 'center',
});
export const lead = Style.make({
	maxWidth: 1200,
	margin: '44px auto 0',
	display: 'grid',
	gridTemplateColumns: '1fr auto',
	gap: 24,
	alignItems: 'end',
}).pipe(Style.when(narrow, { gridTemplateColumns: '1fr', marginTop: 28 }));
export const title = Style.make({
	fontSize: 'clamp(26px, 3vw, 40px)',
	lineHeight: 1.15,
	letterSpacing: '-0.03em',
	fontWeight: 500,
	maxWidth: '32ch',
});
export const location = mono.pipe(
	Style.merge(Style.make({ textAlign: 'right', color: mute })),
	Style.when(narrow, { textAlign: 'left' }),
);
export const section = mono.pipe(
	Style.merge(
		Style.make({
			maxWidth: 1200,
			margin: '40px auto 0',
			display: 'flex',
			justifyContent: 'space-between',
			gap: 16,
			color: mute,
			padding: '0 10px 8px',
		}),
	),
	Style.when(narrow, { padding: '0 4px 8px', marginTop: 32, fontSize: 11 }),
);
export const sectionTitle = Style.make({ font: 'inherit' });
export const list = Style.make({
	listStyle: 'none',
	margin: '0 auto',
	padding: 0,
	maxWidth: 1200,
	borderTop: '2px solid currentColor',
});
export const contact = Style.make({
	maxWidth: 1200,
	margin: '0 auto',
	padding: '24px 10px 28px',
	borderTop: '2px solid currentColor',
	borderBottom: `1px solid ${border}`,
	display: 'grid',
	gap: 14,
}).pipe(Style.when(narrow, { padding: '20px 4px 24px' }));
export const contactText = Style.make({ color: mute, maxWidth: '52ch' });
export const contactRow = Style.make({
	display: 'flex',
	alignItems: 'center',
	gap: '8px 20px',
	flexWrap: 'wrap',
});
export const email = Style.make({
	fontSize: 'clamp(22px, 2.4vw, 32px)',
	lineHeight: 1.2,
	letterSpacing: '-0.02em',
	fontWeight: 500,
	overflowWrap: 'anywhere',
	textDecorationColor: 'color-mix(in oklch, currentColor 35%, transparent)',
	textDecorationThickness: 1,
	textUnderlineOffset: 6,
}).pipe(Style.when(hover, { textDecorationColor: 'currentColor' }));
export const footer = mono.pipe(
	Style.merge(
		Style.make({
			maxWidth: 1200,
			margin: '22px auto 0',
			display: 'flex',
			justifyContent: 'space-between',
			alignItems: 'center',
			gap: 16,
			color: mute,
		}),
	),
	Style.when(narrow, { flexDirection: 'column', alignItems: 'start', gap: 0 }),
);
export const footerControls = Style.make({
	display: 'flex',
	alignItems: 'center',
	gap: 16,
	flexWrap: 'wrap',
}).pipe(Style.when(narrow, { gap: 8 }));
export const socials = Style.make({
	listStyle: 'none',
	padding: 0,
	display: 'flex',
	// Pull the 44px hit areas out so the 18px icons line up with the page edge.
	marginRight: -13,
}).pipe(Style.when(narrow, { marginRight: 0, marginLeft: -13 }));
export const socialLink = Style.make({
	width: 44,
	height: 44,
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: 99,
	color: mute,
}).pipe(
	Style.when(When.motionSafe, { transition: 'color 150ms ease-out' }),
	Style.when(hover, { color: ink }),
	Style.when(When.focusVisible, { outlineOffset: -2 }),
);
export const socialIcon = Style.make({
	width: 18,
	height: 18,
	fill: 'currentColor',
});
export const dialog = Style.make({
	padding: 0,
	border: 0,
	borderRadius: 14,
	maxWidth: 540,
	maxHeight: 'calc(100dvh - 32px)',
	width: 'calc(100% - 32px)',
	background: 'light-dark(oklch(0.99 0 0), oklch(0.25 0.01 260))',
	color: ink,
	boxShadow: '0 24px 80px oklch(0.1 0.01 260 / 0.3)',
}).pipe(
	Style.when(When.backdrop, { background: 'oklch(0.15 0.01 260 / 0.55)' }),
);
export const dialogBody = Style.make({ padding: 26 });
export const dialogHead = Style.make({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
});
export const close = Style.make({
	width: 44,
	height: 44,
	border: `1px solid ${border}`,
	background: 'none',
	borderRadius: '50%',
	fontSize: 22,
});
export const aboutTitle = Style.make({
	fontSize: 34,
	letterSpacing: '-0.04em',
	lineHeight: 1.05,
	marginTop: 14,
	fontWeight: 600,
});
export const aboutText = Style.make({ marginTop: 12, lineHeight: 1.6 });
export const aboutLink = Style.make({
	display: 'inline-flex',
	alignItems: 'center',
	minHeight: 44,
	marginTop: 18,
	padding: '0 18px',
	borderRadius: 99,
	background: ink,
	color: onInk,
	textDecoration: 'none',
}).pipe(Style.when(hover, { background: inkHover }));

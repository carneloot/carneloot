import { Global, Style, Var, When } from '@pleat/core';

import {
	border,
	ease,
	hover,
	ink,
	inkHover,
	mono,
	monoFont,
	mute,
	narrow,
	onInk,
	sans,
} from '../styles/shared.ts';

const disclosure = When.marker('capability-disclosure');
const heading = When.marker('capability-heading');
const opened = When.within(disclosure, When.open);
const hovered = When.all(
	When.within(heading, When.hover),
	When.media('(hover: hover) and (pointer: fine)'),
);
export const tint = Var.string('row-tint');
export const accent = Var.string('row-accent');
export const hintTransform = Var.string('hint-transform');

Global.keyframes('level', {
	from: { transform: 'scaleY(0.18)' },
	to: { transform: 'scaleY(1)' },
});

export const row = Style.make({
	borderBottom:
		'1px solid light-dark(oklch(0.16 0.01 260 / 0.85), oklch(0.55 0.01 260))',
	scrollMarginTop: 16,
}).pipe(Style.merge(Style.mark(disclosure)));
export const head = Style.make({
	position: 'relative',
	isolation: 'isolate',
	width: '100%',
	display: 'grid',
	gridTemplateColumns: '56px minmax(0, 1fr) 260px 36px',
	alignItems: 'center',
	gap: 16,
	padding: '8px 10px',
	textAlign: 'left',
	listStyle: 'none',
	cursor: 'pointer',
}).pipe(
	Style.merge(Style.mark(heading)),
	Style.when(When.pseudoElement('::-webkit-details-marker'), {
		display: 'none',
	}),
	Style.when(When.before, {
		content: "''",
		position: 'absolute',
		inset: 0,
		background: `light-dark(${tint}, color-mix(in oklch, ${tint} 16%, oklch(0.18 0.01 260)))`,
		transform: 'scaleX(0)',
		transformOrigin: 'left',
		zIndex: -1,
	}),
	Style.when(When.all(When.before, When.motionSafe), {
		transition: `transform 300ms ${ease}`,
	}),
	Style.when(When.all(When.before, opened), { transform: 'scaleX(1)' }),
	Style.when(When.all(When.before, hover), { transform: 'scaleX(1)' }),
	Style.when(When.focusVisible, { outlineOffset: -2 }),
	Style.when(narrow, {
		gridTemplateColumns: '28px minmax(0, 1fr) 22px',
		gap: '4px 10px',
		padding: '10px 4px',
	}),
);
export const number = mono.pipe(
	Style.when(narrow, { alignSelf: 'start', paddingTop: 8 }),
);
export const name = Style.make({
	fontSize: 'clamp(34px, 5vw, 64px)',
	fontWeight: 600,
	letterSpacing: '-0.058em',
	lineHeight: 1.02,
}).pipe(
	Style.when(When.motionSafe, { transition: `transform 300ms ${ease}` }),
	Style.when(When.all(hovered, When.motionSafe), {
		transform: 'translateX(12px)',
	}),
	Style.when(narrow, { fontSize: 34 }),
);
export const flagshipName = name.pipe(
	Style.merge(Style.make({ fontSize: 'clamp(52px, 9vw, 128px)' })),
	Style.when(narrow, { fontSize: 52 }),
);
export const subtitle = Style.make({
	display: 'block',
	font: `400 15px/1.4 ${sans}`,
	letterSpacing: 0,
	color: mute,
	marginTop: 2,
}).pipe(Style.when(narrow, { fontSize: 14 }));
export const metadata = mono.pipe(
	Style.merge(
		Style.make({
			color: 'light-dark(oklch(0.35 0.01 260), oklch(0.8 0.01 260))',
		}),
	),
	Style.when(narrow, { gridColumn: '2', gridRow: '2', fontSize: 11 }),
);
export const metadataLine = Style.make({ display: 'block' });
export const meter = Style.make({
	display: 'flex',
	gap: 3,
	alignItems: 'flex-end',
	height: 22,
	justifySelf: 'end',
}).pipe(Style.when(narrow, { gridColumn: '3', gridRow: '1' }));
export const bar = Style.make({
	width: 3,
	height: '100%',
	transform: 'scaleY(0.3)',
	transformOrigin: 'bottom',
	background: 'currentColor',
	opacity: 0.3,
}).pipe(
	Style.when(opened, { opacity: 1 }),
	Style.when(hovered, { opacity: 1 }),
	Style.when(When.all(opened, When.motionSafe), {
		animationName: 'level',
		animationDuration: '820ms',
		animationTimingFunction: 'ease-in-out',
		animationIterationCount: 2,
		animationDirection: 'alternate',
	}),
	Style.when(When.all(hovered, When.motionSafe), {
		animationName: 'level',
		animationDuration: '820ms',
		animationTimingFunction: 'ease-in-out',
		animationIterationCount: 2,
		animationDirection: 'alternate',
	}),
	// Use longhands throughout: the animation shorthand would reset these staggered delays.
	Style.when(When.pseudo(':nth-child(2)'), { animationDelay: '-300ms' }),
	Style.when(When.pseudo(':nth-child(3)'), { animationDelay: '-560ms' }),
	Style.when(When.pseudo(':nth-child(4)'), { animationDelay: '-140ms' }),
);
export const body = Style.make({
	display: 'grid',
	gridTemplateColumns: '56px minmax(0, 1fr) minmax(0, 1.1fr) 36px',
	gap: '16px 40px',
	alignItems: 'start',
	padding: '14px 10px 32px',
}).pipe(
	Style.when(narrow, {
		gridTemplateColumns: '28px minmax(0, 1fr)',
		gap: '14px 10px',
		padding: '6px 4px 26px',
	}),
);
export const text = Style.make({
	gridColumn: '2',
	display: 'grid',
	gap: 14,
	alignContent: 'start',
});
export const description = Style.make({
	fontSize: 17,
	lineHeight: 1.55,
	maxWidth: '52ch',
}).pipe(Style.when(narrow, { fontSize: 16 }));
export const figure = Style.make({
	gridColumn: '3',
	display: 'grid',
	gap: 12,
	minWidth: 0,
}).pipe(Style.when(narrow, { gridColumn: '2' }));
export const built = mono.pipe(
	Style.merge(
		Style.make({
			fontSize: 12.5,
			lineHeight: 1.6,
			maxWidth: '52ch',
			color: 'light-dark(oklch(0.32 0.01 260), oklch(0.8 0.01 260))',
		}),
	),
);
export const builtLabel = Style.make({
	fontWeight: 600,
	color: mute,
	marginRight: 6,
});
export const links = Style.make({
	listStyle: 'none',
	padding: 0,
	borderTop: `1px solid ${border}`,
});
export const linkRow = Style.make({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	gap: '0 12px',
	flexWrap: 'wrap',
	borderBottom: `1px solid ${border}`,
});
export const linkName = Style.make({
	fontWeight: 600,
	minHeight: 44,
	display: 'inline-flex',
	alignItems: 'center',
	textDecorationColor: 'color-mix(in oklch, currentColor 30%, transparent)',
}).pipe(Style.when(hover, { textDecorationColor: 'currentColor' }));
export const linkStatus = mono.pipe(
	Style.merge(Style.make({ color: mute, fontSize: 11 })),
);
export const cta = Style.make({
	justifySelf: 'start',
	display: 'inline-flex',
	alignItems: 'center',
	minHeight: 44,
	padding: '0 18px',
	borderRadius: 99,
	background: ink,
	color: onInk,
	textDecoration: 'none',
	fontSize: 14,
}).pipe(Style.when(hover, { background: inkHover }));
export const hint = Style.make({
	position: 'fixed',
	left: 0,
	top: 0,
	zIndex: 30,
	width: 230,
	minHeight: 120,
	borderRadius: 10,
	background: accent,
	color: 'white',
	padding: 14,
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-between',
	gap: 16,
	pointerEvents: 'none',
	opacity: 0,
	transition: 'opacity 180ms ease-out',
	boxShadow: '0 18px 40px oklch(0.1 0.01 260 / 0.25)',
	transform: hintTransform,
}).pipe(Style.when(When.reducedMotion, { display: 'none' }));
export const visibleHint = Style.make({ opacity: 1 });
export const hintTitle = Style.make({ font: `600 13px ${monoFont}` });
export const shot = Style.make({ margin: 0, display: 'grid', gap: 6 });
export const image = Style.make({
	display: 'block',
	width: '100%',
	height: 'auto',
	borderRadius: 8,
	border: `1px solid ${border}`,
});
export const caption = mono.pipe(
	Style.merge(Style.make({ color: mute, fontSize: 11 })),
);
export const code = Style.make({
	margin: 0,
	background: 'oklch(0.19 0.012 260)',
	color: 'oklch(0.93 0.005 250)',
	borderRadius: 10,
	padding: '16px 18px',
	font: `12.5px/1.65 ${monoFont}`,
	overflowX: 'auto',
	whiteSpace: 'pre',
}).pipe(Style.when(narrow, { fontSize: 11.5, padding: 14 }));
export const codeText = Style.make({ font: 'inherit' });
export const comment = Style.make({ color: 'oklch(0.7 0.015 260)' });
export const string = Style.make({ color: 'oklch(0.82 0.09 150)' });
export const keyword = Style.make({ color: 'oklch(0.8 0.1 70)' });

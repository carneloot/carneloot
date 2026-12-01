import { Global, Style, When } from '@pleat/core';

export const sans = "'DM Sans', Arial, sans-serif";
export const monoFont = "'JetBrains Mono', monospace";
export const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
export const ink = 'light-dark(oklch(0.16 0.01 260), oklch(0.93 0.005 260))';
export const mute = 'light-dark(oklch(0.45 0.01 260), oklch(0.74 0.01 260))';
export const border =
	'light-dark(oklch(0.16 0.01 260 / 0.18), oklch(0.39 0.01 260))';
export const surface = 'light-dark(white, oklch(0.23 0.01 260))';
export const inset = 'light-dark(oklch(0.975 0.003 250), oklch(0.19 0.01 260))';
export const wash = 'light-dark(oklch(0.95 0.004 250), oklch(0.29 0.01 260))';
export const hoverFill =
	'light-dark(oklch(0.9 0.006 250), oklch(0.35 0.01 260))';
export const onInk = 'light-dark(white, oklch(0.19 0.01 260))';
export const inkHover =
	'light-dark(oklch(0.28 0.01 260), oklch(0.83 0.01 260))';
export const narrow = When.maxWidth('760px');
export const hover = When.all(
	When.media('(hover: hover) and (pointer: fine)'),
	When.hover,
);

Global.fontFace({
	fontFamily: 'DM Sans',
	fontStyle: 'normal',
	fontWeight: '400 700',
	fontDisplay: 'swap',
	src: 'url("/fonts/dm-sans.woff2") format("woff2")',
});
Global.fontFace({
	fontFamily: 'JetBrains Mono',
	fontStyle: 'normal',
	fontWeight: '400 800',
	fontDisplay: 'swap',
	src: 'url("/fonts/jetbrains-mono.woff2") format("woff2")',
});
Global.rule('*', { boxSizing: 'border-box' });
Global.rule('html', {
	WebkitTapHighlightColor: 'transparent',
	colorScheme: 'light dark',
});
Global.rule('body', {
	margin: 0,
	font: `16px/1.5 ${sans}`,
	WebkitFontSmoothing: 'antialiased',
	background: 'light-dark(oklch(0.985 0.002 250), oklch(0.18 0.01 260))',
	color: ink,
});
Global.rule('h1, h2, h3, p, ul', { margin: 0 });
Global.rule('h1, h2, h3', { textWrap: 'balance' });
Global.rule('p', { textWrap: 'pretty' });
Global.rule('button, summary, a', { touchAction: 'manipulation' });
Global.rule('button', { font: 'inherit', color: 'inherit', cursor: 'pointer' });
Global.rule('button:disabled', { cursor: 'default' });
Global.rule(
	'button',
	{ transition: 'transform 160ms ease-out' },
	{ when: When.motionSafe },
);
Global.rule(
	'button:active:not(:disabled)',
	{ transform: 'scale(0.97)' },
	{
		when: When.motionSafe,
	},
);
Global.rule('a', { color: 'inherit', textUnderlineOffset: 4 });
Global.rule(
	'button:focus-visible, summary:focus-visible, a:focus-visible, pre:focus-visible',
	// Ink, not currentColor: white-text buttons would otherwise draw a white ring on the light page.
	{ outline: `2px solid ${ink}`, outlineOffset: 3 },
);

export const mono = Style.make({
	fontFamily: monoFont,
	fontSize: 12,
	fontWeight: 400,
	letterSpacing: '0.01em',
	lineHeight: 1.5,
});
export const muted = Style.make({ color: mute });
export const demo = Style.make({
	border: `1px solid ${border}`,
	borderRadius: 12,
	background: surface,
	padding: 14,
	display: 'grid',
	gap: 12,
}).pipe(Style.when(narrow, { padding: 10 }));
export const demoTag = mono.pipe(
	Style.merge(
		Style.make({
			display: 'flex',
			justifyContent: 'space-between',
			gap: 10,
			flexWrap: 'wrap',
			color: mute,
			fontSize: 11,
			borderBottom: `1px dashed ${border}`,
			paddingBottom: 8,
		}),
	),
);
export const demoRow = Style.make({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 10,
	flexWrap: 'wrap',
});
export const demoButton = Style.make({
	minHeight: 44,
	padding: '0 16px',
	borderRadius: 99,
	border: `1px solid ${border}`,
	background: 'none',
	fontSize: 14,
}).pipe(Style.when(hover, { background: wash }));
export const solidButton = demoButton.pipe(
	Style.merge(Style.make({ background: ink, color: onInk, borderColor: ink })),
	Style.when(hover, { background: inkHover }),
);
export const demoMessage = mono.pipe(
	Style.merge(
		Style.make({
			color: 'light-dark(oklch(0.35 0.01 260), oklch(0.8 0.01 260))',
			minHeight: '1.5em',
		}),
	),
);

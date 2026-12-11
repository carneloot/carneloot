// @vitest-environment jsdom
import { Clipboard } from '@effect/platform-browser';
import { BrowserHost, HtmlHydrate, HtmlServer } from '@effect/ui/html';
import { ssr } from '@effect/ui/html/testing';
import { TestHost } from '@effect/ui/testing';
import { expect, it } from '@effect/vitest';
import { Sheet } from '@pleat/core';
import { withPleat } from '@pleat/ui/server';
import { Effect, Layer } from 'effect';
import { TestClock } from 'effect/testing';
import { afterEach, beforeEach, vi } from 'vitest';

import { HomePage } from '../src/pages/HomePage.ts';

beforeEach(() => {
	Sheet.unmount();
	document.adoptedStyleSheets = [];
	document.head.innerHTML = '';
	document.body.innerHTML = '';
	document.documentElement.removeAttribute('data-theme');
	document.documentElement.style.colorScheme = '';
	localStorage.clear();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

it.layer(Layer.merge(TestHost.layer(), Clipboard.layer))(
	'Server rendering',
	(it) => {
		it.effect(
			'renders each locale without leaking it into another render',
			() =>
				Effect.gen(function* () {
					const portuguese = yield* HtmlServer.renderToHtml(
						HomePage,
						{ initialLocale: 'pt-BR' },
						{ budget: 0 },
					);
					const english = yield* HtmlServer.renderToHtml(
						HomePage,
						{},
						{ budget: 0 },
					);
					expect(portuguese.html).toContain('Sou o Matheus.');
					expect(portuguese.html).toContain('Aberto a todos');
					expect(portuguese.html).toContain('Cantor S2');
					expect(portuguese.html).toContain('Ative o JavaScript');
					expect(portuguese.head).toContain('pt_BR');
					expect(english.html).toContain('I’m Matheus.');
					expect(english.html).not.toContain('Sou o Matheus.');
				}),
		);

		for (const [saved, languages, locale, blocked] of [
			['pt-BR', ['en-US'], 'pt-BR', false],
			['en', ['pt-BR'], 'en', false],
			[null, ['fr-FR', 'pt-BR', 'en-US'], 'pt-BR', false],
			[null, ['en-GB', 'pt-BR'], 'en', false],
			[null, ['pt'], 'pt-BR', false],
			[null, ['PT-pt', 'en'], 'pt-BR', false],
			['unsupported', ['pt-BR'], 'pt-BR', false],
			[null, ['fr-FR', 'de-DE'], 'en', false],
			[null, ['pt-BR'], 'pt-BR', true],
		] as const) {
			it.effect(
				`hydrates before resolving locale: saved ${saved}, browser ${languages.join(',')}, blocked storage ${blocked}`,
				() =>
					Effect.gen(function* () {
						vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
						if (saved !== null) localStorage.setItem('locale', saved);
						if (blocked)
							vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
								throw new DOMException('Storage blocked', 'SecurityError');
							});
						const rendered = yield* HtmlServer.renderToHtml(
							HomePage,
							{},
							{ budget: 0 },
						);
						document.body.innerHTML = rendered.html;
						const heading = document.querySelector('h1');
						expect(heading?.textContent).toContain('I’m Matheus.');
						const root = yield* HtmlHydrate.hydrateEffect(
							HomePage,
							{},
							document.body,
							rendered.state,
						).pipe(Effect.provide(BrowserHost.layer()));
						yield* TestHost.settle;
						yield* root.adopted;
						expect(document.querySelector('h1')).toBe(heading);
						expect(heading?.textContent).toContain(
							locale === 'pt-BR' ? 'Sou o Matheus.' : 'I’m Matheus.',
						);
						expect(document.documentElement.lang).toBe(locale);
						const description = document.querySelector(
							'meta[name="description"]',
						);
						expect(description?.getAttribute('content')).toContain(
							locale === 'pt-BR' ? 'Sou o Matheus,' : 'I’m Matheus,',
						);
						const english = document.querySelector('[data-locale="en"]');
						if (!(english instanceof HTMLButtonElement))
							throw new Error('Missing English button');
						english.click();
						yield* TestHost.settle;
						if (!blocked) expect(localStorage.getItem('locale')).toBe('en');
						expect(heading?.textContent).toContain('I’m Matheus.');
						expect(document.documentElement.lang).toBe('en');
						expect(english.getAttribute('aria-pressed')).toBe('true');
					}),
			);
		}

		it.effect(
			'keeps hover cards dismissed when a queued move follows a leave',
			() =>
				Effect.gen(function* () {
					vi.stubGlobal('matchMedia', (query: string) => ({
						matches:
							query ===
							'(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
						addEventListener: () => {},
						removeEventListener: () => {},
					}));
					const rendered = yield* HtmlServer.renderToHtml(
						HomePage,
						{},
						{ budget: 0 },
					);
					document.head.innerHTML = withPleat((page) => page.head)(rendered);
					document.body.innerHTML = rendered.html;
					const root = yield* HtmlHydrate.hydrateEffect(
						HomePage,
						{},
						document.body,
						rendered.state,
					).pipe(Effect.provide(BrowserHost.layer()));
					yield* TestHost.settle;
					yield* root.adopted;
					const heading = document.querySelector('#sheetz summary');
					const card = document.querySelector('#sheetz')?.nextElementSibling;
					if (!heading || !card) throw new Error('Missing row or hover card');
					heading.dispatchEvent(new PointerEvent('pointerenter'));
					heading.dispatchEvent(
						new PointerEvent('pointermove', { bubbles: true }),
					);
					yield* Effect.promise(
						() =>
							new Promise<void>((resolve) =>
								requestAnimationFrame(() => resolve()),
							),
					);
					yield* TestHost.settle;
					expect(getComputedStyle(card).opacity).toBe('1');
					// Both events occur before the host delivers its frame-coalesced move.
					heading.dispatchEvent(
						new PointerEvent('pointermove', { bubbles: true }),
					);
					heading.dispatchEvent(new PointerEvent('pointerleave'));
					yield* Effect.promise(
						() =>
							new Promise<void>((resolve) =>
								requestAnimationFrame(() => resolve()),
							),
					);
					yield* TestHost.settle;
					expect(getComputedStyle(card).opacity).toBe('0');
				}),
		);

		it.effect(
			'restores the saved theme control and persists theme changes after hydration',
			() =>
				Effect.gen(function* () {
					const rendered = yield* HtmlServer.renderToHtml(
						HomePage,
						{},
						{ budget: 0 },
					);
					document.body.innerHTML = rendered.html;
					// The head bootstrap applies the saved preference before hydration.
					document.documentElement.dataset.theme = 'dark';
					document.documentElement.style.colorScheme = 'dark';
					localStorage.setItem('theme', 'dark');
					const root = yield* HtmlHydrate.hydrateEffect(
						HomePage,
						{},
						document.body,
						rendered.state,
					).pipe(Effect.provide(BrowserHost.layer()));
					yield* TestHost.settle;
					yield* root.adopted;
					const group = document.querySelector('[aria-label="Color theme"]');
					expect(group?.querySelectorAll('button')).toHaveLength(3);
					expect(
						group
							?.querySelector('[aria-pressed="true"]')
							?.getAttribute('aria-label'),
					).toBe('Dark theme');
					expect(
						group?.querySelectorAll('button[aria-hidden="true"]'),
					).toHaveLength(2);
					for (const [theme, label, scheme] of [
						['light', 'Light theme', 'light'],
						['system', 'System theme', 'light dark'],
						['dark', 'Dark theme', 'dark'],
					]) {
						const trigger = group?.querySelector('[aria-pressed="true"]');
						if (!(trigger instanceof HTMLButtonElement))
							throw new Error('Missing theme trigger');
						trigger.click();
						yield* TestHost.settle;
						expect(trigger.getAttribute('aria-expanded')).toBe('true');
						expect(
							group?.querySelectorAll('button[aria-hidden="true"]'),
						).toHaveLength(0);
						const button = group?.querySelector(`[aria-label="${label}"]`);
						if (!(button instanceof HTMLButtonElement))
							throw new Error('Missing theme button');
						expect(button.disabled).toBe(false);
						// JSDOM has no View Transitions API; pointer selection must still work.
						button.dispatchEvent(
							new MouseEvent('click', {
								bubbles: true,
								detail: 1,
								clientX: 137,
								clientY: 80,
							}),
						);
						yield* TestHost.settle;
						expect(document.documentElement.style.colorScheme).toBe(scheme);
						expect(localStorage.getItem('theme')).toBe(theme);
						expect(button.getAttribute('aria-pressed')).toBe('true');
						expect(button.getAttribute('aria-expanded')).toBe('false');
						expect(document.activeElement).toBe(button);
						expect(group?.querySelectorAll('[tabindex="-1"]')).toHaveLength(2);
						expect(
							group?.querySelectorAll('[aria-pressed="true"]'),
						).toHaveLength(1);
					}
					const trigger = group?.querySelector('[aria-pressed="true"]');
					if (!(trigger instanceof HTMLButtonElement))
						throw new Error('Missing theme trigger');
					trigger.click();
					yield* TestHost.settle;
					document.dispatchEvent(
						new KeyboardEvent('keydown', { key: 'Escape' }),
					);
					yield* TestHost.settle;
					expect(trigger.getAttribute('aria-expanded')).toBe('false');
					expect(document.activeElement).toBe(trigger);
					trigger.click();
					yield* TestHost.settle;
					document.body.click();
					yield* TestHost.settle;
					expect(trigger.getAttribute('aria-expanded')).toBe('false');
				}),
		);

		it.effect(
			'ships readable content and disabled demos, then adopts the page during hydration',
			() =>
				Effect.gen(function* () {
					const result = yield* ssr(HomePage, {});
					expect(result.html).toContain('Open to everyone');
					expect(result.html).not.toMatch(/invite.only|limited early access/i);
					expect(result.html).toContain(
						'Enable JavaScript to try the stage-map illustration.',
					);
					expect(result.html).toContain('Hi, I’m Matheus.');
					expect(result.html).toContain('https://usesheetz.com');
					const serverPage = document.createElement('div');
					serverPage.innerHTML = result.html;
					expect(
						serverPage
							.querySelector('#stage-map button')
							?.hasAttribute('disabled'),
					).toBe(true);
					expect(result.adopted).toContain('/HomePage');
					expect(
						result.container
							.querySelector('#stage-map button')
							?.hasAttribute('disabled'),
					).toBe(false);
				}),
		);

		it.effect(
			'reuses server CSS and nodes, then styles a reminder after hydration',
			() =>
				Effect.gen(function* () {
					const rendered = yield* HtmlServer.renderToHtml(
						HomePage,
						{},
						{ budget: 0 },
					);
					const html = withPleat(
						(page) =>
							`<html><head>${page.head}</head><body><div id="root">${page.html}</div></body></html>`,
					)(rendered);
					const parsed = new DOMParser().parseFromString(html, 'text/html');
					Sheet.unmount();
					document.adoptedStyleSheets = [];
					document.head.innerHTML = parsed.head.innerHTML;
					document.body.innerHTML = parsed.body.innerHTML;
					const container = document.getElementById('root');
					const style = document.querySelector('style[data-pleat]');
					if (!container || !(style instanceof HTMLStyleElement))
						throw new Error('Missing prerendered page or CSS');
					const heading = container.querySelector('h1');
					const sheet = style.sheet;
					expect(style.textContent).toContain('@layer');
					expect(style.textContent).toContain('@font-face');
					const root = yield* HtmlHydrate.hydrateEffect(
						HomePage,
						{},
						container,
						rendered.state,
					).pipe(Effect.provide(BrowserHost.layer()));
					yield* TestHost.settle;
					yield* root.adopted;
					expect(container.querySelector('h1')).toBe(heading);
					expect(document.querySelector('style[data-pleat]')).toBe(style);
					expect(style.sheet).toBe(sheet);
					expect(document.adoptedStyleSheets).toHaveLength(0);
					const row = container.querySelector('#bots');
					if (!(row instanceof HTMLDetailsElement))
						throw new Error('Missing bots row');
					row.open = true;
					row.dispatchEvent(new Event('toggle'));
					yield* TestHost.settle;
					const rules = () =>
						[...(sheet?.cssRules ?? [])].map((rule) => rule.cssText).join('');
					expect(rules()).not.toContain('background: oklch(0.52 0.12 280)');
					const button = container.querySelector('#flow-go');
					if (!(button instanceof HTMLButtonElement))
						throw new Error('Missing reminder button');
					button.click();
					yield* TestHost.settle;
					yield* TestClock.adjust('2 seconds');
					yield* TestHost.settle;
					expect(container.querySelector('#flow-msg')?.textContent).toBe(
						'Done: carers notified.',
					);
					expect(rules()).toContain('background: oklch(0.52 0.12 280)');
					expect(document.querySelectorAll('style[data-pleat]')).toHaveLength(
						1,
					);
					expect(style.sheet).toBe(sheet);
				}),
		);
	},
);

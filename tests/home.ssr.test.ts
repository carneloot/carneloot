// @vitest-environment jsdom
import { BrowserHost, HtmlHydrate, HtmlServer } from '@effect/ui/html';
import { ssr } from '@effect/ui/html/testing';
import { TestHost } from '@effect/ui/testing';
import { expect, it } from '@effect/vitest';
import { Sheet } from '@pleat/core';
import { withPleat } from '@pleat/ui/server';
import { Effect } from 'effect';
import { TestClock } from 'effect/testing';
import { beforeEach } from 'vitest';

import { HomePage } from '../src/pages/HomePage.ts';

beforeEach(() => {
	Sheet.unmount();
	document.adoptedStyleSheets = [];
	document.head.innerHTML = '';
	document.body.innerHTML = '';
});

it.layer(TestHost.layer())('Server rendering', (it) => {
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
				expect(document.querySelectorAll('style[data-pleat]')).toHaveLength(1);
				expect(style.sheet).toBe(sheet);
			}),
	);
});

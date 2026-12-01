// @vitest-environment happy-dom
import { ssr } from '@effect/ui/html/testing';
import { TestHost } from '@effect/ui/testing';
import { expect, it } from '@effect/vitest';
import { Effect } from 'effect';

import { HomePage } from '../src/pages/HomePage.ts';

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
});

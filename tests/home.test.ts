import { Clipboard } from '@effect/platform-browser';
import { Html } from '@effect/ui/html';
import {
	HtmlLocator,
	HtmlPlay,
	TestMediaQueries,
} from '@effect/ui/html/testing';
import { Locator, TestHost } from '@effect/ui/testing';
import { expect, it } from '@effect/vitest';
import { Effect, Layer, Match, Schema } from 'effect';
import { TestClock } from 'effect/testing';

import { BotFlow } from '../src/components/BotFlow.ts';
import { I18nProvider } from '../src/components/I18nProvider.ts';
import { LanguageSwitcher } from '../src/components/LanguageSwitcher.ts';
import { PlayerSetup } from '../src/components/PlayerSetup.ts';
import { StageMap } from '../src/components/StageMap.ts';
import { HomePage } from '../src/pages/HomePage.ts';

const LocalizedDemo = Html.component({
	name: 'LocalizedDemo',
	props: Schema.Struct({
		demo: Schema.Literals(['stage', 'players', 'bot']),
	}),
	model: Schema.Null,
	message: Schema.Never,
}).make({
	init: () => null,
	update: ($) => $.model,
	view: (h) =>
		I18nProvider(h, {
			key: 'locale',
			props: {},
			view: () =>
				h.div(
					LanguageSwitcher(h, { key: 'language', props: { ready: true } }),
					Match.value(h.props.demo).pipe(
						Match.when('stage', () =>
							StageMap(h, { key: 'stage', props: { ready: true } }),
						),
						Match.when('players', () =>
							PlayerSetup(h, { key: 'players', props: { ready: true } }),
						),
						Match.when('bot', () =>
							BotFlow(h, { key: 'bot', props: { ready: true } }),
						),
						Match.exhaustive,
					),
				),
		}),
});

it.layer(
	Layer.mergeAll(TestHost.layer(), TestMediaQueries.layer, Clipboard.layer),
	{
		buildPerTest: true,
	},
)('Homepage interactions', (it) => {
	it.effect(
		'places, returns and resets a singer through the rendered controls',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(LocalizedDemo, { demo: 'stage' });
				const singer = HtmlLocator.role('button', { name: 'Singer S2' });
				const seat = Locator.attr('data-seat', '1');
				yield* play.click(singer);
				yield* play.expect(singer).toHaveAttribute('aria-pressed', 'true');
				yield* play.click(seat);
				yield* play.expect(seat).toHaveText('S2');
				yield* play.expect(seat).toBeFocused();
				yield* play.expect(singer).toBeAbsent();
				yield* play
					.expect(Locator.attr('id', 'sm-msg'))
					.toHaveText('S2 placed in row 1, seat 2.');
				yield* play.click(seat);
				yield* play.expect(singer).toExist();
				yield* play
					.expect(Locator.attr('id', 'sm-msg'))
					.toHaveText('S2 returned to the tray.');
				yield* play.click(singer);
				yield* play.click(seat);
				yield* play.click('Reset');
				yield* play.expect(seat).toHaveText('');
				yield* play.expect(singer).toExist();
				yield* play
					.expect(Locator.attr('id', 'sm-msg'))
					.toHaveText('Back to the starting arrangement.');
			}),
	);

	it.effect(
		'translates stage status without resetting placement or selection',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(LocalizedDemo, { demo: 'stage' });
				const seat = Locator.attr('data-seat', '1');
				const status = Locator.attr('id', 'sm-msg');
				yield* play.click(HtmlLocator.role('button', { name: 'Singer S2' }));
				yield* play.click(seat);
				yield* play.expect(status).toHaveText('S2 placed in row 1, seat 2.');
				yield* play.click(
					HtmlLocator.role('button', { name: 'Português do Brasil' }),
				);
				yield* play.expect(seat).toHaveText('S2');
				yield* play.expect(seat).toHaveAttribute('data-voice', 'S');
				yield* play
					.expect(seat)
					.toHaveAttribute(
						'aria-label',
						'Fileira 1, assento 2: S2. Ative para devolver à bandeja',
					);
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Cantor S2' }))
					.toBeAbsent();
				yield* play
					.expect(status)
					.toHaveText('S2 posicionado na fileira 1, assento 2.');
				yield* play.click(HtmlLocator.role('button', { name: 'Cantor A2' }));
				yield* play.click(HtmlLocator.role('button', { name: 'English' }));
				yield* play.expect(seat).toHaveText('S2');
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Singer A2' }))
					.toHaveAttribute('aria-pressed', 'true');
				yield* play
					.expect(status)
					.toHaveText('A2 selected. Tap an empty seat.');
			}),
	);

	it.effect(
		'keeps player boundaries, ordering and focus correct when the count changes',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(LocalizedDemo, { demo: 'players' });
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Move player A up' }))
					.toBeDisabled();
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Move player D down' }))
					.toBeDisabled();
				yield* play.click(
					HtmlLocator.role('button', { name: 'Move player A down' }),
				);
				yield* play
					.expect(Locator.attr('id', 'pl-msg'))
					.toHaveText('Turn order: B, A, C, D.');
				expect(
					play.root
						.all(
							Locator.inside(
								HtmlLocator.role('list', { name: 'Turn order' }),
								Locator.tag('span'),
							),
						)
						.map(Locator.textOf),
				).toEqual(['Player B', 'Player A', 'Player C', 'Player D']);
				yield* play.click(HtmlLocator.role('button', { name: '2' }));
				yield* play.click(
					HtmlLocator.role('button', { name: 'Move player A down' }),
				);
				yield* play
					.expect(Locator.attr('id', 'pl-msg'))
					.toHaveText('Turn order: B, A.');
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Move player A up' }))
					.toBeFocused();
				yield* play
					.expect(HtmlLocator.role('button', { name: 'Move player A down' }))
					.toBeDisabled();
				yield* play.click(HtmlLocator.role('button', { name: '3' }));
				yield* play
					.expect(Locator.attr('id', 'pl-msg'))
					.toHaveText('Turn order: A, B, C.');
				expect(
					play.root
						.all(
							Locator.inside(
								HtmlLocator.role('list', { name: 'Turn order' }),
								Locator.tag('span'),
							),
						)
						.map(Locator.textOf),
				).toEqual(['Player A', 'Player B', 'Player C']);
				yield* play.click(HtmlLocator.role('button', { name: '4' }));
				yield* play
					.expect(Locator.attr('id', 'pl-msg'))
					.toHaveText('Turn order: A, B, C, D.');
			}),
	);

	it.effect(
		'runs reminder steps on the clock and restarts without an old run advancing it',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(LocalizedDemo, { demo: 'bot' });
				const status = Locator.attr('id', 'flow-msg');
				yield* play.click('Log a feeding');
				yield* TestClock.adjust('119 millis');
				yield* play.expect(status).toHaveText('Nothing logged yet.');
				yield* TestClock.adjust('1 millis');
				yield* play.expect(status).toHaveText('Feeding logged from Telegram…');
				yield* TestClock.adjust('260 millis');
				yield* play.click('Log a feeding');
				yield* TestClock.adjust('260 millis');
				yield* play.expect(status).toHaveText('Feeding logged from Telegram…');
				yield* TestClock.adjust('379 millis');
				yield* play.expect(status).toHaveText('Feeding logged from Telegram…');
				yield* TestClock.adjust('1 millis');
				yield* play.expect(status).toHaveText('Record saved…');
				yield* TestClock.adjust('1040 millis');
				yield* play.expect(status).toHaveText('Done: carers notified.');
			}),
	);

	it.effect('cancels a reminder when its row closes', () =>
		Effect.gen(function* () {
			const play = yield* HtmlPlay.make(HomePage, {});
			const row = Locator.attr('id', 'bots');
			// Deliver the native toggle event; the test host does not implement details activation.
			yield* play.fire(row, 'toggle', { open: true });
			yield* play.click('Log a feeding');
			yield* TestClock.adjust('120 millis');
			yield* play
				.expect(Locator.attr('id', 'flow-msg'))
				.toHaveText('Feeding logged from Telegram…');
			yield* play.fire(row, 'toggle', { open: false });
			yield* play.fire(row, 'toggle', { open: true });
			yield* TestClock.adjust('2 seconds');
			yield* play
				.expect(Locator.attr('id', 'flow-msg'))
				.toHaveText('Nothing logged yet.');
		}),
	);

	it.effect(
		'finishes immediately with reduced motion, including a preference change mid-run',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(LocalizedDemo, { demo: 'bot' });
				yield* play.click('Log a feeding');
				yield* TestMediaQueries.set('(prefers-reduced-motion: reduce)', true);
				yield* play
					.expect(Locator.attr('id', 'flow-msg'))
					.toHaveText('Done: carers notified.');
				yield* play.click('Log a feeding');
				yield* play
					.expect(Locator.attr('id', 'flow-msg'))
					.toHaveText('Done: carers notified.');
				yield* TestClock.adjust('2 seconds');
				yield* play
					.expect(Locator.attr('id', 'flow-msg'))
					.toHaveText('Done: carers notified.');
			}),
	);

	it.effect('opens About and restores the link after a close request', () =>
		Effect.gen(function* () {
			const play = yield* HtmlPlay.make(HomePage, {});
			const about = HtmlLocator.role('link', { name: 'About' });
			const dialog = HtmlLocator.role('dialog', { name: 'Hi, I’m Matheus.' });
			yield* play.expect(dialog).toBeAbsent();
			yield* play.click(about);
			yield* play.expect(dialog).toExist();
			yield* play.fire(dialog, 'cancel');
			yield* play.expect(dialog).toBeAbsent();
			yield* play.expect(about).toBeFocused();
			yield* play.click(about);
			yield* play.click(HtmlLocator.role('button', { name: 'Close' }));
			yield* play.expect(dialog).toBeAbsent();
			yield* play.expect(about).toBeFocused();
		}),
	);

	it.effect(
		'copies the email address and clears the status two seconds after the latest copy',
		() => {
			const copied: Array<string> = [];
			let fail = false;
			const fakeClipboard = Clipboard.make({
				read: Effect.die('unused'),
				readString: Effect.die('unused'),
				write: () => Effect.die('unused'),
				writeString: (text) =>
					fail
						? Effect.fail(
								new Clipboard.ClipboardError({
									message: 'Denied',
									cause: null,
								}),
							)
						: Effect.sync(() => {
								copied.push(text);
							}),
			});
			return Effect.gen(function* () {
				const play = yield* HtmlPlay.make(HomePage, {});
				const copy = HtmlLocator.role('button', { name: 'Copy email address' });
				const status = HtmlLocator.role('status');
				yield* play
					.expect(HtmlLocator.role('link', { name: 'matheus@carneloot.com' }))
					.toHaveAttribute('href', 'mailto:matheus@carneloot.com');
				yield* play.click(copy);
				yield* play.expect(status).toHaveText('Copied');
				expect(copied).toEqual(['matheus@carneloot.com']);
				yield* TestClock.adjust('1500 millis');
				yield* play.click(copy);
				yield* TestClock.adjust('1500 millis');
				yield* play.expect(status).toHaveText('Copied');
				yield* TestClock.adjust('500 millis');
				yield* play.expect(status).toHaveText('');
				fail = true;
				yield* play.click(copy);
				yield* play
					.expect(status)
					.toHaveText('Couldn’t copy. Select the address instead.');
			}).pipe(Effect.provideService(Clipboard.Clipboard, fakeClipboard));
		},
	);

	it.effect(
		'announces open access to Sheetz and preserves the project links',
		() =>
			Effect.gen(function* () {
				const play = yield* HtmlPlay.make(HomePage, {});
				yield* play
					.expect(
						Locator.inside(
							Locator.attr('id', 'sheetz'),
							Locator.className('ix-meta'),
						),
					)
					.toHaveText('Choir softwareOpen to everyone');
				yield* play
					.expect(HtmlLocator.role('link', { name: 'Visit usesheetz.com ↗' }))
					.toHaveAttribute('href', 'https://usesheetz.com');
				yield* play
					.expect(
						HtmlLocator.role('link', { name: 'Steam organizer source ↗' }),
					)
					.toHaveAttribute(
						'href',
						'https://github.com/carneloot/steam-organizer',
					);
				expect(play.root.all(Locator.tag('details'))).toHaveLength(5);
			}),
	);
});

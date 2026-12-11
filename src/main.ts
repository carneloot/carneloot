import { Clipboard } from '@effect/platform-browser';
import { HtmlHydrate } from '@effect/ui/html';
import { Effect, Layer } from 'effect';

import { HomePage } from './pages/HomePage.ts';

const root = document.getElementById('root');
const state = document.getElementById('state');
if (!root || !state?.textContent)
	throw new Error('Missing prerendered homepage');

const Main = HtmlHydrate.hydrate(
	HomePage,
	{},
	root,
	JSON.parse(state.textContent),
);
Layer.launch(Main.pipe(Layer.provide(Clipboard.layer))).pipe(Effect.runFork);

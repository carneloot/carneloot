import { HtmlServer } from '@effect/ui/html';
import { withPleat } from '@pleat/ui/server';
import { Effect } from 'effect';
// Renders the OgCard component to public/og.png at 1200x630.
// Run with `node tools/og/render.ts`; it needs agent-browser.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { OgCard } from '../../src/og/OgCard.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const out = join(root, 'node_modules/.og');
const page = await Effect.runPromise(HtmlServer.renderToHtml(OgCard, {}));
const html = withPleat(
	(rendered) =>
		`<!doctype html><html lang="en"><head><meta charset="utf-8" />${rendered.head}</head><body style="margin:0">${rendered.html}</body></html>`,
)(page).replaceAll('url("/fonts/', `url("file://${root}/public/fonts/`);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'og.html'), html);
const run = (...args: string[]) => execFileSync('agent-browser', args);
run('open', `file://${join(out, 'og.html')}`);
run('set', 'viewport', '1200', '630', '1');
run('wait', '500');
run('screenshot', join(root, 'public/og.png'));
run('close');

import { HtmlServer } from '@effect/ui/html';
import { withPleat } from '@pleat/ui/server';
import { Effect } from 'effect';
import { HttpRouter, HttpServerResponse } from 'effect/http';
import { document } from 'virtual:@effect/ui/document';

import { HomePage } from './pages/HomePage.ts';

const renderDocument = withPleat(document);

export default HttpRouter.add('GET', '/', () =>
	HtmlServer.renderToHtml(HomePage, {}).pipe(
		Effect.map((page) => HttpServerResponse.html(renderDocument(page))),
	),
);

export const prerender = ['/'];

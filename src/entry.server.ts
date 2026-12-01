import { HtmlServer } from '@effect/ui/html';
import { Effect } from 'effect';
import { HttpRouter, HttpServerResponse } from 'effect/http';
import { document } from 'virtual:@effect/ui/document';
import { HomePage } from './pages/HomePage.ts';

export default HttpRouter.add('GET', '/', () =>
  HtmlServer.renderToHtml(HomePage, {}).pipe(
    Effect.map((page) => HttpServerResponse.html(document(page))),
  ),
);

export const prerender = ['/'];

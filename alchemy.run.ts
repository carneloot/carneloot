import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import { Effect } from 'effect';

export default Alchemy.Stack(
  'carneloot-home',
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state(),
  },
  Effect.gen(function* () {
    const site = yield* Cloudflare.Website.StaticSite('Website', {
      command: 'pnpm build',
      outdir: 'dist',
      domain: 'carneloot.com',
      assets: { notFoundHandling: 'none' },
    });

    return { url: site.url };
  }),
);

import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import { Effect } from 'effect';

export default Alchemy.Stack(
	'carneloot-home',
	{
		providers: Cloudflare.providers(),
		// Own store instead of the account-wide default, so other projects'
		// Alchemy versions can't upgrade it out from under this one.
		state: Cloudflare.state({ workerName: 'carneloot-home-state' }),
	},
	Effect.gen(function* () {
		const site = yield* Cloudflare.Website.StaticSite('Website', {
			// Pinned to the Worker that already serves carneloot.com. The suffix
			// was random and lived only in the old shared state store.
			name: 'carneloot-home-website-production-7pwmkr74uesg6kp3',
			command: 'pnpm build',
			outdir: 'dist',
			domain: 'carneloot.com',
			assets: { notFoundHandling: 'none' },
		});

		return { url: site.url };
	}),
);

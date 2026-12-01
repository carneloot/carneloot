# Work on the personal website

Use Node.js 22.23.4 or newer and pnpm 12.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Install [hk](https://hk.jdx.dev/) 1.58.1 and run `hk install` once per checkout to enable the Git hooks in `hk.pkl`, copied from Sheetz with `pnpm exec` in place of `bunx`. Pre-commit fixes formatting and lint issues in staged files while preserving unstaged changes. Run `hk run pre-commit --all --check` to check all files without applying fixes.

## Check the production build

```sh
pnpm check
pnpm lint
pnpm format
pnpm build
pnpm test
```

The tests use Effect UI's `HtmlPlay`, `TestHost`, and media-query helpers with `@effect/vitest`. `TestClock` advances the reminder demo without real waits. JSDOM checks server rendering, stylesheet adoption, and hydration. Happy DOM cannot parse the named cascade layers that Pleat requires. No browser download or preview server is needed.

These tests cover component behavior, not CSS layout or browser-native details activation and modal focus trapping. Check those in a real browser when changing markup, styles, or keyboard interactions.

Run `pnpm lint:fix` and `pnpm format:fix` to apply fixes. The Oxlint 1.86.0 rules, vendored anti-slop plugins, and Oxfmt 0.71.0 settings come from [Sheetz commit 902f086](https://github.com/carneloot/sheetz/commit/902f0863ef9fc26ddb86fa821f10ea23177818ba). The configuration omits Sheetz's Tailwind stylesheet, Convex import group, and app-specific lint exceptions. The vendored plugins retain their upstream MIT license in `tools/oxlint/anti-slop/LICENSE`.

## Edit the page

- Edit capability descriptions, technology lists, and links in `src/data/home.ts`.
- Edit the introduction, layout, and About dialog in `src/pages/HomePage.ts`.
- Edit rows in `src/components/CapabilityRow.ts` and demos in the other files in `src/components/`. Each Effect UI component owns its Model, Messages, update, and view.
- Edit component styles in the adjacent `*.styles.ts` files. Shared typography, demo styles, fonts, and resets live in `src/styles/shared.ts`.

Pleat generates atomic CSS from `Style.make` and `Style.when`, applied with `.pipe(css(...))`. Keep style definitions outside views. Use `Var.bind` for continuously changing values such as the pointer hint's position. The native `[hidden]` safeguard and no-JavaScript overrides remain in `index.html` because they must override component styles.

`withPleat(document)` in the server entry embeds critical CSS before hydration. The browser adopts that stylesheet and adds rules for new states as needed. Keep motion rules behind `When.motionSafe`; a plain reduced-motion media override can lose to Pleat's higher-ranked interaction and ancestor conditions.

Pleat's packages are built from a pinned upstream commit and installed from checked-in archives. See [`vendor/pleat/README.md`](vendor/pleat/README.md) for provenance, checksums, and rebuild commands. A frozen install needs no Pleat checkout or build step.

Vite and Effect UI's `HtmlServerVite` plugin prerender the whole page to `dist/`. `src/entry.server.ts` renders `HomePage` at build time, and `src/main.ts` hydrates the same component in the browser. The deployed site needs no server runtime. Its content, native disclosures, and About section remain readable without JavaScript.

Effect UI is experimental. Its snapshot dependency is pinned to upstream commit `9a74c82`, alongside Effect 4.1.6. Read the matching guide in `node_modules/@effect/ui/AGENTS.md` before changing component code. BotFlow uses a scoped Subscription for its timed steps; restarting a run replaces the Subscription, and closing its row unmounts it and cancels pending work. Player reordering uses keyed elements and `HtmlCommand.focus` to keep keyboard focus on an enabled control.

## Deploy to Cloudflare

`alchemy.run.ts` defines the `carneloot-home` stack. Alchemy runs `pnpm build` and uploads `dist/` as an assets-only Cloudflare Worker. Effect UI renders on the build machine, not on Cloudflare. Unmatched URLs return 404 rather than the homepage.

The deployment scripts use the `production` stage. State lives in Cloudflare through `Cloudflare.state()`, so future deploys do not depend on this checkout's local state. Alchemy's local files in `.alchemy/` are gitignored.

Connect your Cloudflare account through an Alchemy profile:

```sh
pnpm exec alchemy profile edit --add Cloudflare
```

Choose OAuth or enter an API token at the prompt. Alchemy saves credentials outside this repository in `~/.alchemy/profiles.json`. Do not put credentials in source files or `VITE_` variables.

For the first deployment, run:

```sh
pnpm run deploy
```

This command type-checks the site and deployment config, then asks Alchemy to deploy. Alchemy can also create or upgrade its account-level state-store Worker, Durable Object, and supporting secrets. Review the resource plan before approving it.

After the state store exists, preview later changes with:

```sh
pnpm plan
```

Planning requires Cloudflare authentication. It does not apply the site's resource changes, but Alchemy can bootstrap or upgrade its account-level state store during planning too. Treat the first plan as an infrastructure operation, not an offline check. Keep `CI` unset when using local profiles; in CI, Alchemy reads credentials from environment variables instead.

The site uses `carneloot.com` as its Cloudflare Worker custom domain. The domain's zone must be active in the deploying Cloudflare account. Check for existing records at the apex before the first deployment; Cloudflare can reject conflicting records. The configuration does not add a `www` domain or redirect.

## Deploy from GitHub Actions

`.github/workflows/deploy.yml` deploys pushes to `main`. You can also run it manually from `main`. It installs the locked dependencies, checks types, lint, and formatting, builds the page, and runs the browser-free Effect UI tests before deploying the `production` stage. Production runs share one concurrency group and do not cancel an in-progress deployment.

Add these repository secrets in GitHub under **Settings > Secrets and variables > Actions**:

- `CLOUDFLARE_ACCOUNT_ID`: the account containing the `carneloot.com` zone and deployment state.
- `CLOUDFLARE_API_TOKEN`: a token with permission to deploy Workers and static assets, manage the custom domain, and access Alchemy's remote state store and Secrets Store.

Use a scoped API token, not your Global API Key. Follow [Alchemy's Cloudflare CI setup](https://alchemy.run/cloudflare/tutorial/part-5) to provision a CI token. This site needs no application D1, R2, KV, or queue permissions. The account-level state store uses a Durable Object and Secrets Store.

The workflow passes `--yes --no-input` to Alchemy, so it can create or upgrade the state store without an interactive prompt. Both local deploys and CI use the same stack name and `production` stage. No local Alchemy profile is needed in CI.

Use `pnpm run deploy` rather than `pnpm deploy`, which is pnpm's built-in package deployment command.

The social preview image `public/og.png` is the `OgCard` component in `src/og/`, which reads the rows in `src/data/home.ts`. After changing it or the rows, run `node tools/og/render.ts` to render the PNG again; it needs `agent-browser`.

Fonts are self-hosted with their licenses in `public/fonts/`. The Ledger screenshot retains its source and content credit in the figure caption.

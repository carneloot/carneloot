# Pleat packages

These archives contain unmodified builds of `@pleat/core` and `@pleat/ui` 0.2.0 from [Manzanita-Research/pleat commit a732e0b](https://github.com/Manzanita-Research/pleat/tree/a732e0b1a264ea45f9e538d51ee2aa1c29842e09).

The public npm registry returned 404 for both packages during the migration. Git dependencies do not include built exports or a prepare step. The site therefore installs the archives through `file:` dependencies, with integrity recorded in `pnpm-lock.yaml`. Each archive includes the upstream MIT license and source maps. There are no local patches.

| Archive                | SHA-256                                                            |
| ---------------------- | ------------------------------------------------------------------ |
| `pleat-core-0.2.0.tgz` | `0280df06d35537424ee37cc5e49483814dd383387daa3b85ce90db02c5a8b636` |
| `pleat-ui-0.2.0.tgz`   | `0621e214e20e1ddc900032ef2241ca236b4c9251ac31e9554f2c3f0c62ca8d05` |

## Rebuild the archives

Use a separate checkout with Node.js 24.15.0 or newer. The upstream `packageManager` field selects pnpm 12.10.1; its lockfile pins TypeScript 7.0.2. Run these commands from that checkout:

```sh
git checkout --detach a732e0b1a264ea45f9e538d51ee2aa1c29842e09
pnpm --filter @pleat/core --filter @pleat/ui install --frozen-lockfile --ignore-scripts
pnpm --filter @pleat/core --filter @pleat/ui run build
pnpm --filter @pleat/core --filter @pleat/ui pack --pack-destination "$PWD/archives"
sha256sum archives/*.tgz
```

Two clean builds produced the checksums above. Compare the rebuilt archives before replacing the copies in the commit-named directory. A package version alone does not identify a snapshot; keep the commit in the path when upgrading.

## Install behavior

Run the site's usual `pnpm install --frozen-lockfile`. No npm credentials or GitHub package token are needed for Pleat.

pnpm 12.0.0 reports that the core package's `file:` specifier does not satisfy the adapter's `^0.2.0` peer range. Both archives declare version 0.2.0 and resolve to the same core instance. This warning is not suppressed. Frozen installs, type checking, server rendering, and hydration pass with this resolution.

# Contributing to `@still-void/ui`

Read [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) before touching components or
visual decisions. In one line: **port, don't redesign**.

## Local setup

```sh
npm ci
npm run build        # tsup (ESM + CJS + .d.ts) + CSS into dist/
npm test             # vitest
npm run typecheck    # tsc --noEmit (strict)
npm run lint:package # publint + are-the-types-wrong on the packed tarball
npm run storybook    # component catalog at localhost:6006
```

Node **22+** is required for development (`.nvmrc`). The published package still supports
Node ≥ 18 — the stricter floor comes from vitest 4/rolldown, not from the library.

## Adding or updating shadcn/ui components

All shadcn components must follow Still Void design rules — they are not optional, and
deviations are regressions:

1. **No box-shadow.** Remove all `box-shadow` from the component's CSS; use border + tonal
   layering instead (see DESIGN.md, "Elevation").
2. **Correct fonts:** Sora on headings (via `--sv-font-display`), Manrope on body/labels
   (via `--sv-font-body`), JetBrains Mono on code (via `--sv-font-mono`).
3. **One accent at a time:** Component focus states, button variants, and overlay colors
   respect `data-accent` and never mix multiple accent hues on the same page.
4. **Spacing and radii literal:** Every padding and border-radius comes from `src/tokens/`
   — no "prettier" rounding or approximation.
5. **Add Storybook story:** Create `src/react/stories/[ComponentName].stories.tsx` showing
   the component in dark/light modes and with multiple accent variants. Run Storybook
   (`npm run storybook`) and visually verify shadows are gone and fonts render correctly.

**Before committing a new shadcn component:**
```sh
npm run build       # build must succeed
npm run typecheck   # strict types must pass
npm run storybook   # verify visually in dark/light + accents
```

See DESIGN.md section 6 for the full theme integration strategy and component guarantees.

## Every source change needs a changeset

CI fails a pull request that touches `src/` or `scripts/` without a changeset:

```sh
npm run changeset      # pick the bump level, describe the change
git add .changeset
```

Write the description for a **consumer** of the design system, not for the person who
wrote the diff: what changed in the tokens, classes, components or types, and what the
consumer has to do about it. The description lands verbatim in `CHANGELOG.md`.

Never edit `version` in `package.json` or write in `CHANGELOG.md` by hand — both are
generated from changesets.

If a change genuinely cannot affect consumers (a comment, a test, a workflow), add the
`no-changeset` label to the pull request.

## Choosing the bump level

The public surface of this package is larger than its TypeScript exports:

1. The export subpaths: `.`, `./react`, `./react/client`, `./theme.css`, `./style.css`
2. The `sv-*` class names emitted by the recipes in `src/recipes/`
3. The `--sv-*` CSS custom properties in `src/css/theme.css`
4. The `data-theme` / `data-accent` attribute contract
5. The generated `.d.ts` / `.d.cts` types
6. `engines.node` and the `peerDependencies` ranges

| Bump | When |
| --- | --- |
| **patch** | Bug, a11y or contrast fix; CSS correction that changes no class name or variable; docs; performance; type fix that breaks no consumer. |
| **minor** | New component, recipe or behavior; new token or `--sv-*` variable; new optional prop; new export subpath; new accent. |
| **major** | Removing or renaming an export, recipe, `sv-*` class or `--sv-*` variable; changing a subpath; a token value change that visibly alters the design; raising `engines.node` or a peer range. |

The rule that follows from *port, don't redesign*: a token value **corrected to match the
spec** is a `patch` (it is a bug fix), while a token value **changed by aesthetic choice**
is a `major`. `tests/tokenParity.test.ts` guards that boundary and runs in CI.

## Release flow

Everything is automated — nobody publishes from a laptop.

1. Merge a pull request into `main` carrying one or more changesets.
2. `.github/workflows/release.yml` runs typecheck, tests, build and `lint:package`, then
   opens (or updates) a **`chore: version packages`** pull request containing the version
   bump, the regenerated `CHANGELOG.md` and the refreshed `package-lock.json`.
3. Review that pull request — it is the last chance to read the changelog before it is
   public.
4. Merge it. The same workflow then publishes to npm via
   [OIDC trusted publishing](https://docs.npmjs.com/trusted-publishers) (no
   `NPM_TOKEN`), with
   [provenance](https://docs.npmjs.com/generating-provenance-statements), pushes the
   `v<version>` tag, creates the GitHub release and redeploys Storybook to GitHub Pages.

Running `npm run version-packages` locally needs a `GITHUB_TOKEN` in the environment (the
changelog generator links pull requests and authors). In normal use, let CI do it.

## Testing a change before it ships (canary)

To install an unreleased change in a real application, publish a snapshot:

- add the **`canary`** label to the pull request, or
- run the **Snapshot release** workflow manually from the Actions tab.

It publishes `0.0.0-canary-<timestamp>` under the `canary` dist-tag and comments the exact
install command on the pull request. Snapshots are never promoted to `latest`.

## Repository configuration (one-time)

The automation depends on:

| What | Where |
| --- | --- |
| Trusted publisher for stable releases: GitHub Actions, repo `KalleoPinheiro/still-void`, workflow `release.yml`, no environment, **Allow npm publish** enabled. | npmjs.com → package settings → Trusted Publisher |
| Trusted publisher for snapshots/canaries: same repo, workflow `snapshot.yml`, no environment, **Allow npm publish** enabled (new connections default to stage-only). A package may have up to 10 publishers; each workflow needs its own. | npmjs.com → package settings → Trusted Publisher → Add trusted publisher |
| *Allow GitHub Actions to create and approve pull requests* | Settings → Actions → General → Workflow permissions |
| Pages source: **GitHub Actions** | Settings → Pages |

Releases (`release.yml`) and snapshots (`snapshot.yml`) authenticate with OIDC
(`id-token: write`) and do not use `NPM_TOKEN`. npm authorizes the *calling*
workflow filename, so a reusable workflow would still need a publisher for the
caller, not the called file.

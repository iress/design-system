# AGENTS.md

Iress Design System (IDS) monorepo — React component library and design tokens for Iress products.

## Setup

```bash
corepack enable
yarn
yarn prepare        # installs husky hooks and builds all packages
```

Node 22 (pinned in `.nvmrc`, matching CI), Yarn 4 (Berry). The `packageManager` field in `package.json` pins the exact Yarn version; `corepack enable` is required to activate it.

## ⚠️ Long-running commands

`dev`, `storybook`, `watch` and `test` (without `:coverage`) start a process that
keeps running until it is stopped. Use them when someone wants a live preview, and:

- Run them in a separate or background terminal, so you can keep working.
- Wait for the ready message (Storybook prints the local URL), not for the command
  to finish.
- Stop them when you're done, and before you end your session.
- For one-off checks, use the commands that exit.

| For                            | Use                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------- |
| A live component preview       | `yarn workspace @iress-oss/ids-components storybook` (http://localhost:6006) |
| A one-off check that it builds | `yarn build`                                                                 |
| Running tests once             | `yarn workspace ... run test:coverage`                                       |

## Build

```bash
yarn build           # builds all packages (topological order) then runs translate scripts
```

The `yarn translate` command runs the unified `scripts/translate.ts` pipeline which generates all `.ai/` documentation:

- `--tokens` — generates token reference from schema
- `--components` — translates all `apps/guidelines/content/` MDX to `.ai/` markdown (components, patterns, foundations, tokens, styling-props, etc.)
- `--skills` — copies skills to package `.ai/skills/` directories
- `--llms-txt` — generates `llms.txt` discovery files

The `yarn monorepo` alias runs `yarn workspaces foreach -Ai --topological-dev --exclude=@iress/design-system-monorepo`. Use it for cross-package commands.

## Testing

```bash
yarn test:coverage           # all packages, with coverage; fails below the thresholds

# single package
yarn workspace @iress-oss/ids-components run test:coverage

# single file
yarn workspace @iress-oss/ids-components run test:coverage Button.test.tsx
```

Tests use Vitest. Test startup can take 30+ seconds — this is normal, not a failure. Wait for explicit PASS/FAIL output.

Test files must live inside each package's `src/` directory. Do not create tests for pure interface/type files with no runtime behavior.

## Cross-browser checks

`e2e/cross-browser/` holds Playwright specs that run against the built Storybook in Chromium, Firefox, WebKit and (on Windows) Edge. It is a standalone npm project, not a Yarn workspace.

Add a spec there only for bugs jsdom cannot see: clipping, scrolling, focus, overflow, or anything that differs by browser or OS. Keep logic tests in Vitest under each package's `src/`. When fixing such a bug, add a spec that fails before the fix.

```bash
yarn workspace @iress-oss/ids-components run build-storybook   # builds packages/components/storybook-static

cd e2e/cross-browser
npm ci                       # use npm here, not Yarn
npx playwright install       # first run only
npx playwright test          # runs once and exits
```

`.github/workflows/cross-browser.yml` runs it on Windows, macOS and Ubuntu. It runs on pull requests that touch `packages/components/src`, `theme-preset/src`, `tokens/src` or `e2e/cross-browser`, nightly on the default branch, and via workflow_dispatch. It is informational (not a required check). Do not add test retries: a failure that passes on retry would hide the intermittent bugs this exists to catch.

Specs open stories with `openStory` (`e2e/cross-browser/tests/helpers/openStory.ts`), not `page.goto`. It waits until Storybook shows the story and its layout stops moving, so a click cannot land where an element was a moment earlier.

### Linux browsers with Docker

To run the specs in Linux browsers, as the Ubuntu job does, without pushing to GitHub Actions, use Playwright's Docker image. Its tag must match the installed Playwright version (`npx playwright --version` in `e2e/cross-browser`).

```bash
yarn workspace @iress-oss/ids-components run build-storybook

cd e2e/cross-browser
npm ci
docker run --rm --ipc=host -e CI=1 \
  -v "$(git rev-parse --show-toplevel)":/repo -w /repo/e2e/cross-browser \
  mcr.microsoft.com/playwright:v1.65.0-noble \
  npx playwright test --project=firefox
```

- The whole repository is mounted so `serve.mjs` can find `packages/components/storybook-static`. `CI=1` applies the same settings as the workflow.
- To chase an intermittent failure, repeat one spec: add `--repeat-each=20 --grep "120px"`. Adding `--cpus=2` to `docker run` gets closer to the runner's speed.
- The image's fonts differ from the GitHub runner's, so specs that depend on text width can give different results. For example, the alert heading wrap at 375px fails in the image but passes in CI. Treat CI as the reference for those.

## Visual regression checks

`e2e/visual-regression/` is a backup for Chromatic: a Playwright test per story (`tests/stories.spec.ts`, generated from the build's `index.json`) that uses `toHaveScreenshot`. Like `e2e/cross-browser/`, it is a standalone npm project, and it serves the build with `../cross-browser/serve.mjs`.

It runs twice. The baseline run screenshots the base build with `--update-snapshots=all`, and writes the baselines to a temporary folder. The compare run screenshots the head build and compares with them. No baselines are stored in the repository.

`.github/workflows/visual-regression.yml` builds the components Storybook for the pull request and for its merge base, and runs both in the Playwright Docker image. It runs on pull requests that touch component, theme, token or Storybook code, and via workflow_dispatch. It is informational (not a required check), and fails when a story changed or didn't render so the change is visible.

- Pushes to `main` that change that code save the base Storybook and its baselines with `actions/cache`, keyed by the git tree hashes of the inputs (the component, theme, token and Storybook packages, `yarn.lock`, `e2e/visual-regression`) and the Playwright image. A pull request whose merge base has the same inputs restores them instead of building and screenshotting the base. Without a cache (eg. it was evicted after 7 days unused), the pull request does both itself.
- The check shows an annotation with the counts and a link to download the report, named after the pull request and commit (eg. `visual-regression-pr-1231-83ec50e4`). It is Playwright's HTML report: unzip it and run `npx playwright show-report <folder>`. Playwright only keeps images for stories that changed, are new or are unstable, so a run with no changes has none. The run's summary lists the changed stories.
- Stories with `parameters: { chromatic: { disableSnapshot: true } }` are skipped, and `chromatic.delay` is honoured, as in Chromatic. Stories only in the head build are reported as new.
- A story is reported as unstable, not changed, when it differs and then matches on its one retry, or when the base build no longer matches its own baseline (eg. a story that changes over time).
- The `mcr.microsoft.com/playwright` image tag in the workflow must match `@playwright/test` in `e2e/visual-regression/package.json`.

To compare two builds locally (`build-storybook` writes `packages/components/storybook-static`; build the base on another checkout):

```bash
cd e2e/visual-regression
npm ci                       # use npm here, not Yarn
npx playwright install chromium
STORYBOOK_DIR=<base storybook-static> npm run baseline
STORYBOOK_DIR=../../packages/components/storybook-static BASE_STORYBOOK_DIR=<base storybook-static> npm run compare
npx playwright show-report
```

Add `VRT_ONLY=<part of a story id>` to run some stories only. Local screenshots use your machine's fonts, so compare two local builds with each other, not with CI's.

## Type checking

```bash
yarn typecheck               # all packages
```

## Bundle size

```bash
yarn size                    # check all packages against budgets
yarn size:check              # same, but JSON output (useful for scripting)
```

Budgets are defined in `.size-limit.json`. The `ci-cd.yml` workflow checks bundle sizes as part of the validation matrix on every push.

The components JS budget is 430 kB gzipped, including documentation metadata and
lazy thumbnails from the `/meta` export.

## Linting

```bash
yarn lint                    # all packages
yarn workspace @iress-oss/ids-components exec npx eslint src/components/Button/Button.tsx --fix
```

ESLint 10 with flat config. Key rules:

- TypeScript strict mode (`@typescript-eslint/no-explicit-any: error`)
- Prettier enforced via eslint-plugin-prettier
- `@typescript-eslint/consistent-type-imports` — prefer `import type { Foo }` inline style
- Unused vars with `_` prefix are allowed

## Code style

- TypeScript strict, single quotes, semicolons, trailing commas (`all`), 2-space indent
- LF line endings, UTF-8
- Markdown/MDX: 80 char line length
- Mock/example components (in `mocks/` dirs, used by Storybook stories) must NOT use `styled` from `@/styled-system/jsx` — use plain HTML elements with inline styles or CSS classes instead. `styled` is an internal implementation detail not exposed to consumers.
- Mock/example components must import IDS components from `@/main` (e.g. `import { IressButton } from '@/main'`). The build replaces `@/main` with `@iress-oss/ids-components` in displayed source examples.
- Styling should be in CSS (recipes/styles files) where possible, not inline styles. Inline styles are a last resort for truly dynamic values (e.g. user-provided dimensions).
- See `.prettierrc.cjs` and `.editorconfig` for full config

## Monorepo structure

Core packages (build order: tokens → theme-preset → components):

- `packages/tokens/` — `@iress-oss/ids-tokens` — design tokens
- `packages/theme-preset/` — `@iress-oss/ids-theme-preset` — Panda CSS theme preset
- `packages/components/` — `@iress-oss/ids-components` — React component library (Panda CSS)

Apps:

- `apps/guidelines/` — `@iress/ids-guidelines` — IDS documentation site (deployed to GitHub Pages)

Supporting: `storybook-config/`, `storybook-okta/`, `storybook-sandbox/`, `storybook-toggle-stories/`, `storybook-version-badge/`

## Documentation structure

All narrative documentation lives in `apps/guidelines/content/`:

- `components/*.mdx` — component documentation (Button, Alert, Modal, etc.)
- `patterns/*.mdx` — pattern documentation (Form, Loading, etc.)
- `tokens/*.mdx` — design token documentation (colour, spacing, typography, etc.)
- `foundations/*.mdx` — design foundations (accessibility, responsive, consistency, etc.)
- `get-started/*.mdx` — getting started guides (develop, design, etc.)
- `styling-props/*.mdx` — styling prop documentation (spacing, sizing, layout, etc.)
- `migration/*.mdx` — migration guides

**Derived artifacts** (do not edit directly):

- `packages/components/.ai/` — AI-optimized markdown derived from guidelines content, shipped in npm package
- `packages/tokens/.ai/` — token reference and skills, shipped in npm package

The guidelines build publishes `/llms.txt`, an index linking to the package `.ai/` files on GitHub (see `apps/guidelines/src/aiFiles.ts`). Instructions and setup for the Iris assistant (Glean agent, Copilot Space) are hand-written in `.github/ai-assistant/`.

## File organization

- Implementation: Imports → Types/Interfaces → Constants → Helper Functions → Main Exports
- Tests: Imports → Mocks → Constants/Test Data → Helper Functions → Test Suites

## PR guidelines

- Run `yarn lint`, `yarn typecheck`, and `yarn test:coverage` before committing
- Husky pre-commit and pre-push hooks enforce linting and tests
- Follow existing patterns and conventions in the codebase
- Prefer minimal, targeted changes over over-engineering
- **Never bump package versions manually** — always use `yarn workspace <package-name> version <new-version>` (e.g. `yarn workspace @iress-oss/ids-components version 6.0.0-beta.9`). This updates the package version and all dependent packages in the monorepo atomically.
- **Pull request titles** use [Conventional Commits](https://www.conventionalcommits.org): `type(scope): description`, eg. `fix(components): IressAlert - wrap long headings`. The scope is a package or app folder name (`components`, `tokens`, `guidelines`, …), `e2e`, `deps`, `deps-dev` or `ci`, or left out; name the component at the start of the description. `feat`, `fix` and `perf` are for published packages, as they appear in package release notes and imply a version bump: changes only to the guidelines site use `docs(guidelines)`, and to the cross-browser tests `test(e2e)`. Squash merges use the title as the commit on main, the release notes group pull requests by its type and leave out `chore`, `ci`, `test` and `style`, and the `PR title` check enforces it (`.github/scripts/check-pr-title.sh`).
- **Release notes**: if consumers need to know or do something when upgrading (eg. a new peer dependency version or a migration), fill in the Release notes section of the pull request template. It is added to the top of the GitHub release.
- **Bug fixes bump the patch version** of each package whose published output changed (`yarn workspace <package-name> version patch`). Releases to npm are triggered by a version change on `main`/`5.x`, so an unbumped fix is not released. Skip the bump for tests, stories, docs or CI-only changes.

## CI/CD

GitHub Actions workflow in `.github/workflows/ci-cd.yml`. Runs on all pushes and merge groups. Supports canary releases via workflow_dispatch.

Cross-browser Playwright checks run separately in `.github/workflows/cross-browser.yml` (see Cross-browser checks above), and the visual regression backup for Chromatic in `.github/workflows/visual-regression.yml` (see Visual regression checks above).

The guidelines site is published to the `gh-pages` branch by the `Deploy Guidelines` job: `main` at the site root, and every other branch at `preview/<branch>/`, with the link commented on the branch's pull request. `.github/workflows/guidelines-preview.yml` comments the link when a pull request opens, publishes the preview again when one reopens, and removes it when the branch is deleted or the pull request closes. Jobs that call the GitHub API or push must run on the `iress-actions-runners` runner group, because the organisation's IP allow list blocks standard GitHub-hosted runners.

## Security

- Never commit secrets or API keys
- See `SECURITY.md` in `packages/components/` and `packages/tokens/` for package-level security policies

## Additional context

- `.github/instructions/` — domain-specific instructions for component creation, bug fixing, PR review, file organization, ESLint usage, testing, and **story patterns**
- `.agents/skills/` — agent skills for Figma-to-IDS translation, token usage, UI auditing, UI translation, version migration, screen prototypes (`prototype-screen`) and design reviews (`design-review`)
- `packages/components/.ai/` and `packages/tokens/.ai/` — package-level AI context

## Guidelines content

When creating or modifying `apps/guidelines/content/**/*.mdx`, follow `.github/instructions/guidelines-content.instructions.md`. Never put code blocks in a page's `## Design` section; code goes under `## Develop`. The file also lists the MDX patterns that break the `.ai/` translation.

## Story patterns

When creating or modifying `.stories.tsx` files, follow `.github/instructions/story-patterns.instructions.md`. It defines the three allowed patterns (P1 args-only, P2 mock+withSource, P3 inline render), modifiers, and disallowed patterns. ESLint enforces the mechanical checks automatically.

## UI work rules

When writing or modifying React UI code that uses `@iress-oss/ids-components`:

1. **Before writing**: Read `.agents/skills/ui-translation/SKILL.md` — it maps UI descriptions to correct IDS component usage, props, and patterns
2. **After writing**: Validate with `.agents/skills/ui-doctor/SKILL.md` — it audits for correct prop usage, accessibility, and IDS compliance
3. **Never guess props** — always verify against the component's TypeScript interface in `packages/components/src/components/`

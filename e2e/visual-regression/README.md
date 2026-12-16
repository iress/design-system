# Visual regression checks

A backup for Chromatic: a Playwright test for every story in the components
Storybook, comparing a pull request with its merge base using
`toHaveScreenshot`. It runs in `.github/workflows/visual-regression.yml`, and it
is informational, not a required check.

Like `../cross-browser/`, this is a standalone npm project, not a Yarn
workspace. It serves the built Storybook with `../cross-browser/serve.mjs`.

## How it works

`tests/stories.spec.ts` generates one test per story from the build's
`index.json`. Each test opens the story, waits until it has rendered and its
layout, network, images and fonts have settled, then takes a full-page
screenshot.

It runs twice:

1. **Baseline:** screenshots the base build with `VRT_MODE=baseline` and
   `--update-snapshots=all`, writing the baselines to a folder outside the
   repository. Nothing is committed.
2. **Compare:** screenshots the head build and compares with the baselines.

In CI, the base is the pull request's merge base. Pushes to `main` that change
the components, theme, tokens or Storybook save the base Storybook and its
baselines with `actions/cache`. A pull request restores them if its merge base
has the same inputs, and otherwise builds and screenshots the base itself. The
cache key is the git tree hashes of the inputs (the component, theme, token
and Storybook packages, `yarn.lock` and this folder) and the Playwright image,
so commits that only change other files share a cache.

## Results

| Result           | Meaning                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------ |
| Changed          | The screenshot differs from the base, twice                                                |
| New              | The story is only in the head build                                                        |
| Removed          | The story is only in the base build                                                        |
| Unstable         | It matched on its one retry, or a fresh base screenshot no longer matches its own baseline |
| Skipped          | The story sets `chromatic: { disableSnapshot: true }`, or is in `skipStories`              |
| Failed to render | The story showed Storybook's error display                                                 |

Separately, a story is reported as **blank** when it paints nothing (no text,
images, form controls, backgrounds, borders or shadows), which usually means it
failed to render, eg. a broken build. It is still compared. Stories that are
blank on purpose are listed in `knownBlankStories` in `vrt.config.mjs`.

The check fails when a story changed or failed to render, so the change is
visible. There's no approval step: review the report and merge as usual.

Unstable stories are reported instead of failing, eg. the timed Loading
patterns. This is why the compare run has one retry, unlike the cross-browser
checks: there, a pass on retry would hide an intermittent bug, but here the
story is still reported.

## The report

The check has an annotation with the counts and a link to the report artifact,
named after the pull request and commit (eg.
`visual-regression-pr-1231-83ec50e4`). The run's summary lists the changed
stories.

The report is Playwright's HTML report. Unzip it and run
`npx playwright show-report <folder>`. It only has images for stories that
changed (expected, actual and diff), are new or are unstable, so a run with no
changes has none.

## Settings

`vrt.config.mjs` has the settings that may need changing, each with a comment:

- `viewport`: the browser size for every screenshot
- `settleMs`, `paintMs` and `networkIdleTimeoutMs`: how long to wait before a
  screenshot
- `screenshot`: the `toHaveScreenshot` `threshold` and `maxDiffPixels`
- `skipStories`: stories to leave out here but keep in Chromatic
- `knownBlankStories`: stories that paint nothing on purpose

Changing this folder changes the cache key, so the next run screenshots the
base again with the new settings.

## Skipping a story or waiting longer

Use the same story parameters as Chromatic:

```ts
parameters: {
  chromatic: { disableSnapshot: true }, // skip the story
  // or
  chromatic: { delay: 500 }, // wait an extra 500ms before the screenshot
},
```

## Running it locally

Build the base on another checkout, eg. a worktree of `main`
(`yarn build && yarn workspace @iress-oss/ids-components run build-storybook`
writes `packages/components/storybook-static`).

```bash
cd e2e/visual-regression
npm ci                       # use npm here, not Yarn
npx playwright install chromium
STORYBOOK_DIR=<base storybook-static> npm run baseline
STORYBOOK_DIR=../../packages/components/storybook-static \
  BASE_STORYBOOK_DIR=<base storybook-static> npm run compare
npx playwright show-report
```

- `VRT_ONLY=<part of a story id>` runs some stories only.
- `VRT_SNAPSHOTS=<folder>` sets where baselines go (default `./snapshots`,
  which is ignored by git).
- Local screenshots use your machine's fonts, so compare two local builds with
  each other, not with CI's.

## Upgrading Playwright

The `mcr.microsoft.com/playwright` image tag in the workflow (four jobs and the
`PLAYWRIGHT_IMAGE` value in the cache key) must match `@playwright/test` in
`package.json`.

import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';
import settings from './vrt.config.mjs';

/**
 * Screenshots every story in a built Storybook, as a backup for Chromatic.
 *
 * Run twice: against the base build with `VRT_MODE=baseline` and
 * `--update-snapshots=all` to write the baselines, then against the head build
 * with BASE_STORYBOOK_DIR set to compare with them. Settings are in
 * vrt.config.mjs. See README.md.
 *
 * - STORYBOOK_DIR: the Storybook build to screenshot
 * - BASE_STORYBOOK_DIR: the base build, for the compare run. It is served too,
 *   so a story that differs can be checked against a fresh base screenshot,
 *   and new stories can be told apart from ones whose baseline is missing.
 * - VRT_SNAPSHOTS: where baselines are written and read (default: ./snapshots)
 * - VRT_MODE=baseline: for the base run
 */
const port = Number(process.env.PORT ?? 6116);
const basePort = port + 1;
const storybookDir = resolve(
  process.env.STORYBOOK_DIR ?? '../../packages/components/storybook-static',
);
const baseStorybookDir = process.env.BASE_STORYBOOK_DIR
  ? resolve(process.env.BASE_STORYBOOK_DIR)
  : undefined;
const isBaseline = process.env.VRT_MODE === 'baseline';

/** The cross-browser project's dependency-free static server. */
const server = (dir: string, serverPort: number) => ({
  command: `node ../cross-browser/serve.mjs "${dir}"`,
  env: { PORT: String(serverPort) },
  url: `http://127.0.0.1:${serverPort}/index.json`,
  reuseExistingServer: false,
  timeout: 30_000,
});

// Read by the spec, which runs in worker processes.
if (baseStorybookDir) process.env.VRT_BASE_URL = `http://127.0.0.1:${basePort}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One retry in the compare run: a story that differs and then matches is
  // reported as unstable (flaky), not changed or hidden. A real change fails
  // both times. (The cross-browser checks use no retries, because there a pass
  // on retry would hide an intermittent bug.)
  retries: isBaseline ? 0 : 1,
  workers: process.env.CI ? 4 : undefined,
  timeout: 90_000,
  snapshotPathTemplate: `${resolve(process.env.VRT_SNAPSHOTS ?? 'snapshots')}/{arg}{ext}`,
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      threshold: settings.screenshot.threshold,
      maxDiffPixels: settings.screenshot.maxDiffPixels,
    },
  },
  reporter: isBaseline
    ? [['dot']]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['json', { outputFile: 'playwright-report/results.json' }],
      ],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: settings.viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  },
  webServer: baseStorybookDir
    ? [server(storybookDir, port), server(baseStorybookDir, basePort)]
    : [server(storybookDir, port)],
});

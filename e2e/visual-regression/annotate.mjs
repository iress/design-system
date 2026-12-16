// Reports the visual regression results on the GitHub check: an annotation with
// the counts and a link to the report artifact, and the job summary.
//
// Usage: node annotate.mjs <results.json> <base storybook> <head storybook> [artifact url] [report name]
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [
  resultsFile,
  baseDir,
  headDir,
  artifactUrl = '',
  reportName = 'visual regression',
] = process.argv.slice(2);
const link = artifactUrl ? ` Report: ${artifactUrl}` : '';

/** Workflow commands end at a newline, and use % as an escape character. */
const escape = (text) =>
  text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

const annotate = (level, message) =>
  console.log(`::${level} title=Visual regression::${escape(message)}`);

const writeSummary = (text) => {
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  }
};

const storyIds = (dir) => {
  const file = dir && join(dir, 'index.json');
  if (!file || !existsSync(file)) return [];
  return Object.values(JSON.parse(readFileSync(file, 'utf8')).entries)
    .filter((entry) => entry.type === 'story')
    .map((entry) => entry.id);
};

if (!resultsFile || !existsSync(resultsFile)) {
  annotate(
    'error',
    `The comparison didn't finish, so there are no results.${link}`,
  );
  writeSummary(
    "## Visual regression\n\nThe comparison didn't finish. See the **Compare with the base** step log.\n",
  );
  process.exit(0);
}

// eslint-disable-next-line no-control-regex
const stripAnsi = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');

function* specs(suite) {
  for (const spec of suite.specs ?? []) yield spec;
  for (const child of suite.suites ?? []) yield* specs(child);
}

/** Sorts each story into changed, new, unstable, skipped, failed or unchanged. */
const classify = (test) => {
  const result = test.results.at(-1) ?? {
    status: 'skipped',
    errors: [],
    attachments: [],
  };
  const vrt = test.annotations.find((a) => a.type === 'vrt')?.description;
  if (vrt) return { status: vrt };
  // Differed, then matched on retry.
  if (test.status === 'flaky') return { status: 'unstable' };
  if (result.status === 'skipped') return { status: 'skipped' };
  if (result.status === 'passed') return { status: 'unchanged' };

  const message = stripAnsi(
    result.errors.map((e) => e.message ?? '').join('\n'),
  );
  if (result.attachments.some((a) => a.name.endsWith('-diff.png'))) {
    const pixels = message.match(/([\d,]+) pixels \(ratio ([\d.]+)/);
    return { status: 'changed', pixels: pixels?.[1], ratio: pixels?.[2] };
  }
  // toHaveScreenshot failed without a diff: the screenshot never settled.
  if (message.includes('toHaveScreenshot')) return { status: 'unstable' };
  return { status: 'failed to render', message: message.split('\n')[0] };
};

const report = JSON.parse(readFileSync(resultsFile, 'utf8'));
const stories = [];
for (const suite of report.suites) {
  for (const spec of specs(suite)) {
    for (const test of spec.tests) {
      stories.push({
        id: spec.title,
        blank: test.annotations.some((a) => a.type === 'vrt-blank'),
        ...classify(test),
      });
    }
  }
}

const headIds = new Set(storyIds(headDir));
const removed = storyIds(baseDir).filter((id) => !headIds.has(id));
const of = (status) => stories.filter((s) => s.status === status);
const counts = {
  changed: of('changed').length,
  new: of('new').length,
  removed: removed.length,
  'failed to render': of('failed to render').length,
  unstable: of('unstable').length,
  skipped: of('skipped').length,
  unchanged: of('unchanged').length,
};
// Blank is separate from the results above: a blank story is still compared.
const blank = stories.filter((s) => s.blank);

const parts = Object.entries(counts)
  .filter(([status, n]) => n > 0 || status === 'changed')
  .map(([status, n]) => `${n} ${status}`);
if (blank.length) parts.push(`${blank.length} blank`);
annotate(
  counts.changed || counts['failed to render'] || blank.length
    ? 'warning'
    : 'notice',
  `${parts.join(', ')} of ${stories.length} stories.${link}`,
);

const list = (title, items) =>
  items.length
    ? [
        `**${title}**`,
        '',
        ...items.slice(0, 50),
        items.length > 50 ? `- …and ${items.length - 50} more` : '',
        '',
      ]
    : [];
const download = artifactUrl
  ? `[Download the **${reportName}** report](${artifactUrl})`
  : `Download the **${reportName}** report from this run's artifacts`;
// Playwright only keeps images for tests that didn't pass.
const imagesNote =
  counts.changed || counts.new || counts.unstable
    ? 'It has the expected, actual and diff images for changed stories, and screenshots of new and unstable ones.'
    : 'Nothing changed, so it has no images: Playwright only keeps them for stories that changed, are new or are unstable.';

writeSummary(
  [
    '## Visual regression',
    '',
    `| ${[...Object.keys(counts), 'blank'].join(' | ')} |`,
    `| ${[...Object.keys(counts), 'blank'].map(() => '---').join(' | ')} |`,
    `| ${[...Object.values(counts), blank.length].join(' | ')} |`,
    '',
    ...list(
      'Changed stories',
      of('changed').map(
        (s) => `- \`${s.id}\`: ${s.pixels ?? '?'} pixels different`,
      ),
    ),
    ...list(
      'Failed to render',
      of('failed to render').map((s) => `- \`${s.id}\`: ${s.message}`),
    ),
    ...list(
      'Blank: these paint nothing, which usually means they failed to render. If one is blank on purpose, add it to `knownBlankStories` in `e2e/visual-regression/vrt.config.mjs`',
      blank.map((s) => `- \`${s.id}\``),
    ),
    ...list(
      'New stories',
      of('new').map((s) => `- \`${s.id}\``),
    ),
    ...list(
      'Removed stories',
      removed.map((id) => `- \`${id}\``),
    ),
    ...list(
      'Unstable, so not compared (to leave a story out, set `chromatic: { disableSnapshot: true }` on it, or add it to `skipStories` in `e2e/visual-regression/vrt.config.mjs`)',
      of('unstable').map((s) => `- \`${s.id}\``),
    ),
    `${download}, unzip it, and run \`npx playwright show-report <folder>\`. ${imagesNote}`,
    '',
  ].join('\n'),
);

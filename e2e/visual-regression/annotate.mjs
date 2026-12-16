// Reports the result of compare.mjs on the GitHub check: an annotation with the
// counts and a link to the report artifact, and the job summary.
//
// Usage: node annotate.mjs <report dir> [artifact url]
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [reportDir = 'report', artifactUrl = ''] = process.argv.slice(2);
const resultsFile = join(reportDir, 'results.json');
const summaryFile = join(reportDir, 'summary.md');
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

if (!existsSync(resultsFile)) {
  annotate(
    'error',
    `The comparison didn't finish, so there are no results.${link}`,
  );
  writeSummary(
    `## Visual regression\n\nThe comparison didn't finish. See the **Compare screenshots** step log.\n`,
  );
  process.exit(0);
}

const results = JSON.parse(readFileSync(resultsFile, 'utf8'));
const count = (status) => results.filter((r) => r.status === status).length;
const counts = {
  changed: count('changed'),
  new: count('new'),
  removed: count('removed'),
  'failed to render': count('error'),
  unstable: count('unstable'),
  skipped: count('skipped'),
  unchanged: count('unchanged'),
};
const parts = Object.entries(counts)
  .filter(([status, n]) => n > 0 || status === 'changed')
  .map(([status, n]) => `${n} ${status}`);

annotate(
  counts.changed || counts['failed to render'] ? 'warning' : 'notice',
  `${parts.join(', ')} of ${results.length} stories.${link}`,
);

let summary = existsSync(summaryFile) ? readFileSync(summaryFile, 'utf8') : '';
if (artifactUrl) {
  summary = summary.replace(
    'Download the **visual-regression-report** artifact',
    `[Download the **visual-regression-report** artifact](${artifactUrl})`,
  );
}
writeSummary(summary);

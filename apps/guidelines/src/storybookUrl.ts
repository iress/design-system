declare const __STORYBOOK_BRANCH__: string;

/** Chromatic app IDs for the IDS Storybooks (main, components and tokens). */
const CHROMATIC_APP_IDS = [
  '691abcc79dfa560a36d0a74f',
  '69166895eb243715fcd0d241',
  '69169618e0408bbf7684f876',
];

const CHROMATIC_URL = new RegExp(
  `^https://[a-zA-Z0-9-]+--(${CHROMATIC_APP_IDS.join('|')})\\.chromatic\\.com`,
);

/**
 * Points an IDS Chromatic Storybook URL at the branch the site was built from,
 * so links from a feature branch build open that branch's Storybook. Other
 * URLs are returned unchanged.
 */
export function withStorybookBranch(
  url: string,
  branch: string = __STORYBOOK_BRANCH__,
): string {
  return url.replace(CHROMATIC_URL, `https://${branch}--$1.chromatic.com`);
}

/**
 * check:css — Checks the CSS the packages publish is valid.
 *
 * Fails when a CSS file doesn't parse, or when a declaration's property isn't a
 * CSS property. It also fails when a property is the name of an IDS utility: if
 * Panda skips a utility's `transform`, it writes the utility as a property, eg.
 * `.span_6 { span: 6px }`, and `offset` would pass the first check because it is
 * also a CSS property. Neither problem fails the build or the tests.
 *
 * Usage: npx tsx packages/components/scripts/check-css.ts [file.css ...]
 * Defaults to the CSS published by @iress-oss/ids-components and @iress-oss/ids-tokens.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { all as knownProperties } from 'known-css-properties';
import postcss, { type Declaration } from 'postcss';
import idsThemePreset from '@iress-oss/ids-theme-preset';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '../../..');

const DEFAULT_FILES = [
  'packages/components/dist/style.css',
  'packages/tokens/build/css-vars.css',
];

const KNOWN = new Set(knownProperties);

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** Property names Panda writes when it skips an IDS utility's transform. */
const UTILITY_PROPERTIES = new Map<string, string>();
const utilities = idsThemePreset.utilities?.extend ?? {};
for (const [name, config] of Object.entries(utilities)) {
  UTILITY_PROPERTIES.set(kebab(name), name);
  if (config?.className) UTILITY_PROPERTIES.set(config.className, name);
}

interface Problem {
  line?: number;
  message: string;
  selector?: string;
}

const describe = (decl: Declaration) =>
  decl.parent?.type === 'rule' && 'selector' in decl.parent
    ? String(decl.parent.selector)
    : undefined;

function checkCss(css: string, file: string): Problem[] {
  let root;
  try {
    root = postcss.parse(css, { from: file });
  } catch (error) {
    return [{ message: `Doesn't parse: ${(error as Error).message}` }];
  }

  const problems: Problem[] = [];
  root.walkDecls((decl) => {
    // Custom properties (`--name`) can be anything.
    if (decl.prop.startsWith('--')) return;

    const prop = decl.prop.toLowerCase();
    const utility = UTILITY_PROPERTIES.get(prop);
    if (utility) {
      problems.push({
        line: decl.source?.start?.line,
        message: `\`${decl.prop}: ${decl.value}\` is the IDS \`${utility}\` utility written as a property, so its transform didn't run`,
        selector: describe(decl),
      });
    } else if (!KNOWN.has(prop)) {
      problems.push({
        line: decl.source?.start?.line,
        message: `\`${decl.prop}\` is not a CSS property`,
        selector: describe(decl),
      });
    }
  });
  return problems;
}

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : DEFAULT_FILES.map((file) => join(REPO_ROOT, file));

let failed = false;
for (const file of files) {
  const name = relative(REPO_ROOT, file);
  if (!existsSync(file)) {
    console.error(`❌ ${name} doesn't exist. Run \`yarn build\` first.`);
    failed = true;
    continue;
  }

  const problems = checkCss(readFileSync(file, 'utf8'), file);
  if (!problems.length) {
    console.log(`✅ ${name}`);
    continue;
  }

  failed = true;
  console.error(`❌ ${name}: ${problems.length} problem(s)`);
  for (const problem of problems.slice(0, 50)) {
    const where = [
      problem.line && `line ${problem.line}`,
      problem.selector && `in ${problem.selector.slice(0, 120)}`,
    ]
      .filter(Boolean)
      .join(' ');
    const suffix = where ? ` (${where})` : '';
    console.error(`   ${problem.message}${suffix}`);
  }
  if (problems.length > 50) {
    console.error(`   …and ${problems.length - 50} more`);
  }
}

process.exitCode = failed ? 1 : 0;

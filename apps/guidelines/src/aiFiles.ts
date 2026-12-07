import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** GitHub repository the `.ai/` files are read from */
export const REPO = 'iress/design-system';

/** Virtual module with the guidelines pages that have a markdown version */
export const AI_PAGES_MODULE = 'virtual:ai-pages';
const RESOLVED_AI_PAGES_MODULE = `\0${AI_PAGES_MODULE}`;

const COMPONENTS_AI = 'packages/components/.ai';
const TOKENS_AI = 'packages/tokens/.ai';

interface ComponentsIndexEntry {
  slug: string;
  type: string;
  name?: string;
  description?: string;
  path: string;
}

interface TokensIndex {
  docs: { slug: string; name?: string; description?: string; path: string }[];
}

export interface AiPages {
  /** Raw GitHub URL of packages/components/.ai on the build branch */
  baseUrl: string;
  /** Guidelines routes (e.g. `components/button`) with a markdown version */
  pages: string[];
}

/**
 * Raw GitHub URL for a file on a branch. raw.githubusercontent.com serves
 * plain text with `Access-Control-Allow-Origin: *`, so the site can fetch it.
 */
export function rawUrl(branch: string, path: string): string {
  return `https://raw.githubusercontent.com/${REPO}/${branch}/${path}`;
}

/**
 * Branch the site's links should point at. A detached HEAD (common in CI)
 * falls back to main, which the published site is built from.
 */
export function toGitBranch(branch: string | undefined): string {
  const name = branch?.trim();
  return !name || name === 'HEAD' ? 'main' : name;
}

function readJson<T>(file: string): T | undefined {
  return existsSync(file)
    ? (JSON.parse(readFileSync(file, 'utf-8')) as T)
    : undefined;
}

function readComponentsIndex(repoRoot: string): ComponentsIndexEntry[] {
  return (
    readJson<ComponentsIndexEntry[]>(
      join(repoRoot, COMPONENTS_AI, 'index.json'),
    ) ?? []
  );
}

const SECTION_TITLES: Record<string, string> = {
  'get-started': 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  patterns: 'Patterns',
  'styling-props': 'Styling props',
  tokens: 'Tokens',
  migration: 'Migration guides',
  skills: 'Agent skills',
};

/**
 * Build llms.txt (https://llmstxt.org) for the site: an index of the docs
 * the npm packages ship in `.ai/`, linking to the raw files on GitHub. AI
 * tools and MCP servers such as GitMCP read it to find the docs.
 */
export function buildLlmsTxt(repoRoot: string, branch: string): string {
  const entries = readComponentsIndex(repoRoot);
  const tokens = readJson<TokensIndex>(join(repoRoot, TOKENS_AI, 'index.json'));

  const link = (name: string, url: string, description?: string) => {
    const suffix = description ? `: ${description}` : '';
    return `- [${name}](${url})${suffix}`;
  };

  const lines = [
    '# Iress Design System',
    '',
    '> React components (`@iress-oss/ids-components`), design tokens',
    '> (`@iress-oss/ids-tokens`) and guidelines for building Iress products.',
    '> Each link below is a markdown version of a guidelines page, with props,',
    '> examples and design guidance. Only use props documented in these files.',
    '',
  ];

  const order = Object.keys(SECTION_TITLES);
  const types = [...new Set(entries.map((e) => e.type))].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  );
  for (const type of types) {
    lines.push(`## ${SECTION_TITLES[type] ?? type}`, '');
    for (const entry of entries.filter((e) => e.type === type)) {
      lines.push(
        link(
          entry.name ?? entry.slug,
          rawUrl(branch, `${COMPONENTS_AI}/${entry.path}`),
          entry.description,
        ),
      );
    }
    lines.push('');
  }

  if (tokens?.docs.length) {
    lines.push('## Token reference', '');
    for (const doc of tokens.docs) {
      lines.push(
        link(
          doc.name ?? doc.slug,
          rawUrl(branch, `${TOKENS_AI}/${doc.path}`),
          doc.description,
        ),
      );
    }
    lines.push('');
  }

  lines.push(
    '## Optional',
    '',
    link(
      'Component index',
      rawUrl(branch, `${COMPONENTS_AI}/index.json`),
      'machine-readable list of the docs above',
    ),
    '',
  );

  return lines.join('\n');
}

/** Guidelines pages with a markdown version, and where to fetch them */
export function getAiPages(repoRoot: string, branch: string): AiPages {
  return {
    baseUrl: rawUrl(branch, COMPONENTS_AI),
    pages: readComponentsIndex(repoRoot)
      .filter((entry) => entry.type !== 'skills')
      .map((entry) => entry.path.replace(/\.md$/, '')),
  };
}

/**
 * Publishes `/llms.txt` on the guidelines site, linking to the package
 * `.ai/` files on GitHub, and provides `virtual:ai-pages` for the "Copy
 * page" button. The `.ai/` files themselves aren't copied into the site.
 */
export function aiFilesPlugin({
  repoRoot,
  branch,
}: {
  repoRoot: string;
  branch: string;
}): Plugin {
  let base = '/';

  return {
    name: 'ids-ai-files',
    configResolved(config) {
      base = config.base;
    },
    resolveId(id) {
      return id === AI_PAGES_MODULE ? RESOLVED_AI_PAGES_MODULE : undefined;
    },
    load(id) {
      if (id !== RESOLVED_AI_PAGES_MODULE) return undefined;
      return `export default ${JSON.stringify(getAiPages(repoRoot, branch))};`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== `${base}llms.txt`) return next();
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(buildLlmsTxt(repoRoot, branch));
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: buildLlmsTxt(repoRoot, branch),
      });
    },
  };
}

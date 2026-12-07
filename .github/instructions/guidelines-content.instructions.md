---
applyTo: 'apps/guidelines/content/**/*.mdx'
---

# Guidelines Content and AI Translation

`apps/guidelines/content/` is the source for the guidelines site and for the
`.ai/` docs shipped in the npm packages. `yarn translate`
(`scripts/translate.ts`) turns each page into markdown. Follow these rules so
both outputs come out right.

## Page structure

- Component and pattern pages use `## Design`, `## Develop` and
  `## Specifications` sections. `rehypeTabSections` turns each one into a tab.
- **No code in the Design section.** It is for designers. Describe the
  guidance in prose, tables and `<StoryEmbed>` previews, and put every code
  block (` ```tsx `, ` ```css ` and so on) under `## Develop`. When Design
  needs to point at an example, link to the Develop heading, e.g.
  `[Adjacent explanation](#adjacent-explanation)`. The
  `apps/guidelines/src/contentRules.test.ts` test enforces this.
- Inline code for prop or token names (`` `disabled` ``, `` `spacing.4` ``) is
  fine in Design.

## Gotchas that break the `.ai/` output

The MDX is converted **line by line** with regular expressions
(`scripts/translate/helpers/strip-mdx.ts`), not with an MDX parser.

| Write this                                                         | Not this                                               | Why                                                                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Prose, tables, fenced code                                         | Custom JSX for content                                 | A self-closing JSX element on its own line is **silently dropped**. Multi-line JSX is left in the output as raw JSX. |
| `<IressTab label="Name">` on one line, double quotes               | `label` on a later line or in single quotes            | Only that form becomes a `### Name` heading.                                                                         |
| Absolute links: `[Button](/components/button)`                     | Relative links: `(./button)`, `(../components/button)` | Only `/section/page` links are rewritten to `../section/page.md`.                                                    |
| `<IressButton href="...">Text</IressButton>`, `<FigmaLink href />` | Other link components                                  | Only these are converted to markdown links.                                                                          |
| Chromatic links with `main--<projectId>`                           | Branch-specific Chromatic URLs                         | Translate rewrites the branch from `STORYBOOK_BRANCH`; committed output must link to `main`.                         |
| JSX in a table cell, if needed                                     | Expecting table-cell JSX to be converted               | Lines starting with `\|` are copied verbatim.                                                                        |

Also:

- **Imports and `export const meta = {...}` are removed.** On component and
  pattern pages the `# Heading` is replaced by the component meta heading.
- **`<StoryEmbed id="...">` is replaced with the story's code.** The story must
  follow `.github/instructions/story-patterns.instructions.md` (P1/P2/P3). If a
  story can't be resolved, translate only prints an
  "unresolved `<StoryEmbed>`" warning and leaves the tag in the output, so read the translate
  output.
- **Recipe-tagged P2 stories that no page embeds are appended** to the doc
  automatically.

## Component metadata and props come from the build

- Translate imports `@iress-oss/ids-components/meta` and reads props from the
  `.d.ts` files in `packages/components/dist`. After changing a component's
  `meta/index.tsx`, props or JSDoc, run
  `yarn workspace @iress-oss/ids-components run build` before
  `yarn translate`, otherwise the output is stale.
- A new component's meta must be exported from `packages/components/src/meta.ts`
  as `<camelCaseName>Meta` (e.g. `avatarMeta`). If the import fails, translate
  **silently** omits the description, import line, links and test selectors.
- Add `additionalProps` / `subComponents` to the meta when
  `react-docgen-typescript` can't resolve a prop union or when sub-component
  props should be listed.

## Generating and checking

- Never edit `packages/*/.ai/` or `llms.txt` by hand. Translate deletes and
  regenerates every page.
- Run one translate at a time. Each `yarn dev` / Storybook session starts a
  `scripts/dev-watcher.ts`, and several watchers running at once regenerate
  `.ai/` concurrently and can leave files deleted. Stop old watchers, then
  run `yarn translate` once before committing.
- Run `yarn translate`, check there are no warnings, and commit the `.ai/`
  changes with the source change. The pre-push hook and the CI `ai-docs-check`
  job fail when the committed `.ai/` output differs from a fresh translate.
- Guidelines source changes also need `docs/` rebuilt:
  `yarn workspace @iress/ids-guidelines run build`.
  The build points story embeds, Storybook links and raw GitHub links at the
  current branch, so a PR's `docs/` shows that PR's stories. It records the
  branch in `docs/build-branch.txt`, and the `docs-check` CI job rebuilds with
  that branch. Before merging into `main`, rebuild with
  `VITE_STORYBOOK_BRANCH=main yarn workspace @iress/ids-guidelines run build`
  and commit `docs/`, so `main` doesn't link to the PR branch. The pre-push
  hook (`.husky/check-docs-branch.sh`) blocks a push to `main` whose `docs/`
  isn't built for `main`, and a push of `docs/` built for another branch.

# Contributing to [Component Library Name]

> 🛠️ This repository is **private** and maintained by Iress employees. While the package is published to [npm](https://www.npmjs.com/), **only Iress staff** are permitted to contribute to the source code.

## 👋 Welcome

Thank you for your interest in contributing to our component library. This project supports consistent, accessible, and high-quality experiences across Iress applications. It has been made publicly available so that our build partners are enabled to extend this cohesion to the software they create on Iress' behalf.

## 📋 Contribution Guidelines

### Who Can Contribute?

Only current employees of Iress with access to this repository may contribute.

### How to Contribute

Please refer to the [README.md](../../README.md) file in the root of this repository for detailed instructions on:

- Setting up your development environment
- Coding conventions and architectural guidelines
- Testing and linting requirements
- Creating pull requests
- Publishing and release processes

## 🤖 AI Documentation (`.ai/`)

The `.ai/` docs are generated from the guidelines content
(`apps/guidelines/content/`), stories and component meta by
`scripts/translate.ts`. No AI tool is needed. See the root
[CONTRIBUTING.md](../../CONTRIBUTING.md) for the full pipeline.

### How It Works

When you run `yarn dev`, `yarn dev:ai` (`scripts/dev-watcher.ts`) watches:

- `apps/guidelines/content/` (guidelines content)
- `packages/components/src/` (stories, meta and props)
- `packages/tokens/src/` (token source)

On change it runs `scripts/translate.ts --components` (or
`--tokens --components` when token source changes) to regenerate `.ai/`.

### Manual Usage

```bash
yarn translate                # regenerate everything
yarn translate --components   # guidelines content to .ai/ markdown
yarn translate --tokens       # token reference
yarn translate --skills       # copy skills to package .ai/skills/
yarn translate --llms-txt     # llms.txt discovery files
```

### Committing `.ai/` Changes

The `packages/components/.ai/` folder is committed to git and ships with the npm package. After running the dev watcher or `yarn translate`, commit any `.ai/` changes with your PR. The pre-push hook and the CI `ai-docs-check` job fail if `.ai/` or `llms.txt` is stale.

const fs = require('fs');
const path = require('path');
const {
  getWorkspaceConfig,
  createWorkspaceAwareLintCommand,
} = require('./shared/lint-staged-base.config.cjs');

/**
 * Adds typecheck and related-test commands for each workspace with changed files.
 *
 * Tests run with `vitest related`, which runs only the tests that import the
 * changed files, without coverage. Coverage thresholds are checked in CI
 * (`yarn test:coverage`), where every test runs; a partial run cannot meet them.
 * No coverage output also means two globs touching the same workspace cannot
 * clash over its `coverage/` folder.
 * @param {string[]} files - Array of file paths
 * @param {string[]} commands - Array to append commands to
 */
const addWorkspaceCommands = (files, commands) => {
  const { patterns, regexes } = getWorkspaceConfig();
  const workspaceFiles = {};

  // Group files by workspace
  files.forEach((file) => {
    const matchedRegex = regexes.find((regex) => regex.test(file));
    if (matchedRegex) {
      const workspaceName = file.match(matchedRegex)[1];
      if (!workspaceFiles[workspaceName]) {
        workspaceFiles[workspaceName] = [];
      }
      // Absolute, as the command runs from the workspace directory
      workspaceFiles[workspaceName].push(path.resolve(file));
    }
  });

  // For each affected workspace, run its typecheck and the related tests
  Object.entries(workspaceFiles).forEach(([workspaceName, changedFiles]) => {
    for (const pattern of patterns) {
      const workspaceDir = pattern.replace('*', workspaceName);
      const packageJsonPath = path.join(workspaceDir, 'package.json');

      try {
        if (fs.existsSync(packageJsonPath)) {
          const packageJson = JSON.parse(
            fs.readFileSync(packageJsonPath, 'utf8'),
          );

          if (packageJson.scripts?.typecheck && packageJson.name) {
            commands.push(`yarn workspace ${packageJson.name} run typecheck`);
          }

          if (packageJson.scripts?.['test:coverage'] && packageJson.name) {
            commands.push(
              `yarn workspace ${packageJson.name} exec vitest related --run --passWithNoTests --config vitest.config.ts ${changedFiles.join(' ')}`,
            );
          }
          break;
        }
      } catch {
        continue;
      }
    }
  });
};

module.exports = {
  // PRE-PUSH: Comprehensive - lint, format, and test changed files
  // Ensures all changes are thoroughly validated before pushing

  // TypeScript and JavaScript files - comprehensive checks
  '**/*.{ts,tsx,js,jsx,cjs,mjs}': (files) => {
    const commands = [
      // Lint the specific staged files with auto-fix
      ...createWorkspaceAwareLintCommand(files),
      // Format the staged files
      `prettier --write ${files.join(' ')}`,
    ];

    // Typecheck and run the tests related to the changed files
    addWorkspaceCommands(files, commands);

    return commands;
  },

  // Configuration and documentation files - format and validate Mermaid diagrams
  '**/*.{json,yaml,yml}': (files) => [`prettier --write ${files.join(' ')}`],

  '**/*.md': (files) => [
    `prettier --write ${files.join(' ')}`,
    `tsx ./scripts/lint-mermaid.ts ${files.join(' ')}`,
  ],

  // MDX files (Storybook stories) - comprehensive checks
  '**/*.mdx': (files) => {
    const commands = [
      ...createWorkspaceAwareLintCommand(files),
      `prettier --write ${files.join(' ')}`,
    ];

    // Typecheck and run the tests related to the changed MDX files
    addWorkspaceCommands(files, commands);

    return commands;
  },

  // Package.json files - format, validate, and check dependencies
  '**/package.json': (files) => [
    `prettier --write ${files.join(' ')}`,
    // Validate package.json structure
    `node -e "files=['${files.join("','")}'];files.forEach(f=>require(f))"`,
  ],
};

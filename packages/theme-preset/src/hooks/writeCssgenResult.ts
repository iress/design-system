import { writeFileSync } from 'node:fs';

export interface CssgenResultArgs {
  /** The CSS Panda generated. */
  content: string;
  /** Where the Panda CLI wrote the CSS. Panda 2 passes it to `cssgen:done`. */
  path?: string;
}

/**
 * Applies the CSS a `cssgen:done` hook produced, for Panda 1 and Panda 2.
 *
 * Panda 1 replaces the generated CSS with the value the hook returns. Panda 2
 * ignores the return value, so when the CLI has written the CSS to a file,
 * the changed CSS is written to that file too. Vite and PostCSS builds don't
 * pass a path, so with Panda 2 they keep the CSS unchanged.
 *
 * @example
 * 'cssgen:done': (args) =>
 *   writeCssgenResult(args, cssgenDoneHook(args.artifact, args.content)),
 */
export function writeCssgenResult(
  { content, path }: CssgenResultArgs,
  css: string | void,
): string | void {
  if (css !== undefined && css !== content && path) {
    writeFileSync(path, css);
  }

  return css;
}

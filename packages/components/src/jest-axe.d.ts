// jest-axe ships no types, and @types/jest-axe pulls in Jest's global types,
// which replace Vitest's global `expect`. These cover the parts we use.
declare module 'jest-axe' {
  import type { AxeResults, RunOptions } from 'axe-core';

  export function axe(
    html: Element | string,
    options?: RunOptions,
  ): Promise<AxeResults>;

  export const toHaveNoViolations: {
    toHaveNoViolations(results?: Partial<AxeResults>): {
      actual: AxeResults['violations'];
      message(): string;
      pass: boolean;
    };
  };
}

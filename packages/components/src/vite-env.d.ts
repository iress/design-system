/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

import 'vitest';

// Matcher from jest-axe, typed in jest-axe.d.ts
declare module 'vitest' {
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    T = unknown,
  > {
    // Registered from jest-axe in vitest.setup.ts
    toHaveNoViolations(): R;
  }
}

import type {} from '@testing-library/jest-dom/vitest';
import * as jestDomMatchers from '@testing-library/jest-dom/matchers';

// Register the matchers on the expect these tests use. Importing
// '@testing-library/jest-dom/vitest' extends the vitest that jest-dom resolves,
// which can be a different instance from the guidelines' own vitest.
expect.extend(jestDomMatchers);

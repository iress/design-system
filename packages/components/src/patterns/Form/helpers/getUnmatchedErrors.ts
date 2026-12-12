import type { FieldErrors } from 'react-hook-form';

/** An error that no rendered field displays. */
export interface FormErrorMessage {
  /** The error's path, eg. `root` or `contact.email`. */
  name: string;
  /** The error message. */
  message: string;
}

// A field error has a string message; `setError` can leave out its type
const isFieldError = (value: object): value is { message: string } =>
  'message' in value && typeof value.message === 'string';

/**
 * Finds the errors that no mounted field shows: errors for the whole form
 * (`root`, eg. a schema refinement with no path or `setError('root.server')`),
 * and errors for fields the form does not render.
 */
export const getUnmatchedErrors = (
  errors: FieldErrors,
  mountedNames: ReadonlySet<string>,
): FormErrorMessage[] => {
  const unmatched: FormErrorMessage[] = [];

  const visit = (value: unknown, path: string) => {
    if (!value || typeof value !== 'object') return;

    if (isFieldError(value)) {
      if (value.message && !mountedNames.has(path)) {
        unmatched.push({ name: path, message: value.message });
      }
      return;
    }

    for (const [key, child] of Object.entries(value)) {
      if (key !== 'ref') visit(child, path ? `${path}.${key}` : key);
    }
  };

  visit(errors, '');
  return unmatched;
};

/** Whether two lists hold the same errors, in the same order. */
export const isSameErrors = (a: FormErrorMessage[], b: FormErrorMessage[]) =>
  a.length === b.length &&
  a.every(
    (error, index) =>
      error.name === b[index]?.name && error.message === b[index]?.message,
  );

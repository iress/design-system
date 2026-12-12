import type { FieldErrors } from 'react-hook-form';

/** An error that no rendered field displays. */
export interface FormErrorMessage {
  /** The error's path, eg. `root` or `contact.email`. */
  name: string;
  /** The error message. */
  message: string;
}

// A field error's own keys, as opposed to child errors
const FIELD_ERROR_KEYS = new Set(['message', 'type', 'types']);

// A field error has a string message; `setError` can leave out its type
const isFieldError = (value: object): value is { message: string } =>
  'message' in value && typeof value.message === 'string';

/**
 * Finds the errors that no field displays: errors for the whole form
 * (`root`, eg. a schema refinement with no path or `setError('root.server')`),
 * and errors for fields the form does not render.
 */
export const getUnmatchedErrors = (
  errors: FieldErrors,
  displayedNames: ReadonlySet<string>,
): FormErrorMessage[] => {
  const unmatched: FormErrorMessage[] = [];

  const visit = (value: unknown, path: string) => {
    if (!value || typeof value !== 'object') return;

    // An error can also have child errors, eg. a refinement on `contact` and
    // an error on `contact.email`, so record it and keep looking inside it.
    const isError = isFieldError(value);
    if (isError && value.message && !displayedNames.has(path)) {
      unmatched.push({ name: path, message: value.message });
    }

    for (const [key, child] of Object.entries(value)) {
      if (key === 'ref' || (isError && FIELD_ERROR_KEYS.has(key))) continue;
      visit(child, path ? `${path}.${key}` : key);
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

import type {
  Control,
  FieldErrors,
  FieldValues,
  Resolver,
} from 'react-hook-form';

/**
 * Where errors for the whole form are reported, eg. a schema refinement with
 * no path. Read it in `onError` as `errors[FORM_ERROR_NAME]`.
 */
export const FORM_ERROR_NAME = '_form';

/** Resolvers already wrapped, so wrapping again returns them unchanged. */
const wrapped = new WeakSet<object>();

/**
 * Wraps a resolver so errors for the whole form block submitting.
 *
 * Resolvers report them under `root`, but React Hook Form removes `root` when
 * submitting (it is kept for errors set afterwards, eg. from a server) and then
 * submits the form as valid, with no values. This moves them to
 * `FORM_ERROR_NAME`, so the form stays invalid and the summary lists them.
 */
export const keepFormErrors = <T extends FieldValues, TContext, TOutput>(
  resolver: Resolver<T, TContext, TOutput>,
): Resolver<T, TContext, TOutput> => {
  if (wrapped.has(resolver)) return resolver;

  const keeping: Resolver<T, TContext, TOutput> = async (
    values,
    context,
    options,
  ) => {
    const result = await resolver(values, context, options);
    if (!('root' in result.errors) || !result.errors.root) return result;

    const { root, ...errors } = result.errors;
    return {
      values: {},
      // FieldErrors only has keys for fields (and `root`), and FORM_ERROR_NAME
      // is deliberately not a field, so it can't be typed without this cast.
      errors: { ...errors, [FORM_ERROR_NAME]: root } as FieldErrors<T>,
    };
  };
  wrapped.add(keeping);
  return keeping;
};

/**
 * Wraps the form's resolver, wherever `useForm` was called, before it submits.
 * `useForm` resets its options on every render, so this runs at each submit.
 */
export const keepFormErrorsOnSubmit = <
  T extends FieldValues,
  TContext,
  TOutput,
>(
  control: Control<T, TContext, TOutput>,
) => {
  const options = control._options;
  if (options.resolver) options.resolver = keepFormErrors(options.resolver);
};

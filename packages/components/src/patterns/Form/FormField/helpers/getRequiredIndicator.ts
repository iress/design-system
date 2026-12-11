import type { FieldValues } from 'react-hook-form';
import { type FormSchema, getSchemaRequired } from '../../helpers/formSchema';
import type { CustomRules } from './transformCustomRulesToValidateRule';

interface RequiredIndicatorOptions<T extends FieldValues> {
  /** The field's name, eg. `contact.email`. */
  name: string;
  /** The form's schema, if any. */
  schema?: FormSchema;
  /** Explicit override from the `showAsRequired` prop. */
  showAsRequired?: boolean;
  /** The field's validation rules. */
  rules?: CustomRules<T>;
}

/**
 * Whether a field shows the required indicator, in order of precedence:
 * 1. `showAsRequired`, when set.
 * 2. The form's schema, when there is one. Field `rules` are ignored, as React Hook Form skips them when a resolver validates.
 * 3. `rules.required`, including `{ value, message }`.
 */
export const getRequiredIndicator = <T extends FieldValues>({
  name,
  schema,
  showAsRequired,
  rules,
}: RequiredIndicatorOptions<T>): boolean => {
  if (showAsRequired !== undefined) return showAsRequired;
  if (schema) return getSchemaRequired(schema, name) ?? false;

  const required = rules?.required;
  if (typeof required === 'object') {
    return !!required.value;
  }
  return !!required;
};

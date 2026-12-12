import { type ForwardedRef, forwardRef, type Ref } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { FormRef } from './HookForm/HookForm';
import { LongForm, type LongFormProps } from './components/LongForm';
import { ShortForm, type ShortFormProps } from './components/ShortForm';

export type IressFormProps<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
> = LongFormProps<T, TContext, TOutput> | ShortFormProps<T, TContext, TOutput>;

/** Removes `pattern`, which chose the form, keeping the rest of the props' type. */
const withoutPattern = <P extends { pattern?: unknown }>({
  pattern: _pattern,
  ...props
}: P) => props;

const Form = <T extends FieldValues, TContext = object, TOutput = T>(
  props: IressFormProps<T, TContext, TOutput>,
  ref: ForwardedRef<FormRef<T, TContext, TOutput>>,
) => {
  // Narrow on `pattern` before removing it, so each pattern gets its own props
  if (props.pattern === 'long') {
    return <LongForm {...withoutPattern(props)} ref={ref} />;
  }

  return <ShortForm {...withoutPattern(props)} ref={ref} />;
};

Form.displayName = 'IressForm';

/**
 * Manages form state, validation, and submission for a group of input fields.
 *
 * @example
 * ```tsx
 * import { IressForm, IressFormField, IressInput } from '@iress-oss/ids-components';
 *
 * <IressForm onSubmit={handleSubmit}>
 *   <IressFormField name="email" label="Email" render={(controlledProps) => <IressInput type="email" {...controlledProps} />} />
 * </IressForm>
 * ```
 */
export const IressForm = forwardRef(Form) as (<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
>(
  props: IressFormProps<T, TContext, TOutput> & {
    ref?: Ref<FormRef<T, TContext, TOutput>>;
  },
) => React.ReactElement) & {
  displayName: 'IressForm';
};
IressForm.displayName = 'IressForm';

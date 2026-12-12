import { type ReactNode, useContext, useEffect, useMemo } from 'react';
import {
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  useController,
  type UseControllerProps,
  useFormContext,
  type UseFormStateReturn,
} from 'react-hook-form';
import {
  type FormFieldErrorType,
  getErrorTypeMessage,
} from './helpers/getErrorTypeMessage';
import { FormContext } from '../FormContext';
import {
  type CustomRules,
  transformCustomRulesToValidateRule,
} from './helpers/transformCustomRulesToValidateRule';
import { IressField, type IressFieldProps } from '@/components/Field';
import { useFieldRenderProps } from './hooks/useFieldRenderProps';
import { type FormControlReadOnly } from '@/types';
import { getRequiredIndicator } from './helpers/getRequiredIndicator';

export interface IressFormFieldProps<
  T extends FieldValues = FieldValues,
  TName extends FieldPath<T> = FieldPath<T>,
  TOutput = T,
>
  extends
    Omit<IressFieldProps, 'children' | 'htmlFor' | 'required'>,
    Omit<UseControllerProps<T, FieldPath<T>, TOutput>, 'disabled'> {
  /**
   * React Hook Form control object. It is used to register the field with the form.
   * It is automatically provided when used inside an `IressForm`, but it can be overridden if you are using a custom form control.
   * @see https://react-hook-form.com/ts#Control
   */
  control?: UseControllerProps<T, FieldPath<T>, TOutput>['control'];

  /**
   * A default value for the field. Although this is provided here as it is part of the React Hook Form API, it is recommended to set the default value in the form's `defaultValues` prop, to ensure the form is correctly initialised.
   */
  defaultValue?: FieldPathValue<T, TName>;

  /**
   * Name of the field. It is used to identify the field in the form. It must be unique within the form.
   */
  name: FieldPath<T>;

  /**
   * Render function to provide the control for the field.
   * To ensure the field is correctly registered with the form, the control must be passed as props to the rendered component.
   * (eg. `render={field => <IressInput {...field} />}`)
   */
  render: (
    field: FormFieldRenderProps<T>,
    state: FormFieldRenderState<T>,
  ) => ReactNode;

  /**
   * Render function to allow you to render supplementary content alongside the field, with access to the field props and state.
   * This can be useful for rendering custom components that need to interact with the form state, such as character counters, password strength meters, or custom validation messages.
   * (eg. `renderSupplementary={{ value } => <CharCount value={value} />}`)
   */
  renderSupplementary?: (
    field: FormFieldRenderProps<T>,
    state: FormFieldRenderState<T>,
  ) => ReactNode;

  /**
   * Validation rules, including: required, min, max, minLength, maxLength, pattern, validate
   * @see https://react-hook-form.com/api/useform/register)
   */
  rules?: CustomRules<T>;

  /**
   * Shows or hides the required indicator on the label, overriding what the form works out.
   * It changes the layout only, **not validation**: add the requirement to your schema or `rules` too.
   * Use it when the requirement cannot be inferred, eg. a field only required when another field has a value.
   * When not set, the indicator comes from the form's `schema`, or from `rules.required` when there is no schema.
   */
  showAsRequired?: boolean;

  /**
   * Input will be unregistered after unmount and defaultValues will be removed as well (it will not be stored in the form state).
   * @see https://react-hook-form.com/docs/usecontroller
   */
  shouldUnregister?: boolean;

  /**
   * Renders the field in a read-only state, replacing the input with a
   * static display of the current value. The field's own `rules` are skipped.
   * A form-level `schema` or `resolver` still validates the value, and its
   * errors are shown; leave read-only fields out of the schema if they should
   * not be validated. Use `'locked'` when the field is read-only due to permissions.
   */
  readOnly?: FormControlReadOnly;
}

/**
 * Props for the `IressFormField` `render` prop.
 */
export interface FormFieldRenderProps<
  T extends FieldValues,
> extends ControllerRenderProps<T, FieldPath<T>> {
  /**
   * ID of the field. It is automatically generated based on the name of the field and its parent form.
   */
  id: string;

  /**
   * References the ID of the error message container when the field has a validation error,
   * so that assistive technologies can associate the error with the control.
   */
  'aria-describedby'?: string;

  /**
   * Set to `true` when the field has a validation error, indicating an invalid state to assistive technologies.
   */
  'aria-invalid'?: boolean;
}

/**
 * Props for the `IressFormField` `render` prop, second argument.
 */
export interface FormFieldRenderState<T extends FieldValues> {
  /**
   * State of the field.
   */
  fieldState?: ControllerFieldState;

  /**
   * State of the form.
   */
  formState?: UseFormStateReturn<T>;
}

/**
 * A `IressField` wrapper that can show error message and label automatically inside an `IressForm`.
 * It uses the `useController` hook from `react-hook-form` for form management.
 *
 * @example
 * ```tsx
 * import { IressFormField, IressInput } from '@iress-oss/ids-components';
 *
 * <IressFormField name="email" label="Email" render={(props) => <IressInput {...props} />} />
 * ```
 */
export const IressFormField = <T extends FieldValues, TOutput = T>({
  control,
  defaultValue,
  name,
  render,
  renderSupplementary,
  rules: withCustomRules,
  shouldUnregister,
  showAsRequired,
  supplementary,
  readOnly,
  ...fieldProps
}: IressFormFieldProps<T, FieldPath<T>, TOutput>) => {
  const form = useContext(FormContext);

  if (!form) {
    throw new Error(
      'IressFormField must be used inside an IressForm. If you need a standalone field, use IressField instead.',
    );
  }

  const rules = useMemo(() => {
    if (readOnly) return undefined;
    return withCustomRules
      ? transformCustomRulesToValidateRule(withCustomRules)
      : undefined;
  }, [readOnly, withCustomRules]);

  const { field, formState, fieldState } = useController<
    T,
    FieldPath<T>,
    TOutput
  >({
    control,
    defaultValue,
    name,
    rules,
    shouldUnregister,
  });

  const errorMessage = useMemo(
    () =>
      fieldState.error
        ? getErrorTypeMessage(
            fieldState.error?.message,
            fieldState.error?.type as FormFieldErrorType,
            withCustomRules,
          )
        : '',
    [fieldState.error, withCustomRules],
  );

  // A read-only field skips its rules, so drop an error they set while it was
  // editable. With a schema or resolver, rules don't run and the error came
  // from the resolver, so it stays: read-only fields show those errors.
  const { clearErrors, control: formControl } = useFormContext<T>();
  const hasResolver = !!(control ?? formControl)._options.resolver;
  useEffect(() => {
    if (readOnly && !hasResolver) clearErrors(name);
  }, [clearErrors, hasResolver, name, readOnly]);

  // Tell the form this field shows its own errors
  const { registerErrorField } = form;
  useEffect(() => registerErrorField?.(name), [name, registerErrorField]);

  useEffect(() => {
    form.setErrorMessage(name, errorMessage);
  }, [errorMessage, form, name]);

  const renderField = useFieldRenderProps<T>(field);

  const errorId = `${form.id}__${name}-error`;
  const hasError = !!errorMessage;

  const controlProps = {
    ...renderField,
    id: `${form.id}__${name}`,
    ...(hasError ? { 'aria-describedby': errorId, 'aria-invalid': true } : {}),
  };

  const controlState = {
    formState,
    fieldState,
  };

  return (
    <IressField
      errorMessages={hasError ? [{ message: errorMessage }] : undefined}
      htmlFor={`${form.id}__${name}`}
      readOnly={readOnly}
      required={getRequiredIndicator({
        name,
        schema: form.schema,
        showAsRequired,
        rules: withCustomRules,
      })}
      supplementary={
        <>
          {renderSupplementary?.(controlProps, controlState)}
          {supplementary}
        </>
      }
      {...fieldProps}
      errorId={errorId}
    >
      {render(controlProps, controlState)}
    </IressField>
  );
};
IressFormField.displayName = 'IressFormField';

import { type ReactNode, useContext, useEffect, useMemo } from 'react';
import {
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  useController,
  type UseControllerProps,
} from 'react-hook-form';
import {
  type FormFieldErrorType,
  getErrorTypeMessage,
} from './helpers/getErrorTypeMessage';
import {
  IressFieldGroup,
  type IressFieldGroupProps,
} from '@/components/FieldGroup';
import { FormContext } from '../FormContext';
import {
  type CustomRules,
  transformCustomRulesToValidateRule,
} from './helpers/transformCustomRulesToValidateRule';
import { type FormFieldRenderProps } from './FormField';
import { useFieldRenderProps } from './hooks/useFieldRenderProps';
import { getRequiredIndicator } from './helpers/getRequiredIndicator';

export interface IressFormFieldsetProps<
  T extends FieldValues = FieldValues,
  TName extends FieldPath<T> = FieldPath<T>,
  TOutput = T,
>
  extends
    Omit<
      IressFieldGroupProps,
      'children' | 'htmlFor' | 'required' | 'join' | 'inline'
    >,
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
   */
  render: (field: FormFieldRenderProps<T>) => ReactNode;

  /**
   * Validation rules, including: required, min, max, minLength, maxLength, pattern, validate
   * @see https://react-hook-form.com/api/useform/register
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
}

/**
 * A `IressFieldGroup` wrapper that can show error message and legend automatically inside an `IressForm`.
 * It uses the `useController` hook from `react-hook-form` for form management.
 *
 * @example
 * ```tsx
 * import { IressFormFieldset, IressCheckboxGroup, IressCheckbox } from '@iress-oss/ids-components';
 *
 * <IressFormFieldset
 *   name="preferences"
 *   label="Preferences"
 *   render={(props) => (
 *     <IressCheckboxGroup {...props}>
 *       <IressCheckbox value="email">Email</IressCheckbox>
 *       <IressCheckbox value="sms">SMS</IressCheckbox>
 *     </IressCheckboxGroup>
 *   )}
 * />
 * ```
 */
export const IressFormFieldset = <
  TFieldValues extends FieldValues,
  TOutput = TFieldValues,
>({
  control,
  defaultValue,
  name,
  render,
  rules: withCustomRules,
  shouldUnregister,
  showAsRequired,
  ...fieldGroupProps
}: IressFormFieldsetProps<TFieldValues, FieldPath<TFieldValues>, TOutput>) => {
  const form = useContext(FormContext);

  if (!form) {
    throw new Error(
      'IressFormFieldset must be used inside an IressForm. If you need a standalone field, use IressFieldGroup instead.',
    );
  }

  const rules = withCustomRules
    ? transformCustomRulesToValidateRule(withCustomRules)
    : undefined;

  const { field, fieldState } = useController<
    TFieldValues,
    FieldPath<TFieldValues>,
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
    [fieldState, withCustomRules],
  );

  // Tell the form this fieldset shows its own errors
  const { registerErrorField } = form;
  useEffect(() => registerErrorField?.(name), [name, registerErrorField]);

  useEffect(() => {
    form.setErrorMessage(name, errorMessage);
  }, [errorMessage, form, name]);

  const renderField = useFieldRenderProps<TFieldValues>(field);

  return (
    <IressFieldGroup
      errorMessages={errorMessage ? [{ message: errorMessage }] : undefined}
      required={getRequiredIndicator({
        name,
        schema: form.schema,
        showAsRequired,
        rules: withCustomRules,
      })}
      {...fieldGroupProps}
    >
      {render({ ...renderField, id: `${form?.id}__${name}` })}
    </IressFieldGroup>
  );
};
IressFormFieldset.displayName = 'IressFormFieldset';

import {
  type FormEvent,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type SubmitErrorHandler,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import { useIdIfNeeded } from '../../../hooks';
import { IressFormValidationSummary } from '../FormValidationSummary/FormValidationSummary';
import { type IressStyledProps } from '@/types';
import { styled } from '@/styled-system/jsx';
import { FormContext, type FormContextValue } from '../FormContext';
import { cx } from '@/styled-system/css';
import { GlobalCSSClass } from '@/enums';
import { propagateTestid } from '@/helpers/utility/propagateTestid';
import type { FormSchema } from '../helpers/formSchema';
import {
  type FormErrorMessage,
  getUnmatchedErrors,
} from '../helpers/getUnmatchedErrors';
import { keepFormErrorsOnSubmit } from '../helpers/keepFormErrors';

export interface IressHookFormProps<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
> extends Omit<
  IressStyledProps<'form'>,
  'defaultChecked' | 'defaultValue' | 'onSubmit' | 'onError'
> {
  /**
   * The content of the alert section.
   * @default <IressFormValidationSummary srOnly />
   */
  alert?: ReactNode;

  /**
   * The content of the form, usually multiple `IressFormField` or `IressFormFieldset` components.
   */
  children?: ReactNode;

  /**
   * React hook form instance.
   */
  form: UseFormReturn<T, TContext, TOutput>;

  /**
   * Emitted when any field has an error.
   * Called after the first submit if any errors are recorded, and from then on when any value changes.
   *
   * @see https://react-hook-form.com/docs/useform/handlesubmit
   */
  onError?: SubmitErrorHandler<T>;

  /**
   * Handler for when the submit method on the form is called after validation is passed.
   *
   * @see https://react-hook-form.com/docs/useform/handlesubmit
   */
  onSubmit?: (data: TOutput) => void;

  /**
   * Emitted when the form state is valid.
   *
   * @see https://react-hook-form.com/docs/useform/formstate
   */
  onValidChange?: (isValid: boolean) => void;

  /**
   * The schema passed to your form's resolver, so fields can show required indicators.
   * It does not validate: validation stays with the resolver passed to `useForm`.
   * Required indicators need a schema that can describe itself as JSON Schema (eg. Zod 4.2+).
   * @example useForm({ resolver: zodResolver(schema) }) with <IressHookForm schema={schema} />
   */
  schema?: FormSchema<T, TOutput>;

  /**
   * If set to `true`, the summary will only update when the form is submitted, not on every field change.
   * This is useful for performance reasons, especially in large forms.
   * @default false
   */
  updateErrorSummaryOnSubmit?: boolean;
}

/**
 * The form reference allows you to access the `react-hook-form` methods and element, as well as dynamically submit or reset the form.
 * This is useful for cases where you need to programmatically control the form, such as submitting it from a button outside the form.
 * @param T - The type of the form values.
 */
export interface FormRef<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
> {
  /**
   * The `react-hook-form` instance, which provides methods to interact with the form.
   * This includes methods like `reset`, `setValue`, `getValues`, etc.
   * @see https://react-hook-form.com/docs/useform
   */
  api: UseFormReturn<T, TContext, TOutput>;

  /**
   * The HTML form element, which can be used to access the DOM element directly.
   */
  element?: HTMLFormElement;

  /**
   * Resets the form to its initial state or to the provided values.
   * This will clear all fields and errors, and set the form values to the default values.
   * If no values are provided, it will reset to the default values defined in the form.
   * @param values - The values to reset the form to. If not provided, it will reset to the default values defined in the form.
   */
  reset: (values?: DefaultValues<T>) => void;

  /**
   * Submits the form programmatically.
   * This will trigger the form validation and call the `onSubmit` handler if the form is valid.
   */
  submit: () => void;
}

/**
 * Common form pattern props, pretty much adding commentary to UseFormProps from `react-hook-form`.
 */
export interface FormPatternProps<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
> extends Partial<
  Omit<
    UseFormProps<T, TContext, TOutput>,
    'disabled' | 'errors' | 'shouldFocusError'
  >
> {
  /**
   * This context object is mutable and will be injected into the `resolver`'s second argument (eg. [Yup](https://github.com/jquense/yup) validation's context object).
   * @see https://react-hook-form.com/docs/useform#context
   */
  context?: UseFormProps<T, TContext>['context'];

  /**
   * Display all validation errors or one at a time.
   * @see https://react-hook-form.com/docs/useform#criteriaMode
   */
  criteriaMode?: UseFormProps<T, TContext>['criteriaMode'];

  /**
   * Default values to be passed through when an input is unset.
   * @see https://react-hook-form.com/docs/useform#defaultValues
   */
  defaultValues?: DefaultValues<T>;

  /**
   * Delay error from appearing instantly.
   * @see https://react-hook-form.com/docs/useform#delayError
   */
  delayError?: UseFormProps<T, TContext>['delayError'];

  /**
   * Configure the validation strategy **before** a user submits the form the first time.
   * @see https://react-hook-form.com/docs/useform#mode
   * @default 'onSubmit'
   */
  mode?: UseFormProps<T, TContext>['mode'];

  /**
   * Progressive Enhancement only applicable for SSR framework.
   * @see https://react-hook-form.com/docs/useform
   */
  progressive?: UseFormProps<T, TContext>['progressive'];

  /**
   * This property is related to value update behaviors.
   * @see https://react-hook-form.com/docs/useform#resetOptions
   */
  resetOptions?: UseFormProps<T, TContext>['resetOptions'];

  /**
   * This function allows you to use any external validation library such as Yup, Zod, Joi, Vest, Ajv and many others.
   * If your library implements Standard Schema, use `schema` instead, so fields show required indicators automatically.
   * Cannot be combined with `schema`.
   * @see https://react-hook-form.com/docs/useform#resolver
   */
  resolver?: UseFormProps<T, TContext, TOutput>['resolver'];

  /**
   * A schema that validates the form, from any library that implements [Standard Schema](https://standardschema.dev) (eg. Zod, Valibot, ArkType, Yup).
   * Fields show required indicators automatically when the schema can describe itself as JSON Schema (eg. Zod 4.2+).
   * `onSubmit` receives the schema's output, so transforms and defaults are applied.
   * Cannot be combined with `resolver`.
   */
  schema?: FormSchema<T, TOutput>;

  /**
   * Configure validation strategy when inputs with errors get re-validated **after** a user submits the form the first time.
   * @see https://react-hook-form.com/docs/useform#reValidateMode
   * @default 'onChange'
   */
  reValidateMode?: UseFormProps<T, TContext>['reValidateMode'];

  /**
   * This config will enable browser native validation. It will also enable CSS selectors :valid and:invalid making styling inputs easier.
   * @see https://react-hook-form.com/docs/useform#shouldUseNativeValidation
   */
  shouldUseNativeValidation?: UseFormProps<
    T,
    TContext
  >['shouldUseNativeValidation'];

  /**
   * By default, an input value will be retained when input is removed. However, you can set `shouldUnregister` to `true` to `unregister` input during unmount.
   * @see https://react-hook-form.com/docs/useform#shouldUnregister
   */
  shouldUnregister?: UseFormProps<T, TContext>['shouldUnregister'];

  /**
   * The values prop will react to changes and update the form values, which is useful when your form needs to be updated by external state or server data.
   * @see https://react-hook-form.com/docs/useform#values
   */
  values?: UseFormProps<T, TContext>['values'];
}

const HookForm = <T extends FieldValues, TContext = object, TOutput = T>(
  {
    alert,
    children,
    className,
    'data-testid': testId,
    form: methods,
    schema,
    onSubmit,
    onValidChange,
    onError,
    updateErrorSummaryOnSubmit,
    ...restProps
  }: IressHookFormProps<T, TContext, TOutput>,
  ref: ForwardedRef<FormRef<T, TContext, TOutput>>,
) => {
  const id = useIdIfNeeded({ id: restProps.id });
  const [errorMessages, setErrorMessages] = useState<
    FormContextValue['errorMessages']
  >({});
  const messageQueue = useRef<FormContextValue['errorMessages']>({});
  const focusRef = useRef<HTMLElement | null>(null);
  const element = useRef<HTMLFormElement | null>(null);

  const { handleSubmit, reset, formState } = methods;
  const { isValid, submitCount } = formState;

  // Errors no mounted field shows, eg. a schema refinement for the whole form
  // Fields that show their own errors, counted as several can share a name
  const errorFields = useRef(new Map<string, number>());
  const registerErrorField = useCallback((name: string) => {
    const fields = errorFields.current;
    fields.set(name, (fields.get(name) ?? 0) + 1);
    return () => {
      const count = (fields.get(name) ?? 1) - 1;
      if (count > 0) fields.set(name, count);
      else fields.delete(name);
    };
  }, []);

  const [formErrors, setFormErrors] = useState<FormErrorMessage[]>([]);
  const syncedSubmitCount = useRef(0);

  const handleError = useCallback<SubmitErrorHandler<T>>(
    (errors) => {
      onError?.(errors);
      focusRef.current?.focus();
    },
    [onError],
  );

  const submitHandler = useCallback(
    (e?: FormEvent) => {
      // So errors for the whole form block submitting, whichever resolver it uses
      keepFormErrorsOnSubmit(methods.control);
      void handleSubmit((data) => {
        // Validation passed - clear all errors
        onSubmit?.(data);
        setErrorMessages({});
        messageQueue.current = {};
      }, handleError)(e);
    },
    [handleError, handleSubmit, methods.control, onSubmit],
  );

  const setMessageQueue = useCallback(
    (getErrors: () => FormContextValue['errorMessages']) => {
      messageQueue.current = getErrors();
    },
    [],
  );

  const setFocusOnError = useCallback<FormContextValue['setFocusOnError']>(
    (element) => {
      focusRef.current = element;
    },
    [],
  );

  const setErrorMessage = useCallback<FormContextValue['setErrorMessage']>(
    (field, message) => {
      // Compare against the correct source to prevent redundant updates
      const currentMessages = updateErrorSummaryOnSubmit
        ? messageQueue.current
        : errorMessages;

      if (
        message === currentMessages[field] ||
        (!message && !currentMessages[field])
      )
        return;

      const newMessages = [...methods.control._names.mount.values()].reduce(
        (acc, key) => ({
          ...acc,
          [key]: key === field ? message : currentMessages[key],
        }),
        {},
      );

      if (updateErrorSummaryOnSubmit) {
        setMessageQueue(() => newMessages);
      } else {
        setErrorMessages(() => newMessages);
      }
    },
    [
      errorMessages,
      methods.control._names.mount,
      setMessageQueue,
      updateErrorSummaryOnSubmit,
    ],
  );

  // Public api for consumers
  useImperativeHandle(ref, () => ({
    element: element?.current ?? undefined,
    api: methods,
    submit: () => submitHandler(),
    reset: (values) => reset(values),
  }));

  useEffect(() => {
    onValidChange?.(isValid);
  }, [isValid, onValidChange]);

  // Sync error messages from queue when form is submitted with updateErrorSummaryOnSubmit enabled
  useEffect(() => {
    if (updateErrorSummaryOnSubmit && submitCount > 0) {
      setErrorMessages(() => messageQueue.current);
    }
  }, [updateErrorSummaryOnSubmit, submitCount]);

  // Keep the form-level errors up to date, or update them on submit only.
  // It runs after the fields' effects, so the fields have registered.
  // `formState` is new whenever the form's state (including its errors) changes.
  useEffect(() => {
    if (updateErrorSummaryOnSubmit) {
      if (submitCount === syncedSubmitCount.current) return;
      syncedSubmitCount.current = submitCount;
    }
    const next = getUnmatchedErrors(
      formState.errors,
      new Set(errorFields.current.keys()),
    );
    // Setting the same errors would still re-render the form, so compare first
    if (JSON.stringify(next) !== JSON.stringify(formErrors))
      setFormErrors(next);
  }, [formErrors, formState, submitCount, updateErrorSummaryOnSubmit]);

  // Context for form fields to reference the form ID and error messages
  const formContext = useMemo<FormContextValue>(
    () => ({
      id,
      errorMessages,
      formErrors,
      registerErrorField,
      schema,
      setErrorMessage,
      setFocusOnError,
    }),
    [
      errorMessages,
      formErrors,
      id,
      registerErrorField,
      schema,
      setErrorMessage,
      setFocusOnError,
    ],
  );

  return (
    <FormContext.Provider value={formContext}>
      <FormProvider {...methods}>
        <styled.form
          {...restProps}
          className={cx(className, GlobalCSSClass.Form)}
          data-testid={testId}
          id={id}
          noValidate
          onSubmit={submitHandler}
          ref={element}
        >
          {alert ?? (
            <IressFormValidationSummary
              data-testid={propagateTestid(testId, 'error-summary')}
              srOnly
            />
          )}
          {children}
        </styled.form>
      </FormProvider>
    </FormContext.Provider>
  );
};

HookForm.displayName = 'IressHookForm';

/**
 * A form component integrated with react-hook-form, providing validation, error summaries, and programmatic control via ref.
 *
 * @example
 * ```tsx
 * import { IressButton, IressFormField, IressHookForm, IressInput } from '@iress-oss/ids-components';
 * import { useForm } from 'react-hook-form';
 *
 * function ContactForm() {
 *   const form = useForm({ defaultValues: { email: '' } });
 *
 *   return (
 *     <IressHookForm form={form} onSubmit={(data) => console.log(data)}>
 *       <IressFormField
 *         name="email"
 *         label="Email"
 *         render={(field) => <IressInput {...field} type="email" />}
 *       />
 *       <IressButton type="submit">Submit</IressButton>
 *     </IressHookForm>
 *   );
 * }
 * ```
 */
export const IressHookForm = forwardRef(HookForm) as (<
  T extends FieldValues,
  TContext = object,
  TOutput = T,
>(
  props: IressHookFormProps<T, TContext, TOutput> & {
    ref?: Ref<FormRef<T, TContext, TOutput>>;
  },
) => ReactElement) & {
  displayName: 'IressHookForm';
};
IressHookForm.displayName = 'IressHookForm';

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { FormRef, IressHookForm } from './HookForm';
import {
  FORM_ERROR_NAME,
  IressButton,
  IressForm,
  IressFormField,
  IressFormValidationSummary,
  IressInput,
  IressSelect,
  IressText,
} from '@/main';
import {
  FieldValues,
  useForm,
  useFormContext,
  useWatch,
} from 'react-hook-form';
import { FormFieldErrorMessages } from '../FormField/helpers/getErrorTypeMessage';
import { useRef, useState } from 'react';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const isMarkedRequired = (label: string) =>
  within(screen.getByText(label).closest('label, legend')!).queryByText('*') !==
  null;

describe('IressHookForm', () => {
  it('renders the component with the correct classes, roles and test ids', async () => {
    const Form = () => {
      const form = useForm();

      return (
        <IressHookForm
          data-testid="test-form"
          className="test-class"
          form={form}
        >
          <IressFormField
            name="email"
            label="Email address"
            rules={{
              required: 'Email is required',
              minLength: { value: 6, message: 'Use a longer email address' },
            }}
            render={(controlledProps) => <IressInput {...controlledProps} />}
          />
          <IressButton type="submit" mode="primary">
            Submit
          </IressButton>
        </IressHookForm>
      );
    };

    render(<Form />);

    const component = await screen.findByTestId('test-form');
    expect(component).toHaveClass(`test-class`);

    const submitButton = screen.getByRole('button', { name: 'Submit' });
    await userEvent.click(submitButton);

    expect(screen.getByTestId('test-form__error-summary')).toBeInTheDocument();

    expect(
      screen.getByTestId('test-form__error-summary__error'),
    ).toBeInTheDocument();

    const emailInput = screen.getByRole('textbox');
    expect(emailInput).toBeInTheDocument();
  });

  describe('alert', () => {
    it('renders the content in the alert slot', async () => {
      const FormWithCustomAlert = () => {
        const form = useForm();

        return (
          <IressHookForm
            alert={
              <IressFormValidationSummary>
                Danger Will Robinson! Danger!
              </IressFormValidationSummary>
            }
            form={form}
          >
            Test text
          </IressHookForm>
        );
      };

      render(<FormWithCustomAlert />);

      const alert = await screen.findByRole('alert');
      expect(alert).toBeInTheDocument();
      within(alert).getByText('Danger Will Robinson! Danger!');
    });

    it('focuses on the alert when the form is submitted and there are errors', async () => {
      const FormWithAlertFocus = () => {
        const form = useForm({
          shouldFocusError: false,
        });

        return (
          <IressHookForm alert={<IressFormValidationSummary />} form={form}>
            <IressFormField
              name="email"
              label="Email address"
              rules={{
                required: 'Email is required',
                minLength: { value: 6, message: 'Use a longer email address' },
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<FormWithAlertFocus />);

      const submitButton = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submitButton);

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveFocus();
    });

    it('updates the form errors only on submit if updateErrorSummaryOnSubmit is true', async () => {
      const FormErrorSummaryOnSubmit = () => {
        const form = useForm({
          shouldFocusError: false,
        });

        return (
          <IressHookForm
            alert={<IressFormValidationSummary />}
            form={form}
            updateErrorSummaryOnSubmit
          >
            <IressFormField
              name="name"
              label="Name"
              rules={{
                required: true,
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<FormErrorSummaryOnSubmit />);

      const submitButton = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submitButton);

      const fieldError = await screen.findByText(
        FormFieldErrorMessages.required,
      );
      const summaryError = await screen.findByText(
        `Name: ${FormFieldErrorMessages.required}`,
      );

      // Both errors should be displayed initially
      expect(fieldError).toBeInTheDocument();
      expect(summaryError).toBeInTheDocument();

      const input = screen.getByRole('textbox', { name: /Name/ });
      await userEvent.type(input, 'Test');

      // After typing, the field error should disappear, but the summary error should remain
      expect(fieldError).not.toBeInTheDocument();
      expect(summaryError).toBeInTheDocument();

      await userEvent.click(submitButton);

      // After clicking submit again, the summary error should go away as well
      expect(summaryError).not.toBeInTheDocument();
    });

    it('syncs validation summary when errors are cleared programmatically with clearErrors()', async () => {
      const FormWithProgrammaticClearErrors = () => {
        const form = useForm({
          shouldFocusError: false,
          defaultValues: {
            field1: '',
            field2: '',
          },
        });

        const { clearErrors, setError, watch } = form;

        const field1Value = watch('field1');
        const field2Value = watch('field2');

        // Validate that at least one field has a value
        const validateFields = (value: string, fieldName: string) => {
          const otherValue = fieldName === 'field1' ? field2Value : field1Value;

          const hasValue =
            (value?.length ?? 0) > 0 || (otherValue?.length ?? 0) > 0;

          if (hasValue) {
            // Clear both fields if at least one has a value
            clearErrors('field1');
            clearErrors('field2');
            return true;
          }

          // Set errors on both if neither has a value
          setError('field1', {
            message: 'At least one field must have a value',
          });
          setError('field2', {
            message: 'At least one field must have a value',
          });
          return 'At least one field must have a value';
        };

        return (
          <IressHookForm
            alert={<IressFormValidationSummary />}
            form={form}
            updateErrorSummaryOnSubmit
          >
            <IressFormField
              name="field1"
              label="Field 1"
              rules={{
                validate: (value: string) => validateFields(value, 'field1'),
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressFormField
              name="field2"
              label="Field 2"
              rules={{
                validate: (value: string) => validateFields(value, 'field2'),
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<FormWithProgrammaticClearErrors />);

      const submitButton = screen.getByRole('button', { name: 'Submit' });
      const field2Input = screen.getByRole('textbox', { name: /Field 2/ });

      // Step 1: Submit with both fields empty - should show errors
      await userEvent.click(submitButton);

      // Wait for validation summary to show both errors
      await screen.findByText(/Field 1:/);
      expect(screen.getByText(/Field 2:/)).toBeInTheDocument();

      // Step 2: Fill field2 to make validation pass (clearErrors is called in validate function)
      await userEvent.type(field2Input, 'test value');

      // Step 3: Submit again - validation summary should sync and NOT show errors
      // This is the key test - errors cleared via clearErrors() should be synced
      await userEvent.click(submitButton);

      // Validation summary should NOT show field1/field2 errors (they were cleared)
      expect(screen.queryByText(/Field 1:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Field 2:/)).not.toBeInTheDocument();
    });
  });

  describe('controlled form elements', () => {
    it('calls onValidChange when the form is valid', async () => {
      const onValidChange = vi.fn();
      const OnValidChangeForm = () => {
        const form = useForm({ mode: 'onChange' });

        return (
          <IressHookForm form={form} onValidChange={onValidChange}>
            <IressFormField
              name="email"
              label="Email address"
              rules={{
                required: 'Email is required',
                minLength: { value: 6, message: 'Use a longer email address' },
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<OnValidChangeForm />);

      const emailInput = screen.getByRole('textbox');
      const submitButton = screen.getByRole('button', { name: 'Submit' });

      await userEvent.type(emailInput, 'a');

      const longerValidationMessage = await screen.findByText(
        'Use a longer email address',
      );
      expect(longerValidationMessage).toBeInTheDocument();

      // Input valid email
      await userEvent.type(emailInput, 'bcd@mail.com');
      await userEvent.click(submitButton);

      expect(onValidChange).toHaveBeenCalled();
    });

    it('hide the input field if the select value is hide', async () => {
      const SlaveField = () => {
        const { control } = useFormContext<{ master: string }>();
        const masterValue = useWatch({ control, name: 'master' });

        if (masterValue !== 'show') {
          return null;
        }

        return (
          <IressFormField
            name="slave"
            label="Slave"
            render={(controlledProps) => <IressInput {...controlledProps} />}
          />
        );
      };

      const ConditionalFieldForm = () => {
        const form = useForm({
          defaultValues: { master: 'show' },
        });

        return (
          <IressHookForm form={form}>
            <IressFormField
              name="master"
              label="Master"
              render={(controlledProps) => (
                <IressSelect
                  {...controlledProps}
                  options={[
                    { label: 'Show', value: 'show' },
                    { label: 'Hide', value: 'hide' },
                  ]}
                  native
                />
              )}
            />
            <SlaveField />
          </IressHookForm>
        );
      };

      render(<ConditionalFieldForm />);

      const emailInput = screen.getByRole('textbox');
      const masterSelect = screen.getByRole('combobox');

      expect(emailInput).toBeInTheDocument();

      await userEvent.selectOptions(masterSelect, 'hide');
      expect(masterSelect).toHaveValue('hide');

      expect(emailInput).not.toBeInTheDocument();
    });

    it('shows validation errors at the header and in the input labels when the form is submitted before required fields are filled', async () => {
      const FormWithCustomErrors = () => {
        const form = useForm({ mode: 'onChange' });

        return (
          <IressHookForm form={form}>
            <IressFormField
              name="email"
              label="Email address"
              rules={{
                required: 'Email is required',
                minLength: { value: 6, message: 'Use a longer email address' },
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<FormWithCustomErrors />);

      const emailInput = screen.getByRole('textbox');
      const submitButton = screen.getByRole('button', { name: 'Submit' });

      // Type one character to trigger the min char requirement.
      await userEvent.type(emailInput, 'a');

      const longerValidationMessage = await screen.findByText(
        'Use a longer email address',
      );
      expect(longerValidationMessage).toBeInTheDocument();

      // Clear input field
      await userEvent.clear(emailInput);
      await userEvent.click(submitButton);

      // Validate the required field validation
      const summaryError = await screen.findByText(
        'There was a problem submitting this form',
      );
      expect(summaryError).toBeInTheDocument();

      // Focus should be on the first input with an error
      expect(emailInput).toHaveFocus();

      expect(
        screen.getByText('Email address: Email is required'),
      ).toBeInTheDocument();
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });

    it('shows default validation messages when the form is submitted before required fields are filled', async () => {
      const FormWithDefaultErrors = () => {
        const form = useForm();

        return (
          <IressHookForm form={form}>
            <IressFormField
              name="name"
              label="Name"
              rules={{
                required: true,
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      render(<FormWithDefaultErrors />);

      const submitButton = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submitButton);

      expect(
        await screen.findByText(FormFieldErrorMessages.required),
      ).toBeInTheDocument();
      expect(
        screen.getByText(`Name: ${FormFieldErrorMessages.required}`),
      ).toBeInTheDocument();
    });

    it('uses a string min value in the form validation summary', async () => {
      const FormWithMinValueErrors = () => {
        const form = useForm();

        return (
          <IressHookForm form={form}>
            <IressFormField
              label="Date"
              name="date"
              render={(controlledProps) => (
                <IressInput {...controlledProps} type="date" />
              )}
              rules={{
                min: '2024-11-14',
              }}
            />
            <IressButton type="submit">Validate</IressButton>
          </IressHookForm>
        );
      };

      render(<FormWithMinValueErrors />);

      const input = await screen.findByLabelText('Date');
      const submit = screen.getByRole('button', { name: 'Validate' });

      await userEvent.type(input, '2024-11-13');
      await userEvent.click(submit);

      expect(
        screen.getByText(
          `Date: ${FormFieldErrorMessages.min.replace('{{attrValue}}', '2024-11-14')}`,
        ),
      ).toBeInTheDocument();
    });
  });

  describe('Use the form ref to interact with a form from outside the form component', () => {
    it('Form submit and reset methods', async () => {
      const defaultValue = 'default@email.com';
      const onSubmit = vi.fn();

      const ComplexFormWithRef = () => {
        const formRef = useRef<FormRef<FieldValues>>(null);
        const form = useForm({
          defaultValues: { email: defaultValue } as FieldValues,
        });

        return (
          <IressHookForm form={form} ref={formRef} onSubmit={onSubmit}>
            <IressText>Complex Form</IressText>
            <IressFormField
              name="email"
              label="Email address"
              rules={{
                required: 'Email is required',
                minLength: { value: 6, message: 'Use a longer email address' },
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton
              type="submit"
              mode="primary"
              onClick={() => formRef.current?.submit()}
            >
              Submit
            </IressButton>
            <IressButton
              type="reset"
              mode="primary"
              onClick={() => formRef.current?.reset()}
            >
              Reset
            </IressButton>
          </IressHookForm>
        );
      };

      render(<ComplexFormWithRef />);

      const submitButton = screen.getByRole('button', { name: 'Submit' });
      const resetButton = screen.getByRole('button', { name: 'Reset' });
      const emailInput = screen.getByRole('textbox', {
        name: /email address/i,
      });

      await userEvent.type(emailInput, 'test');
      expect(emailInput).toHaveValue(`${defaultValue}test`);

      await userEvent.click(resetButton);
      expect(emailInput).toHaveValue(defaultValue);

      await userEvent.click(submitButton);
      expect(onSubmit).toHaveBeenCalled();
    });
  });

  describe('accessibility', () => {
    it('should not have basic accessibility issues', async () => {
      const AccessibleForm = () => {
        const form = useForm();

        return (
          <IressHookForm
            data-testid="test-form"
            className="test-class"
            form={form}
          >
            <IressFormField
              name="email"
              label="Email address"
              rules={{
                required: 'Email is required',
                minLength: { value: 6, message: 'Use a longer email address' },
              }}
              render={(controlledProps) => <IressInput {...controlledProps} />}
            />
            <IressButton type="submit" mode="primary">
              Submit
            </IressButton>
          </IressHookForm>
        );
      };

      const { container } = render(<AccessibleForm />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});

describe('IressHookForm with a schema', () => {
  it('shows indicators from the schema while useForm validates', async () => {
    const onSubmit = vi.fn();
    const schema = z.object({
      name: z.string().min(1, 'Enter your name'),
      nickname: z.string().optional(),
      age: z.string().transform(Number),
    });
    const Example = () => {
      const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: '', age: '36' },
      });
      return (
        <IressHookForm
          form={form}
          schema={schema}
          onSubmit={(data) => {
            expectTypeOf(data.age).toEqualTypeOf<number>();
            onSubmit(data);
          }}
        >
          <IressFormField
            control={form.control}
            name="name"
            label="Name"
            render={(field) => <input {...field} />}
          />
          <IressFormField
            control={form.control}
            name="nickname"
            label="Nickname"
            render={(field) => <input {...field} />}
          />
          <button type="submit">Save</button>
        </IressHookForm>
      );
    };
    render(<Example />);

    expect(isMarkedRequired('Name')).toBe(true);
    expect(isMarkedRequired('Nickname')).toBe(false);

    await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), 'Ada');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada', age: 36 }),
    );
  });
});

describe('IressHookForm whole-form errors', () => {
  const summary = () => screen.getByTestId('form__error-summary');

  it('blocks submitting and reports whole-form errors to onError', async () => {
    const onSubmit = vi.fn();
    const onError = vi.fn();
    const schema = z
      .object({ a: z.string(), b: z.string() })
      .refine((v) => v.a !== v.b, 'The values must differ');
    render(
      <IressForm
        schema={schema}
        defaultValues={{ a: 'x', b: 'x' }}
        onSubmit={onSubmit}
        onError={onError}
      >
        <IressFormField
          name="a"
          label="A"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(onError.mock.calls[0]?.[0]).toMatchObject({
      [FORM_ERROR_NAME]: { message: 'The values must differ' },
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('reports whole-form errors from zodResolver to onError under the same name', async () => {
    const onError = vi.fn<(errors: object) => void>();
    const schema = z
      .object({ a: z.string(), b: z.string() })
      .refine((v) => v.a !== v.b, 'The values must differ');
    render(
      <IressForm
        resolver={zodResolver(schema)}
        defaultValues={{ a: 'x', b: 'x' }}
        onError={onError}
      >
        <IressFormField
          name="a"
          label="A"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onError).toHaveBeenCalled());
    const errors = onError.mock.calls[0]?.[0] ?? {};
    expect(errors).toMatchObject({
      [FORM_ERROR_NAME]: { message: 'The values must differ' },
    });
    expect(Object.keys(errors)).not.toContain('');
  });

  // standardSchemaResolver reports whole-form errors under `root`, which React
  // Hook Form drops when submitting; zodResolver uses `''`, which it keeps.
  it.each(['standardSchemaResolver', 'zodResolver'] as const)(
    'keeps whole-form errors from a useForm %s automatically',
    async (resolverName) => {
      const onSubmit = vi.fn();
      const schema = z
        .object({ a: z.string(), b: z.string() })
        .refine((v) => v.a !== v.b, 'The values must differ');
      const Example = () => {
        const [renders, setRenders] = useState(0);
        const form = useForm({
          resolver:
            resolverName === 'zodResolver'
              ? zodResolver(schema)
              : standardSchemaResolver(schema),
          defaultValues: { a: 'x', b: 'x' },
        });
        return (
          <IressHookForm data-testid="form" form={form} onSubmit={onSubmit}>
            <IressFormField
              control={form.control}
              name="a"
              label="A"
              render={(field) => <input {...field} />}
            />
            {/* useForm resets its options on every render */}
            <button type="button" onClick={() => setRenders(renders + 1)}>
              Re-render {renders}
            </button>
            <button type="submit">Save</button>
          </IressHookForm>
        );
      };
      render(<Example />);

      await userEvent.click(screen.getByRole('button', { name: /Re-render/ }));
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      expect(
        await within(summary()).findByText('The values must differ'),
      ).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    },
  );

  it('keeps whole-form errors from the resolver prop', async () => {
    const onSubmit = vi.fn();
    const schema = z
      .object({ a: z.string(), b: z.string() })
      .refine((v) => v.a !== v.b, 'The values must differ');
    render(
      <IressForm
        data-testid="form"
        resolver={standardSchemaResolver(schema)}
        defaultValues={{ a: 'x', b: 'x' }}
        onSubmit={onSubmit}
      >
        <IressFormField
          name="a"
          label="A"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await within(summary()).findByText('The values must differ'),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

import { render, screen, waitFor, within } from '@testing-library/react';
import { useForm, useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { css } from '@/styled-system/css';
import {
  IressForm,
  IressFormField,
  IressFormFieldset,
  IressHookForm,
} from '@/main';
import userEvent from '@testing-library/user-event';
import { FormContext } from '../FormContext';
import { IressFormValidationSummary } from './FormValidationSummary';

describe('IressFormValidationSummary', () => {
  it('should generate validation messages for field with label', async () => {
    render(
      <IressForm>
        <IressFormValidationSummary data-testid="validation-summary" />
        <IressFormField
          name="field"
          label="Field name"
          render={(controlledProps) => <input {...controlledProps} />}
          rules={{ required: true }}
        />
        <button type="submit">Submit</button>
      </IressForm>,
    );

    // Should not be there by default
    const summary = screen.getByTestId('validation-summary');
    expect(summary).toBeEmptyDOMElement();

    const submit = screen.getByRole('button', { name: 'Submit' });

    await userEvent.click(submit);

    // Validation and the summary update after the click resolves
    await waitFor(() =>
      expect(summary).toHaveTextContent(
        'Error: Field name: Please fill out this field',
      ),
    );
  });

  it('should generate validation messages for field with legend', async () => {
    render(
      <IressForm>
        <IressFormValidationSummary data-testid="validation-summary" />
        <IressFormFieldset
          name="field"
          label="Field name"
          render={(controlledProps) => <input {...controlledProps} />}
          rules={{ required: true }}
        />
        <button type="submit">Submit</button>
      </IressForm>,
    );

    // Should not be there by default
    const summary = screen.getByTestId('validation-summary');
    expect(summary).toBeEmptyDOMElement();

    const submit = screen.getByRole('button', { name: 'Submit' });

    await userEvent.click(submit);

    // Validation and the summary update after the click resolves
    await waitFor(() =>
      expect(summary).toHaveTextContent(
        'Error: Field name: Please fill out this field',
      ),
    );
  });

  it('should use formatted field name when no label or legend is present', () => {
    const setFocusOnError = vi.fn();

    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: {
            woeIsMe: 'Please fill me out',
          },
          setFocusOnError,
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary data-testid="validation-summary" />
      </FormContext.Provider>,
    );

    const summary = screen.getByTestId('validation-summary');
    expect(summary).toHaveTextContent('Error: Woe Is Me: Please fill me out');

    // Calls the setFocusOnError function with the summary element when its rendered
    expect(setFocusOnError).toHaveBeenCalled();
  });

  it('should handle multiple validation errors', () => {
    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: {
            woeIsMe: 'Please fill me out',
            moreWoe: 'Please fill me out too',
          },
          setFocusOnError: vi.fn(),
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary data-testid="validation-summary" />
      </FormContext.Provider>,
    );

    const summary = screen.getByTestId('validation-summary');
    expect(summary).toHaveTextContent(
      'Error: Woe Is Me: Please fill me outError: More Woe: Please fill me out too',
    );
  });

  it('should use role="alert" by default', () => {
    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: { field: 'Required' },
          setFocusOnError: vi.fn(),
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary data-testid="validation-summary" />
      </FormContext.Provider>,
    );

    expect(screen.getByTestId('validation-summary')).toHaveAttribute(
      'role',
      'alert',
    );
  });

  it('should allow overriding the role prop', () => {
    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: { field: 'Required' },
          setFocusOnError: vi.fn(),
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary
          data-testid="validation-summary"
          role="status"
        />
      </FormContext.Provider>,
    );

    expect(screen.getByTestId('validation-summary')).toHaveAttribute(
      'role',
      'status',
    );
  });

  it('should allow overriding aria-live prop', () => {
    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: { field: 'Required' },
          setFocusOnError: vi.fn(),
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary
          data-testid="validation-summary"
          aria-live="polite"
        />
      </FormContext.Provider>,
    );

    const summary = screen.getByTestId('validation-summary');
    expect(summary).toHaveAttribute('aria-live', 'polite');
  });

  it('should forward role and aria-live when there are no errors', () => {
    render(
      <FormContext.Provider
        value={{
          id: 'testForm',
          errorMessages: {},
          setFocusOnError: vi.fn(),
          setErrorMessage: vi.fn(),
        }}
      >
        <IressFormValidationSummary
          data-testid="validation-summary"
          role="status"
          aria-live="polite"
        />
      </FormContext.Provider>,
    );

    const summary = screen.getByTestId('validation-summary');
    expect(summary).toHaveAttribute('role', 'status');
    expect(summary).toHaveAttribute('aria-live', 'polite');
  });
});

describe('IressFormValidationSummary errors no field shows', () => {
  const SR_ONLY = css({ srOnly: true });

  const summary = () => screen.getByTestId('form__error-summary');

  it('shows an error for the whole form in a visible summary', async () => {
    const onSubmit = vi.fn();
    const schema = z
      .object({ a: z.string(), b: z.string() })
      .refine((v) => v.a !== v.b, 'The values must differ');
    render(
      <IressForm
        data-testid="form"
        schema={schema}
        defaultValues={{ a: 'x', b: 'x' }}
        onSubmit={onSubmit}
      >
        <IressFormField
          name="a"
          label="A"
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="b"
          label="B"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    // Screen-reader-only until there is an error no field can show
    expect(summary()).toHaveClass(SR_ONLY);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await within(summary()).findByText('The values must differ'),
    ).toBeInTheDocument();
    expect(summary()).not.toHaveClass(SR_ONLY);
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByRole('textbox', { name: /B$/ }));
    await userEvent.type(screen.getByRole('textbox', { name: /B$/ }), 'y');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(
      screen.queryByText('The values must differ'),
    ).not.toBeInTheDocument();
  });

  it('shows an error for a hidden input, which cannot show it', async () => {
    const Example = () => {
      const { register } = useFormContext();
      return <input type="hidden" {...register('token')} />;
    };
    render(
      <IressForm
        data-testid="form"
        schema={z.object({ token: z.string().min(1, 'Session expired') })}
        defaultValues={{ token: '' }}
      >
        <Example />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await within(summary()).findByText(/Session expired/),
    ).toBeInTheDocument();
    expect(summary()).not.toHaveClass(SR_ONLY);
  });

  it('shows an error for a field the form does not render', async () => {
    render(
      <IressForm
        data-testid="form"
        schema={z.object({
          name: z.string(),
          contact: z.object({ email: z.string().min(1, 'Enter an email') }),
        })}
        defaultValues={{ name: 'Ada', contact: { email: '' } }}
      >
        <IressFormField
          name="name"
          label="Name"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await within(summary()).findByText('Contact Email: Enter an email'),
    ).toBeInTheDocument();
  });

  it('shows errors set on the form root, such as a server error', async () => {
    const Example = () => {
      const form = useForm({ defaultValues: { name: 'Ada' } });
      return (
        <IressHookForm
          data-testid="form"
          form={form}
          onSubmit={() =>
            form.setError('root.server', {
              message: 'Could not save. Try again.',
            })
          }
        >
          <IressFormField
            name="name"
            label="Name"
            render={(field) => <input {...field} />}
          />
          <button type="submit">Save</button>
        </IressHookForm>
      );
    };
    render(<Example />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await within(summary()).findByText('Could not save. Try again.'),
    ).toBeInTheDocument();
  });

  it('updates form-level errors on submit only with updateErrorSummaryOnSubmit', async () => {
    const schema = z
      .object({ a: z.string(), b: z.string() })
      .refine((v) => v.a !== v.b, 'The values must differ');
    render(
      <IressForm
        data-testid="form"
        schema={schema}
        defaultValues={{ a: 'x', b: 'x' }}
        updateErrorSummaryOnSubmit
      >
        <IressFormField
          name="a"
          label="A"
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="b"
          label="B"
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      await within(summary()).findByText('The values must differ'),
    ).toBeInTheDocument();
  });
});

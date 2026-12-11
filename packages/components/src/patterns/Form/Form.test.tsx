import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  IressForm,
  IressFormField,
  IressFormFieldset,
  IressHookForm,
  type FormSchema,
  type IressFormProps,
} from '@/main';

const profileSchema = z.object({
  name: z.string().min(1, 'Enter your name'),
  nickname: z.string().optional(),
  age: z.string().regex(/^\d+$/, 'Enter your age').transform(Number),
  contact: z.object({ email: z.string().min(1, 'Enter your email') }),
});

const isMarkedRequired = (label: string) =>
  within(screen.getByText(label).closest('label, legend')!).queryByText('*') !==
  null;

describe('IressForm with a schema', () => {
  it.each(['short', 'long'] as const)(
    'validates and submits the schema output (%s pattern)',
    async (pattern) => {
      const onSubmit = vi.fn();
      render(
        <IressForm
          pattern={pattern}
          heading="Profile"
          schema={profileSchema}
          defaultValues={{ name: '', age: '', contact: { email: '' } }}
          onSubmit={(data) => {
            expectTypeOf(data.age).toEqualTypeOf<number>();
            onSubmit(data);
          }}
          actions={<button type="submit">Save</button>}
        >
          <IressFormField
            name="name"
            label="Name"
            render={(field) => <input {...field} />}
          />
          <IressFormField
            name="age"
            label="Age"
            render={(field) => <input {...field} />}
          />
          <IressFormField
            name="contact.email"
            label="Email"
            render={(field) => <input {...field} />}
          />
        </IressForm>,
      );

      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(await screen.findAllByText('Enter your name')).not.toHaveLength(0);
      expect(screen.getAllByText('Enter your email')).not.toHaveLength(0);
      expect(onSubmit).not.toHaveBeenCalled();

      await userEvent.type(
        screen.getByRole('textbox', { name: /Name/ }),
        'Ada',
      );
      await userEvent.type(screen.getByRole('textbox', { name: /Age/ }), '36');
      await userEvent.type(
        screen.getByRole('textbox', { name: /Email/ }),
        'ada@example.com',
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() =>
        expect(onSubmit).toHaveBeenCalledWith({
          name: 'Ada',
          age: 36,
          contact: { email: 'ada@example.com' },
        }),
      );
    },
  );

  it('shows required indicators from the schema', () => {
    render(
      <IressForm schema={profileSchema}>
        <IressFormField
          name="name"
          label="Name"
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="nickname"
          label="Nickname"
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="contact.email"
          label="Email"
          render={(field) => <input {...field} />}
        />
        <IressFormFieldset
          name="age"
          label="Age"
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(true);
    expect(isMarkedRequired('Nickname')).toBe(false);
    expect(isMarkedRequired('Email')).toBe(true);
    expect(isMarkedRequired('Age')).toBe(true);
  });

  it('uses showAsRequired over the schema', () => {
    render(
      <IressForm schema={profileSchema}>
        <IressFormField
          name="name"
          label="Name"
          showAsRequired={false}
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="nickname"
          label="Nickname"
          showAsRequired
          render={(field) => <input {...field} />}
        />
        <IressFormFieldset
          name="age"
          label="Age"
          showAsRequired={false}
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(false);
    expect(isMarkedRequired('Nickname')).toBe(true);
    expect(isMarkedRequired('Age')).toBe(false);
  });

  it('ignores field rules for the indicator when there is a schema', () => {
    render(
      <IressForm schema={profileSchema}>
        <IressFormField
          name="nickname"
          label="Nickname"
          rules={{ required: true }}
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Nickname')).toBe(false);
  });

  it('does not show read-only fields as required', () => {
    render(
      <IressForm schema={profileSchema}>
        <IressFormField
          name="name"
          label="Name"
          readOnly
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(false);
  });

  it('validates with a schema that cannot describe itself, without indicators', async () => {
    const onSubmit = vi.fn();
    const validateOnly: FormSchema<{ name: string }> = {
      '~standard': {
        version: 1,
        vendor: 'test',
        validate: (value) => {
          const { name } = value as { name: string };
          return name
            ? { value: { name } }
            : { issues: [{ message: 'Enter a name', path: ['name'] }] };
        },
      },
    };

    render(
      <IressForm
        schema={validateOnly}
        defaultValues={{ name: '' }}
        onSubmit={onSubmit}
      >
        <IressFormField
          name="name"
          label="Name"
          render={(field) => <input {...field} />}
        />
        <IressFormField
          name="name"
          label="Shown as required"
          showAsRequired
          render={(field) => <input {...field} />}
        />
        <button type="submit">Save</button>
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(false);
    expect(isMarkedRequired('Shown as required')).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findAllByText('Enter a name')).not.toHaveLength(0);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('throws when given both a schema and a resolver', () => {
    vi.spyOn(console, 'error').mockImplementation(() => vi.fn());
    const props = {
      schema: profileSchema,
      resolver: zodResolver(profileSchema),
    } as unknown as IressFormProps<z.input<typeof profileSchema>>;

    expect(() => render(<IressForm {...props} />)).toThrow(
      'IressForm accepts either a schema or a resolver, not both.',
    );
    vi.restoreAllMocks();
  });

  it('throws when the schema does not implement Standard Schema', () => {
    vi.spyOn(console, 'error').mockImplementation(() => vi.fn());
    const props = {
      schema: { parse: vi.fn() },
    } as unknown as IressFormProps<z.input<typeof profileSchema>>;

    expect(() => render(<IressForm {...props} />)).toThrow(
      'IressForm schema must implement Standard Schema (https://standardschema.dev).',
    );
    vi.restoreAllMocks();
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

describe('IressForm with rules', () => {
  it.each([
    [true, true],
    ['Required', true],
    [{ value: true, message: 'Required' }, true],
    [{ value: false, message: 'Required' }, false],
    [false, false],
  ] as const)('shows rules.required %j as %s', (required, expected) => {
    render(
      <IressForm>
        <IressFormField
          name="name"
          label="Name"
          rules={{ required }}
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(expected);
  });

  it('uses showAsRequired over rules', () => {
    render(
      <IressForm>
        <IressFormField
          name="name"
          label="Name"
          rules={{ required: true }}
          showAsRequired={false}
          render={(field) => <input {...field} />}
        />
      </IressForm>,
    );

    expect(isMarkedRequired('Name')).toBe(false);
  });
});

import { useState } from 'react';
import { z } from 'zod';
import {
  IressButton,
  IressCheckbox,
  IressCheckboxGroup,
  IressForm,
  IressFormField,
  IressFormFieldset,
  IressInput,
  IressStack,
} from '@/main';

// Define the schema outside the component, so it is only created once.
const profileSchema = z.object({
  name: z.string().min(1, 'Enter your name'),
  preferredName: z.string().optional(),
  contact: z.object({
    email: z.email('Enter a valid email address'),
  }),
  interests: z.array(z.string()).min(1, 'Choose at least one interest'),
});

/**
 * Pass a schema to `IressForm` to validate the form.
 * Required indicators come from the schema: `preferredName` is optional, so it has none.
 */
export function FormSchemaValidation() {
  const [submitted, setSubmitted] = useState<z.output<typeof profileSchema>>();

  return (
    <IressStack gap="md">
      <IressForm
        schema={profileSchema}
        defaultValues={{
          name: '',
          preferredName: '',
          contact: { email: '' },
          interests: [],
        }}
        onSubmit={setSubmitted}
      >
        <IressFormField
          label="Name"
          name="name"
          render={(controlledProps) => <IressInput {...controlledProps} />}
        />
        <IressFormField
          label="Preferred name"
          name="preferredName"
          render={(controlledProps) => <IressInput {...controlledProps} />}
        />
        <IressFormField
          label="Email"
          name="contact.email"
          render={(controlledProps) => (
            <IressInput {...controlledProps} type="email" />
          )}
        />
        <IressFormFieldset
          label="Interests"
          name="interests"
          render={(controlledProps) => (
            <IressCheckboxGroup {...controlledProps}>
              <IressCheckbox value="investing">Investing</IressCheckbox>
              <IressCheckbox value="retirement">Retirement</IressCheckbox>
            </IressCheckboxGroup>
          )}
        />
        <IressButton type="submit" mode="primary">
          Save profile
        </IressButton>
      </IressForm>
      {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
    </IressStack>
  );
}

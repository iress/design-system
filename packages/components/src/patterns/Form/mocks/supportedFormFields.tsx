import {
  IressFormField,
  IressInput,
  IressSelect,
  IressIcon,
  IressCheckboxGroup,
  IressCheckbox,
  IressRadioGroup,
  IressRadio,
  IressAutocomplete,
  IressSlider,
  IressFormFieldset,
  IressTagInput,
} from '@/main';
import { searchStarWarsCharacters } from '@/mocks/starWars';
import { withJsxTransformer } from '@iress-oss/ids-storybook-config';

export const SUPPORTED_FORM_FIELDS = {
  IressInput: {
    formField: (
      <IressFormField
        key="IressInput"
        name="name"
        label="Name"
        rules={{ required: true }}
        render={(controlledProps) => (
          <IressInput {...controlledProps} data-component="IressInput" />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => <IressInput {...controlledProps} />`,
  },
  IressInputDate: {
    formField: (
      <IressFormField
        key="IressInputDate"
        name="date"
        label="Date"
        rules={{ required: true }}
        render={(controlledProps) => (
          <IressInput
            {...controlledProps}
            type="date"
            data-component="IressInputDate"
          />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => <IressInput {...controlledProps} type="date" />`,
  },
  IressSelect: {
    formField: (
      <IressFormField
        key="IressSelect"
        name="gender"
        label="Gender"
        rules={{
          required: true,
        }}
        render={(controlledProps) => (
          <IressSelect
            {...controlledProps}
            data-component="IressSelect"
            options={[
              {
                label: 'Male',
                value: 'male',
                prepend: <IressIcon name="male" />,
              },
              {
                label: 'Female',
                value: 'female',
                prepend: <IressIcon name="female" />,
              },
              {
                label: 'Other',
                value: 'other',
                prepend: <IressIcon name="agender" />,
              },
            ]}
          />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => (
      <IressSelect
        {...controlledProps}
        options={[
          {
            label: 'Male',
            value: 'male',
            prepend: <IressIcon name="male" />,
          },
          {
            label: 'Female',
            value: 'female',
            prepend: <IressIcon name="female" />,
          },
          {
            label: 'Other',
            value: 'other',
            prepend: <IressIcon name="agender" />,
          },
        ]} />
      )`,
  },
  IressCheckboxGroup: {
    formField: (
      <IressFormFieldset
        key="IressCheckboxGroup"
        name="hobbies"
        label="Hobbies"
        rules={{
          required: 'Select at least one hobby',
        }}
        render={(controlledProps) => (
          <IressCheckboxGroup
            {...controlledProps}
            data-component="IressCheckboxGroup"
          >
            <IressCheckbox value="reading">Reading</IressCheckbox>
            <IressCheckbox value="writing">Writing</IressCheckbox>
          </IressCheckboxGroup>
        )}
      />
    ),
    renderSnippet: `(controlledProps) => (
      <IressCheckboxGroup {...controlledProps}>
        <IressCheckbox value="reading">Reading</IressCheckbox>
        <IressCheckbox value="writing">Writing</IressCheckbox>
      </IressCheckboxGroup>
    )`,
  },
  IressRadioGroup: {
    formField: (
      <IressFormFieldset
        key="IressRadioGroup"
        name="food"
        label="Food of preference"
        rules={{
          required: 'Select at least one food of preference',
        }}
        render={(controlledProps) => (
          <IressRadioGroup
            {...controlledProps}
            data-component="IressRadioGroup"
          >
            <IressRadio value="steak">Steak</IressRadio>
            <IressRadio value="fish">Fish</IressRadio>
            <IressRadio value="salad">Salad</IressRadio>
          </IressRadioGroup>
        )}
      />
    ),
    renderSnippet: `(controlledProps) => (
      <IressRadioGroup {...controlledProps}>
        <IressRadio value="steak">Steak</IressRadio>
        <IressRadio value="fish">Fish</IressRadio>
        <IressRadio value="salad">Salad</IressRadio>
      </IressRadioGroup>
    )`,
  },
  IressCheckbox: {
    formField: (
      <IressFormField<{ terms: boolean }>
        key="IressCheckbox"
        name="terms"
        label="Terms and privacy policy"
        rules={{
          required:
            'You need to agree to the terms and conditions before proceeding',
        }}
        render={(controlledProps) => (
          <IressCheckbox {...controlledProps} data-component="IressCheckbox">
            I agree to the terms and conditions
          </IressCheckbox>
        )}
      />
    ),
    renderSnippet: `({ value, ...controlledProps }) => (
      <IressCheckbox {...controlledProps}>I agree to the terms and conditions</IressCheckbox>
    )`,
  },
  IressAutocomplete: {
    formField: (
      <IressFormField
        key="IressAutocomplete"
        name="star_wars_name"
        label="Your star wars name"
        hint="Type to copy an existing character's name"
        rules={{
          required: true,
        }}
        render={(controlledProps) => (
          <IressAutocomplete
            {...controlledProps}
            data-component="IressAutocomplete"
            options={searchStarWarsCharacters}
          />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => (
      <IressAutocomplete
        {...controlledProps}
        options={async (query: string) => {
          const response = await fetch(
            'https://swapi.py4e.com/api/people/?search=' +
              encodeURIComponent(query),
          );
          const data = (await response.json()) as {
            results: { name: string; gender: string }[];
          };

          return data.results.map((character) => ({
            label: character.name,
            value: character.name,
            meta: character.gender,
          }));
        }}
      />
    )`,
  },
  IressSlider: {
    formField: (
      <IressFormField
        key="IressSlider"
        name="pain_level"
        label="What's your pain level?"
        rules={{
          required: true,
        }}
        render={(controlledProps) => (
          <IressSlider {...controlledProps} data-component="IressSlider" />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => <IressSlider {...controlledProps} />`,
  },
  IressTagInput: {
    formField: (
      <IressFormField
        key="IressTagInput"
        name="email_domains"
        label="Favourite email domains"
        rules={{
          required: true,
        }}
        render={(controlledProps) => (
          <IressTagInput {...controlledProps} data-component="IressTagInput" />
        )}
      />
    ),
    renderSnippet: `(controlledProps) => <IressTagInput {...controlledProps} />`,
  },
};

export const SUPPORTED_CONTROLS = Object.keys(SUPPORTED_FORM_FIELDS);
export type SupportedControls = keyof typeof SUPPORTED_FORM_FIELDS;

/** Snippets for render functions used outside SUPPORTED_FORM_FIELDS. */
const EXTRA_RENDER_SNIPPETS: Record<string, string> = {
  IressInputReadonly: `(controlledProps) => <IressInput readOnly {...controlledProps} value="Luke Skywalker" />`,
};

export const withRenderSnippet = () =>
  withJsxTransformer({
    functionValue: (functionString: string) => {
      // data-component names the field in SUPPORTED_FORM_FIELDS or
      // EXTRA_RENDER_SNIPPETS. Production builds keep the attribute, not the
      // component names.
      const key = /"?data-component"?\s*[:=]\s*["'`]([\w-]+)["'`]/.exec(
        functionString,
      )?.[1];
      const snippets: Record<string, string> = {
        ...Object.fromEntries(
          Object.entries(SUPPORTED_FORM_FIELDS).map(([name, field]) => [
            name,
            field.renderSnippet,
          ]),
        ),
        ...EXTRA_RENDER_SNIPPETS,
      };

      return (key && snippets[key]) ?? functionString;
    },
    showFunctions: true,
  });

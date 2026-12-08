import { type Meta, type StoryObj } from '@storybook/react-vite';
import {
  IressForm,
  IressFormField,
  type IressFormFieldProps,
  IressInput,
} from '@/main';
import {
  disableArgTypes,
  mergeStorybookConfig,
  addToStorybookCategory,
  reactNodeArgType,
  withSource,
  stylingProps,
} from '@iress-oss/ids-storybook-config';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';
import { FormFieldSupplementary } from './mocks/FormFieldSupplementary';
import FormFieldSupplementarySource from './mocks/FormFieldSupplementary.tsx?raw';
import { withRenderSnippet } from '../mocks/supportedFormFields';

type Story = StoryObj<typeof IressFormField>;

const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root element wrapping the form field',
    testId: 'form-field',
  },
  {
    part: 'input',
    description: 'The controlled input rendered by the render prop',
    query: <code>getByLabelText('...')</code>,
    testId: 'form-field__input',
  },
];

export default {
  title: 'Patterns/Form/FormField',
  component: IressFormField,
  parameters: {
    idsConfig: { testMeta },
    ...withRenderSnippet(),
  },
  args: {
    label: 'Label',
    name: 'field',
    render: (controlledProps) => (
      <IressInput {...controlledProps} data-component="IressInput" />
    ),
  },
  argTypes: {
    ...mergeStorybookConfig(
      disableArgTypes(['render']),
      addToStorybookCategory<IressFormFieldProps>('React Hook Forms', [
        'control',
        'defaultValue',
        'shouldUnregister',
      ]),
      addToStorybookCategory<IressFormFieldProps>('Field props', [
        'error',
        'errorMessages',
        'hiddenLabel',
        'hint',
      ]),
      {
        label: reactNodeArgType,
        error: reactNodeArgType,
        supplementary: reactNodeArgType,
        ...stylingProps,
      },
    ),
  },
  decorators: [
    (Story) => (
      <IressForm>
        <Story />
      </IressForm>
    ),
  ],
} as Meta<typeof IressFormField>;

export const Default: Story = {};

export const RenderSupplementary: Story = {
  name: 'Supplementary content',
  render: (args) => <FormFieldSupplementary {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(FormFieldSupplementarySource, { stripImports: true }),
  },
};

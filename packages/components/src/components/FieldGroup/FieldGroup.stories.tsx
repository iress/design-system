import { type StoryObj, type Meta } from '@storybook/react-vite';
import { IressFieldGroup } from './FieldGroup';
import {
  IressButton,
  IressField,
  type IressFieldProps,
  IressIcon,
  IressInput,
  type IressInputProps,
  IressPopover,
  IressReadonly,
  IressSelect,
} from '@/main';
import { type ComponentProps } from 'react';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';
import {
  disableArgTypes,
  STORYBOOK_ONLY_CATEGORY,
  reactNodeArgType,
  stylingProps,
} from '@iress-oss/ids-storybook-config';

interface FieldAndInputProps {
  field: IressFieldProps;
  input: IressInputProps;
}

type IressFieldGroupPropsAndCustomArgs = ComponentProps<
  typeof IressFieldGroup
> & {
  inputs: FieldAndInputProps[];
};

type Story = StoryObj<IressFieldGroupPropsAndCustomArgs>;

const defaultInputs: FieldAndInputProps[] = [
  {
    field: {
      htmlFor: 'title',
      label: 'Title',
    },
    input: {
      id: 'title',
      name: 'title',
      type: 'text',
      width: '2',
    },
  },
  {
    field: {
      htmlFor: 'firstName',
      label: 'First name',
      required: true,
    },
    input: {
      id: 'firstName',
      name: 'firstName',
      required: true,
      type: 'text',
    },
  },
  {
    field: {
      htmlFor: 'lastName',
      label: 'Last name',
      required: true,
    },
    input: {
      id: 'lastName',
      name: 'lastName',
      required: true,
      type: 'text',
    },
  },
];

const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root fieldset element of the field group',
    query: (
      <code>
        getByRole('group', {'{'} name: 'label' {'}'})
      </code>
    ),
    testId: 'field-group',
  },
  {
    part: 'legend',
    description: 'The legend/label of the field group',
    query: <code>getByText('...')</code>,
    testId: 'field-group__legend',
  },
  {
    part: 'hint',
    description: 'The hint text of the field group',
    testId: 'field-group__hint',
  },
  {
    part: 'error',
    description: 'The error message of the field group',
    testId: 'field-group__error',
  },
];

export default {
  title: 'Components/FieldGroup',
  argTypes: {
    ...disableArgTypes(['children']),
    error: reactNodeArgType,
    hint: reactNodeArgType,
    supplementary: reactNodeArgType,
    ...stylingProps,
    inputs: {
      name: 'Input settings',
      type: 'array',
      table: {
        category: STORYBOOK_ONLY_CATEGORY,
      },
      defaultValue: defaultInputs,
    },
  },
  component: IressFieldGroup,
  tags: ['updated'],
  parameters: {
    idsConfig: { testMeta },
    docs: {
      description: {
        component:
          'Groups related form fields together with a shared label, hint, and error state using a fieldset/legend pattern.',
      },
    },
  },
} as Meta<typeof IressFieldGroup>;

export const Default: Story = {
  args: {
    label: 'Full name',
    inputs: defaultInputs,
  },
  render: ({ inputs, ...args }) => (
    <IressFieldGroup {...args}>
      {inputs?.map(({ field, input }: FieldAndInputProps, index) => (
        <IressField key={field.htmlFor ?? index} {...field}>
          <IressInput {...input} />
        </IressField>
      ))}
    </IressFieldGroup>
  ),
};

export const Inline: Story = {
  ...Default,
  args: {
    ...Default.args,
    inline: true,
  },
  render: (_args) => (
    <IressFieldGroup label="Full name" inline>
      <IressField label="First name" htmlFor="firstName">
        <IressInput id="firstName" />
      </IressField>
      <IressField label="Last name" htmlFor="lastName">
        <IressInput id="lastName" />
      </IressField>
    </IressFieldGroup>
  ),
};

export const InlineSink: Story = {
  ...Default,
  args: {
    ...Default.args,
    inline: true,
  },
  render: (args) => (
    <form>
      <IressFieldGroup {...{ ...args, inputs: undefined }}>
        <IressField label="Emoji" htmlFor="emoji">
          <IressSelect
            width="2"
            id="emoji"
            options={[
              { label: '🐶', value: 'dog' },
              { label: '🐱', value: 'cat' },
              { label: '🐭', value: 'mouse' },
            ]}
            container={document.body}
          />
        </IressField>

        <IressField label="Title" htmlFor="title">
          <IressSelect
            native
            width="2"
            id="title"
            options={[
              { label: 'Mr', value: 'mr' },
              { label: 'Mrs', value: 'mrs' },
              { label: 'Miss', value: 'miss' },
            ]}
          />
        </IressField>

        <IressField label="First name" htmlFor="firstName" required>
          <IressInput id="firstName" required />
        </IressField>

        <IressField label="Last name" htmlFor="lastName" required>
          <IressInput id="lastName" required />
        </IressField>

        <IressButton type="submit">Submit</IressButton>

        <IressPopover
          activator={
            <IressButton>
              <IressIcon name="cog" />
            </IressButton>
          }
        >
          Settings goes here
        </IressPopover>
      </IressFieldGroup>
    </form>
  ),
};

export const InlineAndReadonly: Story = {
  ...Default,
  args: {
    ...Default.args,
    inline: true,
  },
  render: (args) => (
    <form>
      <IressFieldGroup {...{ ...args, inputs: undefined }}>
        <IressField label="Title" htmlFor="title">
          <IressSelect
            width="2"
            id="title"
            options={[
              { label: 'Mr', value: 'mr' },
              { label: 'Mrs', value: 'mrs' },
              { label: 'Miss', value: 'miss' },
            ]}
          />
        </IressField>

        <IressField label="First name" htmlFor="firstName" required>
          <IressInput id="firstName" required />
        </IressField>

        <IressField label="Last name" htmlFor="lastName">
          <IressReadonly id="lastName" value="Skywalker" />
        </IressField>

        <IressButton type="submit">Submit</IressButton>

        <IressPopover
          activator={
            <IressButton>
              <IressIcon name="cog" />
            </IressButton>
          }
        >
          Settings goes here
        </IressPopover>
      </IressFieldGroup>
    </form>
  ),
};

export const Join: Story = {
  ...Default,
  args: {
    ...Default.args,
    join: true,
  },
  render: (_args) => (
    <IressFieldGroup label="Full name" join>
      <IressField label="First name" htmlFor="firstName">
        <IressInput id="firstName" />
      </IressField>
      <IressField label="Last name" htmlFor="lastName">
        <IressInput id="lastName" />
      </IressField>
    </IressFieldGroup>
  ),
};

export const JoinSink: Story = {
  ...InlineSink,
  args: {
    ...InlineSink.args,
    join: true,
  },
  render: (_args) => (
    <form>
      <IressFieldGroup label="Full name" inline join>
        <IressField label="Emoji" htmlFor="emoji">
          <IressSelect
            width="2"
            id="emoji"
            options={[
              { label: '🐶', value: 'dog' },
              { label: '🐱', value: 'cat' },
              { label: '🐭', value: 'mouse' },
            ]}
            container={document.body}
          />
        </IressField>

        <IressField label="First name" htmlFor="firstName" required>
          <IressInput id="firstName" required />
        </IressField>

        <IressField label="Last name" htmlFor="lastName" required>
          <IressInput id="lastName" required />
        </IressField>

        <IressButton type="submit">Submit</IressButton>
      </IressFieldGroup>
    </form>
  ),
};

export const JoinAndReadonly: Story = {
  ...InlineAndReadonly,
  args: {
    ...InlineAndReadonly.args,
    join: true,
  },
};

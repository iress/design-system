import { type StoryObj, type Meta } from '@storybook/react-vite';
import { IressFieldGroup } from './FieldGroup';
import {
  IressField,
  type IressFieldProps,
  IressInput,
  type IressInputProps,
} from '@/main';
import { type ComponentProps } from 'react';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';
import {
  disableArgTypes,
  STORYBOOK_ONLY_CATEGORY,
  reactNodeArgType,
  stylingProps,
  withSource,
} from '@iress-oss/ids-storybook-config';
import { FieldGroupInlineSink } from './mocks/FieldGroupInlineSink';
import FieldGroupInlineSinkSource from './mocks/FieldGroupInlineSink.tsx?raw';
import { FieldGroupInlineAndReadonly } from './mocks/FieldGroupInlineAndReadonly';
import FieldGroupInlineAndReadonlySource from './mocks/FieldGroupInlineAndReadonly.tsx?raw';
import { FieldGroupJoinSink } from './mocks/FieldGroupJoinSink';
import FieldGroupJoinSinkSource from './mocks/FieldGroupJoinSink.tsx?raw';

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
  args: {
    label: 'Full name',
    inline: true,
  },
  render: (args) => (
    <IressFieldGroup {...args}>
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
  render: (args) => <FieldGroupInlineSink {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(FieldGroupInlineSinkSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const InlineAndReadonly: Story = {
  render: (args) => <FieldGroupInlineAndReadonly {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(FieldGroupInlineAndReadonlySource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Join: Story = {
  args: {
    label: 'Full name',
    join: true,
  },
  render: (args) => (
    <IressFieldGroup {...args}>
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
  render: (args) => <FieldGroupJoinSink {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(FieldGroupJoinSinkSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const JoinAndReadonly: Story = {
  ...InlineAndReadonly,
  args: {
    ...InlineAndReadonly.args,
    join: true,
  },
};

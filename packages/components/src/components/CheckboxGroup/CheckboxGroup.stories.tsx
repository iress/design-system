import { type Meta, type StoryObj } from '@storybook/react-vite';
import { CheckboxGroupCustomLayout } from './mocks/CheckboxGroupCustomLayout';
import CheckboxGroupCustomLayoutSource from './mocks/CheckboxGroupCustomLayout.tsx?raw';
import { CheckboxGroupHiddenCheckboxes } from './mocks/CheckboxGroupHiddenCheckboxes';
import CheckboxGroupHiddenCheckboxesSource from './mocks/CheckboxGroupHiddenCheckboxes.tsx?raw';
import { IressCheckboxGroup } from '.';
import { CheckboxGroupUsingState } from './mocks/CheckboxGroupUsingState';
import CheckboxGroupUsingStateSource from './mocks/CheckboxGroupUsingState.tsx?raw';
import { CheckboxGroupLayout } from './mocks/CheckboxGroupLayout';
import CheckboxGroupLayoutSource from './mocks/CheckboxGroupLayout.tsx?raw';
import { CheckboxGroupTable } from './mocks/CheckboxGroupTable';
import CheckboxGroupTableSource from './mocks/CheckboxGroupTable.tsx?raw';
import { IressCheckbox } from '../Checkbox/Checkbox';
import {
  componentStoryMeta,
  disableArgTypes,
  withSource,
  reactNodeArgType,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

type Story = StoryObj<typeof IressCheckboxGroup>;

export default {
  title: 'Components/CheckboxGroup',
  component: IressCheckboxGroup,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      children: reactNodeArgType,
    },
  }),
} as Meta<typeof IressCheckboxGroup>;

export const Default: Story = {
  args: {
    name: 'preferences',
    children: [
      <IressCheckbox key={1} value="lemon-drizzle">
        Lemon drizzle
      </IressCheckbox>,
      <IressCheckbox key={2} value="victoria-sponge">
        Victoria Sponge
      </IressCheckbox>,
      <IressCheckbox key={3} value="carrot-cake">
        Carrot Cake
      </IressCheckbox>,
    ],
  },
};

export const CheckboxChildren: Story = {
  args: {
    name: 'let-them-eat-cake',
    children: [
      <IressCheckbox key={1} value="lemon-drizzle">
        Lemon drizzle
      </IressCheckbox>,
      <IressCheckbox key={2} value="victoria-sponge">
        Victoria Sponge
      </IressCheckbox>,
      <IressCheckbox key={3} value="carrot-cake">
        Carrot Cake
      </IressCheckbox>,
    ],
  },
};

export const DefaultChecked: Story = {
  args: {
    name: 'let-them-eat-cake',
    children: [
      <IressCheckbox key={1} value="lemon-drizzle">
        Lemon drizzle
      </IressCheckbox>,
      <IressCheckbox key={2} value="victoria-sponge">
        Victoria Sponge
      </IressCheckbox>,
      <IressCheckbox key={3} value="carrot-cake">
        Carrot Cake
      </IressCheckbox>,
    ],
    defaultValue: ['lemon-drizzle', 'victoria-sponge'],
  },
};

export const Controlled: Story = {
  render: (args) => <CheckboxGroupUsingState {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(CheckboxGroupUsingStateSource, { stripImports: true }),
  },
};

export const Layout: Story = {
  render: (args) => <CheckboxGroupLayout {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(CheckboxGroupLayoutSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const HiddenCheckboxes: Story = {
  render: (args) => <CheckboxGroupHiddenCheckboxes {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(CheckboxGroupHiddenCheckboxesSource, { stripImports: true }),
  },
};

export const CustomCheckboxGroupLayout: Story = {
  render: (args) => <CheckboxGroupCustomLayout {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(CheckboxGroupCustomLayoutSource, { stripImports: true }),
  },
};

export const ReadOnly: Story = {
  args: {
    name: 'let-them-eat-cake',
    children: [
      <IressCheckbox key={1} value="lemon-drizzle">
        Lemon drizzle
      </IressCheckbox>,
      <IressCheckbox key={2} value="victoria-sponge">
        Victoria Sponge
      </IressCheckbox>,
      <IressCheckbox key={3} value="carrot-cake">
        Carrot Cake
      </IressCheckbox>,
    ],
    defaultValue: ['lemon-drizzle', 'victoria-sponge'],
    readOnly: true,
  },
};

export const Touch: Story = {
  args: {
    name: 'let-them-eat-cake',
    children: [
      <IressCheckbox key={1} value="lemon-drizzle">
        Lemon drizzle
      </IressCheckbox>,
      <IressCheckbox key={2} value="victoria-sponge">
        Victoria Sponge
      </IressCheckbox>,
      <IressCheckbox key={3} value="carrot-cake">
        Carrot Cake
      </IressCheckbox>,
    ],
    defaultValue: ['lemon-drizzle', 'victoria-sponge'],
    variant: 'touch',
  },
};

export const Table: Story = {
  tags: ['recipe'],
  argTypes: {
    ...disableArgTypes(['children', 'layout', 'name', 'onChange', 'value']),
  },
  render: (args) => <CheckboxGroupTable {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(CheckboxGroupTableSource, { stripImports: true }),
  },
};

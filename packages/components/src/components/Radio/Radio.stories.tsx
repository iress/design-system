import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressRadio } from '.';
import {
  componentStoryMeta,
  reactNodeArgType,
  withSource,
  optionsArgType,
} from '@iress-oss/ids-storybook-config';
import { CHECKBOX_VARIANTS } from '../Checkbox/Checkbox.constants';
import componentMeta from './meta';

import { RadioVariants } from './mocks/RadioVariants';
import RadioVariantsSource from './mocks/RadioVariants.tsx?raw';
import { RadioReadOnly } from './mocks/RadioReadOnly';
import RadioReadOnlySource from './mocks/RadioReadOnly.tsx?raw';

type Story = StoryObj<typeof IressRadio>;

export default {
  title: 'Components/Radio',
  component: IressRadio,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      heading: reactNodeArgType,
      variant: optionsArgType(CHECKBOX_VARIANTS),

      children: reactNodeArgType,
    },
  }),
} as Meta<typeof IressRadio>;

export const Default: Story = {
  args: {
    children: 'Radio button',
  },
};

export const Checked: Story = {
  args: {
    checked: true,
    children: 'Checked radio button',
  },
};

export const ReadOnly: Story = {
  render: (args) => <RadioReadOnly {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RadioReadOnlySource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Variants: Story = {
  render: (args) => <RadioVariants {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RadioVariantsSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

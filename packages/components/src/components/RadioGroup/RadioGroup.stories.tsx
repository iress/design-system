import { type Meta, type StoryObj } from '@storybook/react-vite';
import { RadioGroupCustomLayout } from './mocks/RadioGroupCustomLayout';
import RadioGroupCustomLayoutSource from './mocks/RadioGroupCustomLayout.tsx?raw';
import { RadioGroupHiddenRadioButtons } from './mocks/RadioGroupHiddenRadioButtons';
import RadioGroupHiddenRadioButtonsSource from './mocks/RadioGroupHiddenRadioButtons.tsx?raw';
import { IressRadioGroup } from '.';
import { IressRadio } from '../Radio';
import {
  componentStoryMeta,
  disableArgTypes,
  withSource,
  reactNodeArgType,
  customTypeArgType,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

import { RadioGroupLayout } from './mocks/RadioGroupLayout';
import RadioGroupLayoutSource from './mocks/RadioGroupLayout.tsx?raw';

type Story = StoryObj<typeof IressRadioGroup>;

export default {
  title: 'Components/RadioGroup',
  component: IressRadioGroup,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      ...disableArgTypes(['children', 'onChange']),
      children: reactNodeArgType,
      onChange: {
        ...disableArgTypes(['onChange']).onChange,
        ...customTypeArgType(
          '(e: ChangeEvent<HTMLInputElement>, value?: FormControlValue) => void',
        ),
      },
    },
  }),
} as Meta<typeof IressRadioGroup>;

export const Default: Story = {
  args: {
    name: 'survey',
    children: [
      <IressRadio value="google" key="google">
        Google
      </IressRadio>,
      <IressRadio value="newspaper" key="newspaper">
        Newspaper
      </IressRadio>,
      <IressRadio value="friend" key="friend">
        Friend
      </IressRadio>,
      <IressRadio value="other" key="other">
        Other
      </IressRadio>,
    ],
  },
};

export const RadioChildren: Story = {
  args: {
    children: [
      <IressRadio value="google" key="google">
        Google
      </IressRadio>,
      <IressRadio value="newspaper" key="newspaper">
        Newspaper
      </IressRadio>,
      <IressRadio value="friend" key="friend">
        Friend
      </IressRadio>,
      <IressRadio value="other" key="other">
        Other
      </IressRadio>,
    ],
  },
};

export const RadioSelection: Story = {
  args: {
    children: [
      <IressRadio value="google" key="google">
        Google
      </IressRadio>,
      <IressRadio value="newspaper" key="newspaper">
        Newspaper
      </IressRadio>,
      <IressRadio value="friend" key="friend">
        Friend
      </IressRadio>,
      <IressRadio value="other" key="other">
        Other
      </IressRadio>,
    ],
    defaultValue: 'newspaper',
  },
};

export const Layout: Story = {
  render: (args) => <RadioGroupLayout {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RadioGroupLayoutSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const HiddenRadioButtons: Story = {
  render: (args) => <RadioGroupHiddenRadioButtons {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RadioGroupHiddenRadioButtonsSource, { stripImports: true }),
  },
};

export const CustomRadioGroupLayout: Story = {
  render: (args) => <RadioGroupCustomLayout {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RadioGroupCustomLayoutSource, { stripImports: true }),
  },
};

export const ReadOnly: Story = {
  args: {
    children: [
      <IressRadio value="google" key="google">
        Google
      </IressRadio>,
      <IressRadio value="newspaper" key="newspaper">
        Newspaper
      </IressRadio>,
      <IressRadio value="friend" key="friend">
        Friend
      </IressRadio>,
      <IressRadio value="other" key="other">
        Other
      </IressRadio>,
    ],
    defaultValue: 'newspaper',
    readOnly: true,
  },
};

export const Touch: Story = {
  args: {
    children: [
      <IressRadio value="google" key="google">
        Google
      </IressRadio>,
      <IressRadio value="newspaper" key="newspaper">
        Newspaper
      </IressRadio>,
      <IressRadio value="friend" key="friend">
        Friend
      </IressRadio>,
      <IressRadio value="other" key="other">
        Other
      </IressRadio>,
    ],
    defaultValue: 'newspaper',
    variant: 'touch',
  },
};

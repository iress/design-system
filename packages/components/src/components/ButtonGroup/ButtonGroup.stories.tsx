import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressButtonGroup, type IressButtonGroupProps } from '.';
import { IressButton } from '../Button/Button';
import { IressTooltip } from '../Tooltip';
import { IressIcon } from '../Icon';
import { IressText } from '../Text';
import { IressDivider } from '../Divider';
import {
  componentStoryMeta,
  reactNodeArgType,
  withSource,
  booleanArgType,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';
import { ButtonGroupOnChange } from './mocks/ButtonGroupOnChange';
import ButtonGroupOnChangeSource from './mocks/ButtonGroupOnChange.tsx?raw';

type Story = StoryObj<IressButtonGroupProps<string>>;
type MultipleStory = StoryObj<IressButtonGroupProps<string, true>>;

export default {
  title: 'Components/ButtonGroup',
  component: IressButtonGroup,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      multiple: booleanArgType,

      children: reactNodeArgType,
    },
  }),
} as Meta<typeof IressButtonGroup>;

export const Default: Story = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
    ],
    label: 'Options',
  },
};

export const ButtonChildren: Story = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    label: 'Button group',
  },
};

export const RichButtons: Story = {
  args: {
    children: [
      <IressTooltip key="left" tooltipText="Left">
        <IressButton value="left">
          <IressIcon name="align-left" screenreaderText="Left" />
        </IressButton>
      </IressTooltip>,
      <IressTooltip key="center" tooltipText="Center">
        <IressButton value="center">
          <IressIcon name="align-center" screenreaderText="Center" />
        </IressButton>
      </IressTooltip>,
      <IressTooltip key="right" tooltipText="Right">
        <IressButton value="right">
          <IressIcon name="align-right" screenreaderText="Right" />
        </IressButton>
      </IressTooltip>,
      <IressDivider key="divider" vertical mx="xs" />,
      <IressTooltip key="justify" tooltipText="Justify">
        <IressButton value="justify">
          <IressIcon name="align-justify" screenreaderText="Justify" />
        </IressButton>
      </IressTooltip>,
    ],
    label: 'Text alignment',
  },
};

export const MultiSelect: MultipleStory = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    multiple: true,
    label: 'Multiple options can be selected',
  },
};

export const SelectedSingle: Story = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    defaultSelected: 'Option 2',
    label: 'Selected option for single select',
  },
};

export const SelectedMultiple: MultipleStory = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    multiple: true,
    defaultSelected: ['Option 2', 'Option 4'],
    label: 'Selected option for multi-select',
  },
};

export const OnChange: Story = {
  render: (args) => <ButtonGroupOnChange {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonGroupOnChangeSource, { stripImports: true }),
  },
};

export const HiddenLabel: Story = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    label: 'Button group',
    hiddenLabel: true,
  },
};

export const HeadingLabel: Story = {
  args: {
    children: [
      <IressButton key="1">Option 1</IressButton>,
      <IressButton key="2">Option 2</IressButton>,
      <IressButton key="3">Option 3</IressButton>,
      <IressButton key="4">Option 4</IressButton>,
    ],
    label: <IressText element="h2">Heading as label</IressText>,
  },
};

export const Compact: Story = {
  args: {
    children: [
      <IressButton key="list" value="list">
        List
      </IressButton>,
      <IressButton key="board" value="board">
        Board
      </IressButton>,
    ],
    compact: true,
    defaultSelected: 'list',
    label: 'View',
    hiddenLabel: true,
  },
};

export const CompactDisabled: Story = {
  args: {
    children: [
      <IressButton key="list" value="list">
        List
      </IressButton>,
      <IressButton key="board" value="board">
        Board
      </IressButton>,
      <IressButton key="calendar" value="calendar" disabled>
        Calendar
      </IressButton>,
    ],
    compact: true,
    defaultSelected: 'list',
    label: 'View',
    hiddenLabel: true,
  },
};

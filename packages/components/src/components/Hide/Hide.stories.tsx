import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressHide } from '.';
import { IressStack } from '../Stack';
import { IressText } from '../Text';
import {
  componentStoryMeta,
  disableArgTypes,
  reactNodeArgType,
  withBreakpointLabel,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';
import { BREAKPOINT_DETAILS, BREAKPOINTS, IressTable } from '@/main';

type Story = StoryObj<typeof IressHide>;

export default {
  title: 'Components/Hide',
  component: IressHide,
  tags: ['caution:srOnly, hideFrom and hideBelow props'],
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      children: reactNodeArgType,
    },
  }),
} as Meta<typeof IressHide>;

export const Default: Story = {
  args: {
    children: 'Content to hide',
    hiddenOn: {
      xs: true,
      lg: false,
    },
  },
};

export const HiddenOn: Story = {
  ...Default,
  args: {},
  argTypes: {
    ...disableArgTypes(['children', 'hiddenOn']),
  },
  decorators: [withBreakpointLabel()],
  render: (args) => (
    <IressStack gap="spacing.1">
      <IressHide {...args} hiddenOn={{ xs: true }}>
        <IressText>This text is hidden on xs screens and above.</IressText>
      </IressHide>
      <IressHide {...args} hiddenOn={{ md: true }}>
        <IressText color="colour.system.success.text">
          This text is hidden on md screens and above.
        </IressText>
      </IressHide>
      <IressHide {...args} hiddenOn={{ xs: true, lg: false }}>
        <IressText color="colour.system.danger.text">
          This text is hidden on md screens and below.
        </IressText>
      </IressHide>
      <IressHide {...args} hiddenOn={{ xs: true, sm: false }}>
        <IressText color="colour.system.info.text">
          This text is hidden on xs screens only.
        </IressText>
      </IressHide>
      <IressHide {...args} hiddenOn={{ xl: true, xxl: false }}>
        <IressText color="colour.neutral.70">
          This text is hidden on xl screens only.
        </IressText>
      </IressHide>
    </IressStack>
  ),
};

export const VisuallyHidden: Story = {
  ...HiddenOn,
  args: {
    visuallyHidden: true,
  },
  render: (args) => (
    <IressStack gap="spacing.1">
      <IressHide {...args} hiddenOn={{ xs: true }}>
        <IressText>
          This text is visually hidden on xs screens and above.
        </IressText>
      </IressHide>
      <IressHide {...args} hiddenOn={{ md: true }}>
        <IressText color="colour.system.success.text">
          This text is visually hidden on md screens and above.
        </IressText>
      </IressHide>
    </IressStack>
  ),
};

export const BreakpointTable: Story = {
  parameters: {
    docs: {
      description: {
        component: 'This table shows the expected',
      },
    },
  },
  render: (args) => (
    <IressTable
      {...args}
      caption="Hide breakpoints"
      rows={BREAKPOINTS.map((breakpoint) => ({
        breakpoint: <code>{breakpoint}</code>,
        screenWidths: (
          <span>
            Above {BREAKPOINT_DETAILS[breakpoint].minScreenWidth} (inclusive)
          </span>
        ),
      }))}
    />
  ),
  decorators: [withBreakpointLabel()],
  tags: ['reference'],
};

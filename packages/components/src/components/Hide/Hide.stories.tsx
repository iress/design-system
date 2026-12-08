import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressHide } from '.';
import {
  componentStoryMeta,
  disableArgTypes,
  reactNodeArgType,
  withBreakpointLabel,
  withSource,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';
import { BREAKPOINT_DETAILS, BREAKPOINTS, IressTable } from '@/main';
import { HideHiddenOn } from './mocks/HideHiddenOn';
import HideHiddenOnSource from './mocks/HideHiddenOn.tsx?raw';
import { HideVisuallyHidden } from './mocks/HideVisuallyHidden';
import HideVisuallyHiddenSource from './mocks/HideVisuallyHidden.tsx?raw';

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
  argTypes: {
    ...disableArgTypes(['children', 'hiddenOn']),
  },
  decorators: [withBreakpointLabel()],
  render: (args) => <HideHiddenOn {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(HideHiddenOnSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const VisuallyHidden: Story = {
  decorators: [withBreakpointLabel()],
  render: (args) => <HideVisuallyHidden {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(HideVisuallyHiddenSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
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

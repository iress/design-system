import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressPopoverProvider } from '.';
import { App as AppWithPopoverProvider } from './mocks/AppWithPopoverProvider';
import AppWithPopoverProviderSource from './mocks/AppWithPopoverProvider.tsx?raw';
import {
  disableArgTypes,
  stylingProps,
  withSource,
} from '@iress-oss/ids-storybook-config';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';

// The story renders a mock with no props, so its args are not component props
type Story = StoryObj<Record<string, unknown>>;

const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root element of the popover provider',
    testId: 'popover-provider',
  },
];

export default {
  title: 'Components/Popover/Provider',
  component: IressPopoverProvider,
  argTypes: {
    ...disableArgTypes(['children', 'container']),
    ...stylingProps,
  },
  parameters: {
    idsConfig: { testMeta },
    docs: {
      description: {
        component:
          'Provides a context-based API for managing popovers declaratively via the usePopover hook.',
      },
    },
    actions: {
      disable: true,
    },
  },
  tags: ['beta'],
} as Meta<typeof IressPopoverProvider>;

export const Provider: Story = {
  render: (args) => <AppWithPopoverProvider {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AppWithPopoverProviderSource, { stripImports: true }),
  },
};

import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressTab, IressTabSet } from '.';
import { IressStack } from '../Stack';
import {
  IressExpander,
  IressIcon,
  IressInline,
  IressPanel,
  IressPill,
  IressText,
} from '../../main';
import { TabsUsingState } from './mocks/TabsUsingState';
import TabsUsingStateSource from './mocks/TabsUsingState.tsx?raw';
import { TabsLazyLoading } from './mocks/TabsLazyLoading';
import TabsLazyLoadingSource from './mocks/TabsLazyLoading.tsx?raw';
import { TabsWithDynamicBadge } from './mocks/TabsWithDynamicBadge';
import TabsWithDynamicBadgeSource from './mocks/TabsWithDynamicBadge.tsx?raw';
import { TabsWithPills } from './mocks/TabsWithPills';
import TabsWithPillsSource from './mocks/TabsWithPills.tsx?raw';
import { TabsWithStatusPills } from './mocks/TabsWithStatusPills';
import TabsWithStatusPillsSource from './mocks/TabsWithStatusPills.tsx?raw';
import {
  disableArgTypes,
  mergeStorybookConfig,
  withTransformedRawSource,
  reactNodeArgType,
  stylingProps,
} from '@iress-oss/ids-storybook-config';
import { useState } from 'react';

type Story = StoryObj<typeof IressTabSet>;

export default {
  title: 'Components/TabSet',
  component: IressTabSet,
  argTypes: {
    ...mergeStorybookConfig(disableArgTypes(['children']), {
      children: reactNodeArgType,
    }),
    ...stylingProps,
  },
  tags: ['updated'],
} as Meta<typeof IressTabSet>;

export const Default: Story = {};

export const TabNavigation: Story = {
  args: {
    children: [
      <IressTab key="iress" label="Iress" href="https://iress.com" />,
      <IressTab key="google" label="Google" href="https://google.com" />,
    ],
  },
};

export const Panels: Story = {
  args: {
    children: [
      <IressTab key="address" label="Address">
        Address information goes here
      </IressTab>,
      <IressTab key="employment" label="Employment">
        Employment information goes here
      </IressTab>,
      <IressTab key="history" label="History">
        Medical history goes here
      </IressTab>,
    ],
  },
};

export const DefaultSelected: Story = {
  ...Panels,
  args: {
    ...TabNavigation.args,
    defaultSelected: 1,
  },
};

export const Controlled: Story = {
  ...Panels,
  argTypes: {
    ...disableArgTypes(['children', 'selected']),
  },
  render: (args) => <TabsUsingState {...args} />,
  parameters: {
    ...withTransformedRawSource(TabsUsingStateSource, 'IressTabSetProps', [
      'children',
    ]),
  },
};

export const Layout: Story = {
  ...Panels,
  argTypes: {
    ...disableArgTypes(['layout']),
  },
  render: (args) => (
    <IressStack gap="md">
      <IressPanel>
        <IressText element="h2">top-left</IressText>
        <IressTabSet {...args} layout="top-left" />
      </IressPanel>
      <IressPanel>
        <IressText element="h2">top-center</IressText>
        <IressTabSet {...args} layout="top-center" />
      </IressPanel>
      <IressPanel>
        <IressText element="h2">top-right</IressText>
        <IressTabSet {...args} layout="top-right" />
      </IressPanel>
      <IressPanel>
        <IressText element="h2">top-stretch</IressText>
        <IressTabSet {...args} layout="top-stretch" />
      </IressPanel>
    </IressStack>
  ),
};

export const LazyLoading: Story = {
  args: {
    defaultSelected: 2,
  },
  render: (args) => <TabsLazyLoading {...args} />,
  parameters: {
    ...withTransformedRawSource(TabsLazyLoadingSource, 'IressTabSetProps', [
      'children',
    ]),
  },
};

export const TabsWithBadges: Story = {
  args: {
    children: [
      <IressTab
        key="address"
        label={
          <>
            Address <IressPill ml="xs">3</IressPill>
          </>
        }
      >
        Address information goes here{' '}
      </IressTab>,
      <IressTab
        key="employment"
        label={
          <IressInline gap="sm" verticalAlign="middle" noWrap>
            <IressIcon name="user" /> Employment
          </IressInline>
        }
      >
        Employment information goes here
      </IressTab>,
      <IressTab key="history" label="History">
        Medical history goes here
      </IressTab>,
    ],
  },
};

/**
 * Use the `pill` prop of `IressTab` to show a short count after the label. The
 * tab styles the pill for every state, so it stays readable on the active
 * tab, and keeps it compact so it reads as part of the tab.
 */
export const Pills: Story = {
  render: (args) => <TabsWithPills {...args} />,
  parameters: {
    controls: { disable: true },
    ...withTransformedRawSource(TabsWithPillsSource, 'IressTabSetProps', [
      'children',
    ]),
  },
};

/**
 * Pass an object to `pill` with a `mode` to give the pill a status colour when the count needs
 * attention, such as `danger` for overdue items. Status pills keep their colour
 * on the active tab. Make sure the label also says why, as colour alone is not
 * enough.
 */
export const PillStatus: Story = {
  render: (args) => <TabsWithStatusPills {...args} />,
  parameters: {
    controls: { disable: true },
    ...withTransformedRawSource(TabsWithStatusPillsSource, 'IressTabSetProps', [
      'children',
    ]),
  },
};

export const DynamicBadge: Story = {
  render: (args) => <TabsWithDynamicBadge {...args} />,
  parameters: {
    ...withTransformedRawSource(
      TabsWithDynamicBadgeSource,
      'IressTabSetProps',
      ['children'],
    ),
    docs: {
      description: {
        story:
          'Toggle the pill on the active tab to see the active indicator resize and reposition automatically. This demonstrates that `ResizeObserver` correctly tracks tab size changes at runtime.',
      },
    },
  },
};

export const DynamicLabels: Story = {
  name: 'Bug: Label changes on selection',
  render: function DynamicLabels(args) {
    const [selected, setSelected] = useState(0);
    return (
      <IressTabSet
        {...args}
        selected={selected}
        onChange={({ index }) => setSelected(index)}
      >
        {['Overview', 'Summary', 'Details'].map((label, index) => (
          <IressTab
            key={label}
            label={selected === index ? `${label} (AUD)` : label}
          />
        ))}
      </IressTabSet>
    );
  },
  parameters: {
    docs: {
      description: {
        story: `
**Problem:** Selecting a tab expands its label, leaving the hover indicator
at the previous size and producing a split-colour appearance.

**Expected:** Both indicators follow the resized tab.

**How to test:** Click Summary or Details and keep the pointer over the tab.
The indicators should align with the full label, including the currency suffix.
Repeat with each layout using the layout control.
        `,
      },
    },
  },
};

export const Type: Story = {
  ...Panels,
  args: {
    ...TabNavigation.args,
    defaultSelected: 1,
  },
  render: (args) => (
    <IressStack gap="md">
      <IressPanel>
        <IressText element="h2">Primary</IressText>
        <IressTabSet {...args} type="primary" />
      </IressPanel>
      <IressExpander activator="Secondary">
        <IressTabSet {...args} type="secondary" mt="-md" />
      </IressExpander>
    </IressStack>
  ),
};

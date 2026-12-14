import { type Meta, type StoryObj } from '@storybook/react-vite';

import { IressAlert, IressButton, type IressAlertProps } from '@/main';
import {
  componentStoryMeta,
  disableArgTypes,
  reactNodeArgType,
  withSource,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

import { AlertStatus } from './mocks/AlertStatus';
import AlertStatusSource from './mocks/AlertStatus.tsx?raw';
import { AlertFooter } from './mocks/AlertFooter';
import AlertFooterSource from './mocks/AlertFooter.tsx?raw';
import { AlertMultiLine } from './mocks/AlertMultiLine';
import AlertMultiLineSource from './mocks/AlertMultiLine.tsx?raw';
import { AlertVariant } from './mocks/AlertVariant';
import AlertVariantSource from './mocks/AlertVariant.tsx?raw';
import { AlertDismissable } from './mocks/AlertDismissable';
import AlertDismissableSource from './mocks/AlertDismissable.tsx?raw';

type Story = StoryObj<IressAlertProps>;

export default {
  title: 'Components/Alert',
  component: IressAlert,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      children: reactNodeArgType,
      footer: reactNodeArgType,
      heading: reactNodeArgType,
    },
  }),
} as Meta<typeof IressAlert>;

export const Default: Story = {
  args: {
    children: 'This is a simple info alert',
    status: 'info',
  },
};

export const Status: Story = {
  render: (args) => <AlertStatus {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AlertStatusSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Heading: Story = {
  args: {
    children: 'This is a simple info alert',
    status: 'info',
    heading: 'Alert heading',
  },
};

export const LongHeading: Story = {
  name: 'QA: Long heading wraps (#1162)',
  tags: ['!autodocs'],
  args: {
    status: 'danger',
    heading: 'Unable to load your verification method',
    children: 'Please try again. If the problem persists, contact support.',
    actions: [{ children: 'Try again' }],
  },
  parameters: {
    docs: {
      description: {
        story: `
[#1162](https://github.com/iress/design-system/issues/1162) — hidden QA story for manual verification.

**Expected behaviour:** A long heading wraps onto multiple lines and stays inside the alert, and the content below it stays aligned.

**How to test:**
1. Resize the preview (or use a mobile viewport) so the alert is about 300px wide.
2. Check the heading wraps and nothing is clipped at the right edge of the alert.
        `,
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <IressAlert {...args} />
    </div>
  ),
};

export const Actions: Story = {
  render: (args) => <AlertFooter {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AlertFooterSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const ActionStates: Story = {
  name: 'QA: Disabled and loading actions (#1199)',
  tags: ['!autodocs'],
  args: {
    children: 'Alert content',
    actions: [
      { children: 'Tertiary disabled', mode: 'tertiary', disabled: true },
      { children: 'Tertiary loading', mode: 'tertiary', loading: true },
      { children: 'Secondary disabled', disabled: true },
      { children: 'Secondary loading', loading: true },
      { children: 'Secondary enabled' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: `
[#1199](https://github.com/iress/design-system/issues/1199) — hidden QA story for manual verification.

**Expected behaviour:** Disabled and loading actions match the standalone buttons, including on hover.

**How to test:** Compare the action colours with the standalone buttons and hover over the actions.
        `,
      },
    },
  },
  render: (args) => (
    <>
      <IressAlert {...args} status="danger" data-testid="danger-alert" />
      <IressAlert {...args} status="neutral" data-testid="neutral-alert" />
      <IressButton
        mode="tertiary"
        status="danger"
        disabled
        data-testid="reference-danger-tertiary"
      >
        Reference tertiary
      </IressButton>
      <IressButton
        status="danger"
        disabled
        data-testid="reference-danger-secondary"
      >
        Reference secondary
      </IressButton>
      <IressButton
        mode="tertiary"
        disabled
        data-testid="reference-neutral-tertiary"
      >
        Reference tertiary
      </IressButton>
      <IressButton disabled data-testid="reference-neutral-secondary">
        Reference secondary
      </IressButton>
    </>
  ),
};

export const MultiLine: Story = {
  render: (args) => <AlertMultiLine {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AlertMultiLineSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Icon: Story = {
  args: {
    heading: 'Some information',
    multiLine: true,
    icon: false,
    children: 'This is an alert without an icon',
  },
};

export const Variant: Story = {
  render: (args) => <AlertVariant {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AlertVariantSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Dismissable: Story = {
  args: {
    ...Default.args,
  },
  argTypes: {
    ...disableArgTypes(['status']),
  },
  render: (args) => <AlertDismissable {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(AlertDismissableSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

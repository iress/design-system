import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressButton, type IressButtonProps } from './Button';
import {
  disableArgTypes,
  reactNodeArgType,
  stylingProps,
  withSource,
  withBreakpointLabel,
  customTypeArgType,
} from '@iress-oss/ids-storybook-config';
import { IressText } from '../Text';
import { IressIcon } from '../Icon';
import { IressInline } from '../Inline';
import componentMeta from './meta';

import { ButtonMode } from './mocks/ButtonMode';
import ButtonModeSource from './mocks/ButtonMode.tsx?raw';
import { ButtonStatus } from './mocks/ButtonStatus';
import ButtonStatusSource from './mocks/ButtonStatus.tsx?raw';
import { ButtonDisabled } from './mocks/ButtonDisabled';
import ButtonDisabledSource from './mocks/ButtonDisabled.tsx?raw';
import { ButtonLoading } from './mocks/ButtonLoading';
import ButtonLoadingSource from './mocks/ButtonLoading.tsx?raw';
import { ButtonSlots } from './mocks/ButtonSlots';
import ButtonSlotsSource from './mocks/ButtonSlots.tsx?raw';
import { ButtonActive } from './mocks/ButtonActive';
import ButtonActiveSource from './mocks/ButtonActive.tsx?raw';
import { RoutingButton } from './mocks/RoutingButton';
import RoutingButtonSource from './mocks/RoutingButton.tsx?raw';
import { ButtonDeleteConfirmation } from './mocks/ButtonDeleteConfirmation';
import ButtonDeleteConfirmationSource from './mocks/ButtonDeleteConfirmation.tsx?raw';

type ButtonStory = StoryObj<IressButtonProps>;
type AnchorStory = StoryObj<IressButtonProps<undefined, string>>;

export default {
  title: 'Components/Button',
  component: IressButton,
  tags: ['updated'],
  argTypes: {
    element: customTypeArgType('ElementType'),
    href: customTypeArgType('string'),

    append: reactNodeArgType,
    children: reactNodeArgType,
    prepend: reactNodeArgType,
    ...stylingProps,
  },
  parameters: {
    idsConfig: { testMeta: componentMeta.testMeta },
    docs: {
      description: {
        component: componentMeta.description,
      },
    },
  },
} as Meta<typeof IressButton>;

export const Default: ButtonStory = {
  args: {
    children: 'Button',
  },
};

export const Mode: ButtonStory = {
  render: (args) => <ButtonMode {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonModeSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Status: ButtonStory = {
  render: (args) => <ButtonStatus {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonStatusSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Types: ButtonStory = {
  args: {
    children: '',
  },
  argTypes: {
    ...disableArgTypes(['type']),
  },
  render: (args) => (
    <IressInline gap="md">
      <IressButton {...args} type="button">
        button
      </IressButton>
      <IressButton {...args} type="submit">
        submit
      </IressButton>
      <IressButton {...args} type="reset">
        reset
      </IressButton>
    </IressInline>
  ),
};

export const Loading: ButtonStory = {
  render: (args) => <ButtonLoading {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonLoadingSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Disabled: ButtonStory = {
  render: (args) => <ButtonDisabled {...args} />,
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '**Disabled buttons are discouraged.** This story demonstrates the supported styling, not the recommended interaction pattern. Keep form submission enabled with validation, use `loading` for actions in progress, and explain missing permissions or prerequisites. Read the [IDS best practices and alternatives to disabled buttons](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-button--docs#avoid-using-disabled) before using `disabled`.',
      },
    },
    ...withSource(ButtonDisabledSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const ButtonsAsLinks: AnchorStory = {
  args: {
    children: 'This is a link (anchor tag)',
    href: 'https://www.iress.com/',
    rel: 'opener noreferrer',
    target: '_blank',
  },
};

export const DeleteConfirmation: ButtonStory = {
  render: (args) => <ButtonDeleteConfirmation {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonDeleteConfirmationSource, { stripImports: true }),
  },
};

export const Fluid: ButtonStory = {
  args: {
    children: 'Fluid button',
  },
  decorators: [withBreakpointLabel()],
  render: (args) => (
    <IressInline gap="md">
      <IressButton {...args} fluid>
        Always fluid
      </IressButton>
      <IressButton {...args} fluid="md">
        Fluid on xs and sm
      </IressButton>
    </IressInline>
  ),
};

export const WrappingText: ButtonStory = {
  render: (args) => (
    <IressText style={{ width: 250 }}>
      <p>
        <IressButton {...args}>
          Button with lots of text content that will wrap (default behaviour)
        </IressButton>
      </p>
      <p>
        <IressButton {...args} style={{ minWidth: 300 }}>
          Button with lots of text content and a minimum width set via CSS
        </IressButton>
      </p>
      <p>
        <IressButton {...args} noWrap>
          Button with lots of text content with the noWrap prop set to true
        </IressButton>
      </p>
    </IressText>
  ),
};

export const Slots: ButtonStory = {
  render: (args) => <ButtonSlots {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonSlotsSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Attrs: ButtonStory = {
  args: {
    children: 'Button text',
  },
  render: (args) => <IressButton {...args} data-analytics-id="test" />,
};

export const DownloadButton: AnchorStory = {
  args: {
    href: 'assets/iress-logo.png',
    children: 'Download logo',
  },
  render: (args) => (
    <IressButton {...args} download prepend={<IressIcon name="download" />} />
  ),
};

export const ExternalLink: AnchorStory = {
  args: {
    href: '//iress.com',
    children: 'Open in new window',
    target: '_blank',
  },
  render: (args) => (
    <IressButton {...args} append={<IressIcon name="external-link" />} />
  ),
};

export const Element: ButtonStory = {
  render: (args) => <RoutingButton {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(RoutingButtonSource, { stripImports: true }),
  },
  tags: ['recipe'],
};

export const Active: ButtonStory = {
  render: (args) => <ButtonActive {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ButtonActiveSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

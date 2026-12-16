import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressIcon, type IressIconProps } from './Icon';
import { IressInline } from '../Inline';
import {
  componentStoryMeta,
  withSource,
  optionsArgType,
  booleanArgType,
} from '@iress-oss/ids-storybook-config';
import { ICON_TYPES } from './Icon.constants';
import { IressLink } from '../Link';
import { IressIconProvider } from './IconProvider';
import componentMeta from './meta';

import { IconFilled } from './mocks/IconFilled';
import IconFilledSource from './mocks/IconFilled.tsx?raw';
import { IconFlip } from './mocks/IconFlip';
import IconFlipSource from './mocks/IconFlip.tsx?raw';
import { IconRotate } from './mocks/IconRotate';
import IconRotateSource from './mocks/IconRotate.tsx?raw';
import { IconSpin } from './mocks/IconSpin';
import IconSpinSource from './mocks/IconSpin.tsx?raw';
import { IconMigrationReference } from './mocks/IconMigrationReference';
import { IconBrowser } from './mocks/IconBrowser';

type Story = StoryObj<IressIconProps>;

export default {
  title: 'Components/Icon',
  component: IressIcon,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      fixedWidth: booleanArgType,
      type: optionsArgType(ICON_TYPES),
    },
  }),
} as Meta<typeof IressIcon>;

export const Default: Story = {
  args: {
    name: 'home',
  },
};

export const UnavailableIconFont: Story = {
  name: 'QA: Unavailable icon font (#1072)',
  tags: ['!autodocs'],
  args: {
    name: 'calendar_month',
  },
  parameters: {
    docs: {
      description: {
        story: `
[#1072](https://github.com/iress/design-system/issues/1072) — hidden QA story for manual verification.

**Expected behaviour:** When the icon font fails to download, the icon stays hidden with its space reserved — the icon name is never revealed as text.

**How to test:**
1. Block fonts.googleapis.com and fonts.gstatic.com in browser developer tools.
2. Disable the browser cache and reload this story.
3. Wait at least three seconds. No icon name should appear beside "Calendar".
4. Unblock the requests and reload to see the icon.
        `,
      },
    },
  },
  render: (args) => (
    <IressIconProvider>
      <IressInline gap="sm">
        <IressIcon {...args} />
        Calendar
      </IressInline>
    </IressIconProvider>
  ),
};

/**
 * Search and browse through all 3,800+ Material Symbols icons.
 * Icons are loaded lazily from the material-symbols library for optimal performance.
 *
 * **Features:**
 * - Search by name (e.g., "arrow", "home", "settings")
 * - Toggle between outlined (default) and filled variants
 * - Click any icon to copy its name to clipboard
 * - Table view for easy browsing
 *
 * **Note:** Icons are loaded dynamically the first time you open this story.
 *
 * ---
 */
export const Icons: Story = {
  render: (args) => <IconBrowser {...args} />,
  tags: ['reference'],
};

export const ScreenReaderText: Story = {
  args: {
    name: 'home',
    screenreaderText: 'Home',
  },
};

export const Filled: Story = {
  render: (args) => <IconFilled {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(IconFilledSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Flip: Story = {
  render: (args) => <IconFlip {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(IconFlipSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Rotate: Story = {
  render: (args) => <IconRotate {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(IconRotateSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Spin: Story = {
  render: (args) => <IconSpin {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(IconSpinSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const ExternalLink: Story = {
  args: {
    ...Default.args,
    name: 'external-link',
    pl: 'spacing.2',
    screenreaderText: '(Opens in a new tab)',
  },
  render: (args) => (
    <IressLink
      href="https://www.iress.com/"
      target="_blank"
      rel="noreferrer"
      append={<IressIcon {...args} />}
    >
      Go to this link
    </IressLink>
  ),
};

export const FontAwesomeToMaterialMigration: Story = {
  render: (args) => <IconMigrationReference {...args} />,
  decorators: [
    (Story) => (
      <IressIconProvider type="fontawesome">
        <IressIconProvider noSubsetting>
          <Story />
        </IressIconProvider>
      </IressIconProvider>
    ),
  ],
  tags: ['reference'],
};

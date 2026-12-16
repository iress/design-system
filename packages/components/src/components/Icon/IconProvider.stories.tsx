import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressIconProvider, type IressIconProviderProps } from './IconProvider';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';
import { ICON_TYPES } from './Icon.constants';
import {
  stylingProps,
  withSource,
  optionsArgType,
  booleanArgType,
} from '@iress-oss/ids-storybook-config';
import { IconProviderDynamicLoading } from './mocks/IconProviderDynamicLoading';
import IconProviderDynamicLoadingSource from './mocks/IconProviderDynamicLoading.tsx?raw';

type Story = StoryObj<IressIconProviderProps>;

const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root element of the icon provider',
    testId: 'icon-provider',
  },
];

export default {
  title: 'Components/Icon/Provider',
  component: IressIconProvider,
  argTypes: {
    noSubsetting: booleanArgType,
    type: optionsArgType(ICON_TYPES),

    ...stylingProps,
  },
  parameters: {
    idsConfig: { testMeta },
    docs: {
      description: {
        component:
          'IressIconProvider enables automatic font subsetting, reducing bundle size by loading only the icons used in your application.',
      },
    },
  },
} as Meta<typeof IressIconProvider>;

/**
 * The \`IressIconProvider\` enables automatic font subsetting, dramatically reducing bundle size
 * by loading only the icons actually used in your application.
 *
 * **Bundle Size Optimization:**
 * - Full font: ~1.4MB
 * - 18 icons (typical usage): ~15-20KB (85% savings)
 * - Auto-optimizes based on actual usage
 *
 * **Usage:**
 * \`\`\`tsx
 * import { IressIconProvider } from '@iress-oss/ids-components';
 *
 * function App() {
 *   return (
 *     <IressIconProvider>
 *       <YourApp />
 *     </IressIconProvider>
 *   );
 * }
 * \`\`\`
 *
 * **Benefits:**
 * - ✅ Automatic optimization (no configuration needed)
 * - ✅ Works for any number of icons (1 to 1000+)
 * - ✅ Google CDN handles caching and delivery
 * - ✅ Seamless icon transitions (existing icons stay visible while new ones load)
 * - ⚠️ Requires internet connection
 * - ⚠️ Brief loading delay (< 500ms on fast connections)
 *
 * **When to Use:**
 * - Production apps where bundle size matters
 * - Apps with network connectivity
 * - When using < 100 unique icons
 *
 * **When NOT to Use:**
 * - Offline/enterprise apps without internet (use full bundled font instead)
 * - SSR apps with critical icons above the fold
 *
 * **Test Dynamic Loading:**
 * Click "Load More Icons" below to see how new icons are added without the existing ones disappearing.
 */
export const Provider: Story = {
  name: 'Icon Provider',
  render: (args) => <IconProviderDynamicLoading {...args} />,
  parameters: {
    disableProvider: true, // Disable the default provider wrapper to test the provider in isolation
    controls: { disable: true },
    ...withSource(IconProviderDynamicLoadingSource, { stripImports: true }),
  },
};

import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressImage, type IressImageProps } from '.';
import {
  componentStoryMeta,
  withSource,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';
import { ImageMaxWidth } from './mocks/ImageMaxWidth';
import ImageMaxWidthSource from './mocks/ImageMaxWidth.tsx?raw';

type Story = StoryObj<IressImageProps & { stylingProps?: boolean }>;

export default {
  title: 'Components/Image',
  component: IressImage,
  tags: ['beta: '],
  ...componentStoryMeta(componentMeta),
} as Meta<typeof IressImage>;

export const Default: Story = {
  args: {
    src: 'https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp',
    alt: 'Placeholder image',
    maxWidth: '200px',
    stylingProps: true,
  },
  render: ({ stylingProps: _stylingProps, ...args }) => (
    <IressImage {...args} />
  ),
};

export const MaxWidth: Story = {
  render: (args) => <ImageMaxWidth {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(ImageMaxWidthSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

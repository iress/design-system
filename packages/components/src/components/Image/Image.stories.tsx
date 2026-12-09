import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressImage, type IressImageProps } from '.';
import { IressStack } from '@/components/Stack';
import { IressText } from '@/components/Text';
import { componentStoryMeta } from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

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
  ...Default,
  args: {
    src: 'https://www.fdcbuilding.com.au/wp-content/webp-express/webp-images/uploads/2020/01/4-1.jpg.webp',
    alt: 'Placeholder image',
  },
  render: (args) => (
    <IressStack gap="md">
      <IressText element="h3">70</IressText>
      <IressImage {...args} maxWidth={70} />

      <IressText element="h3">250px</IressText>
      <IressImage {...args} maxWidth="250px" />

      <IressText element="h3">50%</IressText>
      <IressImage {...args} maxWidth="50%" />

      <IressText element="h3">undefined</IressText>
      <IressImage {...args} />
    </IressStack>
  ),
};

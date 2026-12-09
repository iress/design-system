import { type Meta, type StoryObj } from '@storybook/react-vite';
import { FeedbackDecisionTree } from './mocks/FeedbackDecisionTree';
import FeedbackDecisionTreeSource from './mocks/FeedbackDecisionTree.tsx?raw';
import {
  componentStoryMeta,
  withSource,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

type Story = StoryObj<Record<string, unknown>>;

export default {
  title: 'Patterns/Feedback',
  component: FeedbackDecisionTree,
  tags: ['beta'],
  ...componentStoryMeta(componentMeta, {
    idsConfig: {
      autodocsTemplate: 'landing',
    },
    parameters: {
      chromatic: {
        disableSnapshot: true,
      },
    },
  }),
} as Meta<typeof FeedbackDecisionTree>;

export const DecisionTree: Story = {
  render: (args) => <FeedbackDecisionTree {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(FeedbackDecisionTreeSource, { stripImports: true }),
  },
};

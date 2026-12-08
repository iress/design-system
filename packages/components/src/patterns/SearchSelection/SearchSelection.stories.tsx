import { type Meta, type StoryObj } from '@storybook/react-vite';
import { SearchSelectionDecisionTree } from './mocks/SearchSelectionDecisionTree';
import SearchSelectionDecisionTreeSource from './mocks/SearchSelectionDecisionTree.tsx?raw';
import {
  componentStoryMeta,
  withSource,
} from '@iress-oss/ids-storybook-config';
import componentMeta from './meta';

type Story = StoryObj<Record<string, unknown>>;

export default {
  title: 'Patterns/Search & Selection',
  component: SearchSelectionDecisionTree,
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
} as Meta<typeof SearchSelectionDecisionTree>;

export const DecisionTree: Story = {
  render: (args) => <SearchSelectionDecisionTree {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(SearchSelectionDecisionTreeSource, { stripImports: true }),
  },
};

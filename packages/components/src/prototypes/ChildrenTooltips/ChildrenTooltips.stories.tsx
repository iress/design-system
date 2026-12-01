import { type Meta, type StoryObj } from '@storybook/react-vite';
import { ChildrenTooltips } from './mocks/ChildrenTooltips';

type Story = StoryObj<typeof ChildrenTooltips>;

export default {
  title: 'Prototypes/Children Tooltips',
  component: ChildrenTooltips,
} as Meta<typeof ChildrenTooltips>;

/**
 * Design prototype of the Xtools CALM "Children" table, built with IDS
 * components. Info buttons beside "School age" and "Multiple Birth Allowance"
 * show explanatory tooltips on hover or keyboard focus.
 */
export const Default: Story = {};

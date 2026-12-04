import { type Meta, type StoryObj } from '@storybook/react-vite';
import { SubsidyActivityTest } from './mocks/SubsidyActivityTest';

type Story = StoryObj<typeof SubsidyActivityTest>;

export default {
  title: 'Prototypes/Subsidy Activity Test',
  component: SubsidyActivityTest,
} as Meta<typeof SubsidyActivityTest>;

/**
 * Design prototype of the "Activity Test for Child Care Subsidy" modal, built
 * with IDS components. Each subsidy is a card with an icon, eligibility
 * description and an optional note. The modal opens by default; use the
 * button to reopen it after closing.
 */
export const Default: Story = {};

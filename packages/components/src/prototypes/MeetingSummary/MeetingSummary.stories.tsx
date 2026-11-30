import { type Meta, type StoryObj } from '@storybook/react-vite';
import { MeetingSummary } from './mocks/MeetingSummary';

type Story = StoryObj<typeof MeetingSummary>;

export default {
  title: 'Prototypes/Meeting Assistant Summary',
  component: MeetingSummary,
  parameters: {
    layout: 'fullscreen',
  },
} as Meta<typeof MeetingSummary>;

/**
 * Design prototype of the Meeting Assistant "Step 2: Meeting Summary" screen,
 * built with IDS components. The AI-powered analysis and file note editor sit
 * on the left, with the meeting transcript on the right. On smaller screens
 * the transcript stacks below the editor.
 */
export const Default: Story = {};

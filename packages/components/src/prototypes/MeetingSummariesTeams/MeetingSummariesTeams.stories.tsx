import { type Meta, type StoryObj } from '@storybook/react-vite';
import { MeetingSummariesTeams } from './mocks/MeetingSummariesTeams';

type Story = StoryObj<typeof MeetingSummariesTeams>;

export default {
  title: 'Prototypes/Meeting Summaries Teams',
  component: MeetingSummariesTeams,
  parameters: {
    layout: 'fullscreen',
  },
} as Meta<typeof MeetingSummariesTeams>;

/**
 * Meeting Summaries before the adviser connects Microsoft Teams. Select
 * Connect Teams, or Create summary then Connect Teams to import transcript,
 * to connect and see the connected flow.
 */
export const NotConnected: Story = {};

/** No summaries are waiting to be finalised yet. */
export const NoSummaries: Story = {
  args: { withSummaries: false },
};

/**
 * Teams is connected. Select Teams connected to see the account and
 * Disconnect, or Create summary then Import Teams transcript.
 */
export const Connected: Story = {
  args: { connected: true },
};

/**
 * Import Teams transcripts: pick a meeting from the last 14 days, then
 * choose the client and summary template. Select Import without a client to
 * see the validation message.
 */
export const ImportTranscript: Story = {
  args: { connected: true, importOpen: true },
};

/** Import Teams transcripts when no meetings have a transcript yet. */
export const ImportNoMeetings: Story = {
  args: { connected: true, importOpen: true, importState: 'empty' },
};

/** Import Teams transcripts when the meetings fail to load. */
export const ImportError: Story = {
  args: { connected: true, importOpen: true, importState: 'error' },
};

/** The confirmation dialog shown before disconnecting Microsoft Teams. */
export const Disconnect: Story = {
  args: { connected: true, disconnectOpen: true },
};

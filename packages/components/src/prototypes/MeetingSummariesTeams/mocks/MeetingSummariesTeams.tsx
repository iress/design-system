import {
  IressButton,
  IressCard,
  IressCol,
  IressField,
  IressIcon,
  IressInline,
  IressInput,
  IressMenu,
  IressMenuItem,
  IressModal,
  IressPill,
  IressPopover,
  IressRadio,
  IressRadioGroup,
  IressRow,
  IressSelect,
  IressSideNav,
  IressStack,
  IressTab,
  IressTabSet,
  IressTag,
  IressText,
  type IressPillProps,
  type SideNavItem,
  useToaster,
} from '@/main';
import { type MaterialSymbol } from 'material-symbols';
import { type ReactNode, useState } from 'react';

type MeetingStatus = 'available' | 'processing' | 'imported';

type ImportState = 'meetings' | 'empty' | 'error';

interface TeamsMeeting {
  id: string;
  title: string;
  date: string;
  duration: string;
  attendees: string;
  status: MeetingStatus;
}

interface Summary {
  id: string;
  client: string;
  status: 'summarised' | 'noTranscript';
  meetingHeld: string;
}

interface MeetingSummariesTeamsProps {
  /** Whether the adviser has connected their Microsoft Teams account. */
  connected?: boolean;
  /** Whether there are summaries waiting to be finalised. */
  withSummaries?: boolean;
  /** What the Import Teams transcripts dialog shows when it opens. */
  importState?: ImportState;
  /** Opens the Import Teams transcripts dialog straight away. */
  importOpen?: boolean;
  /** Opens the Disconnect Microsoft Teams dialog straight away. */
  disconnectOpen?: boolean;
}

const ADVISER_EMAIL = 'michael.sandilands@omara.com.au';

const NAV_ITEMS: SideNavItem[] = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'hubs', icon: 'hub', label: 'Hubs' },
  { key: 'links', icon: 'link', label: 'My Links' },
  { key: 'workflow', icon: 'share', label: 'Workflow' },
  { key: 'portfolios', icon: 'database', label: 'Portfolios' },
  { key: 'research', icon: 'science', label: 'Research' },
  { key: 'admin', icon: 'manage_accounts', label: 'Admin' },
].map((item) => ({
  ...item,
  icon: item.icon as MaterialSymbol,
  href: `#${item.key}`,
  onClick: (e) => e.preventDefault(),
}));

const SUMMARIES: Summary[] = [
  {
    id: 'sarah',
    client: 'Sarah West',
    status: 'summarised',
    meetingHeld: '11/10/2026',
  },
  {
    id: 'michael',
    client: 'Michael Sandilands',
    status: 'summarised',
    meetingHeld: '11/10/2026',
  },
  {
    id: 'amy',
    client: 'Amy Nielsen',
    status: 'noTranscript',
    meetingHeld: '11/10/2026',
  },
];

const MEETINGS: TeamsMeeting[] = [
  {
    id: 'annual-review',
    title: 'Annual Review - Sarah West',
    date: '12 Oct 2026 9:30 am',
    duration: '48 min',
    attendees: 'Sarah West · Michael Sandilands',
    status: 'available',
  },
  {
    id: 'weekly',
    title: 'Weekly meeting',
    date: '12 Oct 2026 9:00 am',
    duration: '21 min',
    attendees: 'James Gorbachev · Michael Sandilands +2 more',
    status: 'available',
  },
  {
    id: 'discovery',
    title: 'Discovery (Amy and Joseph Nielsen)',
    date: '11 Oct 2026 4:20 pm',
    duration: '51 min',
    attendees: 'Joseph Nielsen · Amy Nielsen +1 more',
    status: 'available',
  },
  {
    id: 'portfolio',
    title: 'Investment Portfolio Review - Sarah Lee',
    date: '10 Nov 2026 10:30 am',
    duration: '30 min',
    attendees: 'Sarah Lee · Michael Sandilands',
    status: 'available',
  },
  {
    id: 'market',
    title: 'Market Analysis - John Doe',
    date: '11 Oct 2026 3:00 pm',
    duration: '48 min',
    attendees: 'Benjamin Huang · Michael Sandilands',
    status: 'processing',
  },
  {
    id: 'retirement',
    title: 'Retirement Strategy - Ben Huang',
    date: '11 Oct 2026 3:00 pm',
    duration: '48 min',
    attendees: 'Benjamin Huang · Michael Sandilands',
    status: 'processing',
  },
];

const CLIENTS = [
  'Sarah West',
  'Sarah Lee',
  'Amy Nielsen',
  'Joseph Nielsen',
  'Benjamin Huang',
  'James Gorbachev',
  'John Doe',
].map((name) => ({ label: name, value: name }));

const TEMPLATES = [
  { label: 'Review', value: 'review' },
  { label: 'Discovery', value: 'discovery' },
  { label: 'New client', value: 'new-client' },
  { label: 'General meeting', value: 'general' },
];

const SORT_OPTIONS = [
  { label: 'Date (nearest to furthest)', value: 'date-desc' },
  { label: 'Date (furthest to nearest)', value: 'date-asc' },
  { label: 'Client name (A to Z)', value: 'client-asc' },
];

const searchClients = (query: string) =>
  Promise.resolve(
    CLIENTS.filter(({ label }) =>
      label.toLowerCase().includes(query.toLowerCase()),
    ),
  );

const MEETING_PILLS: Record<
  MeetingStatus,
  { icon: MaterialSymbol; label: string; mode: 'success' | '90' }
> = {
  available: { icon: 'check', label: 'Transcript available', mode: 'success' },
  processing: { icon: 'hourglass_empty', label: 'Processing', mode: '90' },
  imported: { icon: 'download_done', label: 'Imported', mode: '90' },
};

const AppHeader = () => (
  <header>
    <IressInline
      bg="colour.primary.fill"
      px="spacing.6"
      py="spacing.2"
      gap="spacing.4"
      horizontalAlign="between"
      verticalAlign="middle"
    >
      <IressText
        element="span"
        textStyle="typography.heading.4"
        color="colour.primary.onFill"
      >
        Xplan
      </IressText>
      <IressInline gap="spacing.4" verticalAlign="middle">
        <IressButton
          mode="secondary"
          append={<IressIcon name="keyboard_arrow_down" />}
          hideBelow="md"
        >
          Sandilands, Michael
        </IressButton>
        <IressButton mode="secondary" icon="add">
          Create new
        </IressButton>
        <IressButton mode="secondary" icon="link">
          Links
        </IressButton>
        <IressButton mode="secondary" icon="notifications">
          Notifications
        </IressButton>
        <IressInput
          aria-label="Search clients"
          placeholder="Search clients (/)"
          prepend={<IressIcon name="search" />}
          hideBelow="lg"
        />
      </IressInline>
    </IressInline>
  </header>
);

const Metadata = ({
  icon,
  children,
}: {
  icon: MaterialSymbol;
  children: ReactNode;
}) => (
  <IressInline gap="spacing.1" verticalAlign="middle" noWrap>
    <IressIcon name={icon} color="colour.neutral.70" />
    <IressText
      element="span"
      textStyle="typography.body.sm.regular"
      color="colour.neutral.70"
    >
      {children}
    </IressText>
  </IressInline>
);

const MeetingDetails = ({ meeting }: { meeting: TeamsMeeting }) => {
  const selectable = meeting.status === 'available';

  return (
    <IressStack gap="spacing.1" flex="1" horizontalAlign="left">
      <IressText
        element="span"
        textStyle="typography.body.md.strong"
        color={selectable ? 'colour.neutral.80' : 'colour.neutral.70'}
      >
        {meeting.title}
      </IressText>
      <IressInline gap="spacing.2" verticalAlign="middle">
        <Metadata icon="calendar_month">{meeting.date}</Metadata>
        <Metadata icon="timer">{meeting.duration}</Metadata>
        <Metadata icon="account_circle">{meeting.attendees}</Metadata>
      </IressInline>
      {/* On small screens the status sits under the details, not beside them. */}
      <MeetingPill status={meeting.status} hideFrom="sm" mt="spacing.1" />
    </IressStack>
  );
};

const MeetingPill = ({
  status,
  ...pillProps
}: { status: MeetingStatus } & IressPillProps) => {
  const { icon, label, mode } = MEETING_PILLS[status];

  return (
    <IressPill {...pillProps} mode={mode}>
      <IressInline gap="spacing.1" verticalAlign="middle" noWrap>
        <IressIcon name={icon} />
        {label}
      </IressInline>
    </IressPill>
  );
};

interface MeetingOptionProps {
  meeting: TeamsMeeting;
  selected: boolean;
  client?: string;
  template: string;
  clientError?: string;
  onClientChange: (client?: string) => void;
  onTemplateChange: (template: string) => void;
  dropdownContainer: HTMLElement | null;
}

const MeetingOption = ({
  meeting,
  selected,
  client,
  template,
  clientError,
  onClientChange,
  onTemplateChange,
  dropdownContainer,
}: MeetingOptionProps) => {
  if (meeting.status !== 'available') {
    // Processing and imported meetings can't be picked, so they have no radio.
    return (
      <IressCard bg="colour.neutral.20" p="spacing.4" pl="spacing.10">
        <IressInline
          gap="spacing.4"
          horizontalAlign="between"
          noWrap
          verticalAlign="middle"
        >
          <MeetingDetails meeting={meeting} />
          <MeetingPill status={meeting.status} hideBelow="sm" />
        </IressInline>
      </IressCard>
    );
  }

  return (
    <IressCard
      selected={selected}
      bg={selected ? 'colour.primary.surface' : undefined}
      p="spacing.4"
    >
      <IressStack gap="spacing.4">
        <IressInline
          gap="spacing.4"
          horizontalAlign="between"
          noWrap
          verticalAlign="middle"
        >
          <IressRadio value={meeting.id} flex="1">
            <MeetingDetails meeting={meeting} />
          </IressRadio>
          <MeetingPill status={meeting.status} hideBelow="sm" />
        </IressInline>
        {selected && (
          <IressRow gutter="spacing.4" rowGap="spacing.2" pl="spacing.8">
            <IressCol span={{ xs: 12, sm: 6 }}>
              <IressField
                label="Client"
                htmlFor={`${meeting.id}-client`}
                error={clientError}
                removeErrorMargin
              >
                <IressSelect
                  id={`${meeting.id}-client`}
                  placeholder="Search for a client"
                  options={searchClients}
                  container={dropdownContainer}
                  value={client}
                  onChange={(_e, value) =>
                    onClientChange(value ? String(value) : undefined)
                  }
                />
              </IressField>
            </IressCol>
            <IressCol span={{ xs: 12, sm: 6 }}>
              <IressField
                label="Summary template"
                htmlFor={`${meeting.id}-template`}
                removeErrorMargin
              >
                <IressSelect
                  id={`${meeting.id}-template`}
                  options={TEMPLATES}
                  container={dropdownContainer}
                  value={template}
                  onChange={(_e, value) => onTemplateChange(String(value))}
                />
              </IressField>
            </IressCol>
          </IressRow>
        )}
      </IressStack>
    </IressCard>
  );
};

interface ImportModalProps {
  show: boolean;
  initialState: ImportState;
  meetings: TeamsMeeting[];
  onShowChange: (show: boolean) => void;
  onImport: (meeting: TeamsMeeting, client: string) => void;
}

const ImportModal = ({
  show,
  initialState,
  meetings,
  onShowChange,
  onImport,
}: ImportModalProps) => {
  const [state, setState] = useState<ImportState>(initialState);
  const [reloading, setReloading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const [client, setClient] = useState<string>();
  const [template, setTemplate] = useState('review');
  const [submitted, setSubmitted] = useState(false);
  // The selects' dropdowns render here, after the meeting cards, so the next
  // card doesn't cover them.
  const [dropdownContainer, setDropdownContainer] =
    useState<HTMLElement | null>(null);

  const selectedMeeting = meetings.find(({ id }) => id === selectedId);
  const clientError =
    submitted && !client ? 'Select a client to continue' : undefined;
  const meetingError =
    submitted && !selectedMeeting ? 'Select a meeting to import' : undefined;

  const reset = () => {
    setSelectedId(undefined);
    setClient(undefined);
    setTemplate('review');
    setSubmitted(false);
  };

  const close = () => {
    reset();
    onShowChange(false);
  };

  const reload = () => {
    setReloading(true);
    // Pretend the meetings load after a short wait.
    window.setTimeout(() => {
      setReloading(false);
      setState('meetings');
    }, 800);
  };

  const handleImport = () => {
    setSubmitted(true);
    if (!selectedMeeting || !client) return;
    onImport(selectedMeeting, client);
    reset();
  };

  const emptyMessages: Record<
    Exclude<ImportState, 'meetings'>,
    { icon: MaterialSymbol; heading: string; body: ReactNode }
  > = {
    empty: {
      icon: 'event_busy',
      heading: 'No meetings with transcripts',
      body: (
        <>
          Only meetings with a Teams transcript can be imported.
          <br />
          Transcripts can take a few minutes to appear after a meeting ends.
        </>
      ),
    },
    error: {
      icon: 'cloud_off',
      heading: 'Error loading Teams meetings',
      body: 'Please try again in a few moments.',
    },
  };

  return (
    <IressModal
      heading="Import Teams transcripts"
      size="lg"
      fixedFooter
      show={show}
      onShowChange={(next) => (next ? onShowChange(true) : close())}
      footer={
        <IressInline
          gap="spacing.4"
          horizontalAlign="right"
          verticalAlign="middle"
        >
          {meetingError && (
            <IressText
              element="span"
              textStyle="typography.body.md.regular"
              color="colour.system.danger.text"
              role="alert"
            >
              {meetingError}
            </IressText>
          )}
          <IressButton mode="tertiary" onClick={close}>
            Cancel
          </IressButton>
          <IressButton mode="primary" onClick={handleImport}>
            Import
          </IressButton>
        </IressInline>
      }
    >
      {state === 'meetings' ? (
        <IressRadioGroup
          name="teams-meeting"
          value={selectedId}
          onChange={(e, value) => {
            // The client and template selects sit inside the group, so ignore
            // their change events and only react to the meeting radios.
            if (e.target.name !== 'teams-meeting') return;
            setSelectedId(value ? String(value) : undefined);
            setClient(undefined);
            setSubmitted(false);
          }}
          aria-label="Teams meetings from the last 14 days"
        >
          <IressStack gap="spacing.3">
            {meetings.map((meeting) => (
              <MeetingOption
                key={meeting.id}
                meeting={meeting}
                selected={meeting.id === selectedId}
                client={meeting.id === selectedId ? client : undefined}
                template={template}
                clientError={
                  meeting.id === selectedId ? clientError : undefined
                }
                onClientChange={setClient}
                onTemplateChange={setTemplate}
                dropdownContainer={dropdownContainer}
              />
            ))}
          </IressStack>
          <div ref={setDropdownContainer} />
        </IressRadioGroup>
      ) : (
        <IressCard p="spacing.8">
          <IressStack
            gap="spacing.2"
            horizontalAlign="center"
            textAlign="center"
            py="spacing.10"
          >
            <IressIcon
              name={emptyMessages[state].icon}
              textStyle="typography.heading.3"
              color="colour.neutral.70"
            />
            <IressText element="h3" textStyle="typography.body.md.strong">
              {emptyMessages[state].heading}
            </IressText>
            <IressText color="colour.neutral.70">
              {emptyMessages[state].body}
            </IressText>
            {state === 'error' && (
              <IressButton
                mode="primary"
                prepend={<IressIcon name="refresh" />}
                loading={reloading}
                onClick={reload}
                mt="spacing.2"
              >
                Reload meetings
              </IressButton>
            )}
          </IressStack>
        </IressCard>
      )}
    </IressModal>
  );
};

const SummaryRow = ({ summary }: { summary: Summary }) => (
  <IressCard bg="colour.neutral.20" p="spacing.6">
    <IressRow gutter="spacing.4" rowGap="spacing.2" verticalAlign="middle">
      <IressCol span={{ xs: 12, md: 4 }}>
        <IressText>{summary.client}</IressText>
      </IressCol>
      <IressCol span={{ xs: 6, md: 2 }}>
        {summary.status === 'summarised' ? (
          <IressPill mode="success">Summarised</IressPill>
        ) : (
          <IressPill mode="info">No transcript</IressPill>
        )}
      </IressCol>
      <IressCol span={{ xs: 6, md: 4 }}>
        <IressText>Meeting held: {summary.meetingHeld}</IressText>
      </IressCol>
      <IressCol span={{ xs: 12, md: 2 }}>
        <IressInline gap="spacing.4" horizontalAlign="right">
          <IressButton mode="quaternary" status="danger" icon="delete">
            Delete summary for {summary.client}
          </IressButton>
          <IressButton icon="arrow_forward">
            Open summary for {summary.client}
          </IressButton>
        </IressInline>
      </IressCol>
    </IressRow>
  </IressCard>
);

const Filters = () => (
  <IressStack gap="spacing.6">
    <IressField
      label="Sort meetings by:"
      htmlFor="sort-meetings"
      removeErrorMargin
    >
      <IressSelect
        id="sort-meetings"
        options={SORT_OPTIONS}
        defaultValue="date-desc"
      />
    </IressField>
    <IressField
      label="Search client:"
      htmlFor="filter-client"
      removeErrorMargin
    >
      <IressSelect
        id="filter-client"
        placeholder="Search for a client"
        options={searchClients}
      />
    </IressField>
    <IressField
      label="After this date:"
      htmlFor="filter-after"
      removeErrorMargin
    >
      <IressInput id="filter-after" type="date" />
    </IressField>
    <IressField
      label="Before this date:"
      htmlFor="filter-before"
      removeErrorMargin
    >
      <IressInput id="filter-before" type="date" />
    </IressField>
    <IressInline horizontalAlign="right">
      <IressButton>Apply</IressButton>
    </IressInline>
  </IressStack>
);

export const MeetingSummariesTeams = ({
  connected: connectedProp = false,
  withSummaries = true,
  importState = 'meetings',
  importOpen = false,
  disconnectOpen = false,
}: MeetingSummariesTeamsProps) => {
  const toaster = useToaster();
  const [connected, setConnected] = useState(connectedProp);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [teamsMenuOpen, setTeamsMenuOpen] = useState(false);
  const [showImport, setShowImport] = useState(importOpen);
  const [showDisconnect, setShowDisconnect] = useState(disconnectOpen);
  const [meetings, setMeetings] = useState(MEETINGS);
  const [summaries, setSummaries] = useState(withSummaries ? SUMMARIES : []);

  const connectTeams = () => {
    // The real flow opens Microsoft's consent screen first.
    setConnected(true);
    setCreateMenuOpen(false);
    toaster.success('Microsoft Teams connected');
  };

  const disconnectTeams = () => {
    setConnected(false);
    setShowDisconnect(false);
    toaster.success('Microsoft Teams disconnected');
  };

  const importTranscript = (meeting: TeamsMeeting, client: string) => {
    setMeetings((current) =>
      current.map((item) =>
        item.id === meeting.id ? { ...item, status: 'imported' } : item,
      ),
    );
    setSummaries((current) => [
      {
        id: meeting.id,
        client,
        status: 'summarised',
        meetingHeld: '12/10/2026',
      },
      ...current,
    ]);
    setShowImport(false);
    toaster.success(`Teams transcript imported for ${client}`);
  };

  return (
    <IressStack>
      <AppHeader />
      <IressInline noWrap verticalAlign="stretch">
        <IressSideNav
          items={NAV_ITEMS}
          activeItemKey="home"
          hideBelow="md"
          sideMenuLabel="Navigation"
        />
        <IressStack
          element="main"
          gap="spacing.8"
          px="spacing.8"
          py="spacing.6"
          flex="1"
        >
          <IressInline
            gap="spacing.6"
            rowGap="spacing.4"
            horizontalAlign="between"
            verticalAlign="top"
          >
            <IressStack gap="spacing.1">
              <IressInline gap="spacing.2" verticalAlign="middle">
                <IressText element="h1">Meeting Summaries</IressText>
                <IressTag bordered>
                  <IressInline gap="spacing.1" verticalAlign="middle" noWrap>
                    <IressIcon name="query_stats" />
                    AI usage
                  </IressInline>
                </IressTag>
              </IressInline>
              <IressText
                textStyle="typography.body.sm.regular"
                color="colour.neutral.70"
              >
                Disclaimer: Generated using AI. AI can make mistakes. Verify
                before use. No financial advice provided.
              </IressText>
            </IressStack>

            <IressInline gap="spacing.4" verticalAlign="middle">
              {connected ? (
                <IressPopover
                  type="dialog"
                  matchActivatorWidth={false}
                  align="bottom-end"
                  show={teamsMenuOpen}
                  onActivated={() => setTeamsMenuOpen(true)}
                  onDeactivated={() => setTeamsMenuOpen(false)}
                  activator={
                    <IressButton
                      prepend={<IressIcon name="check_circle" />}
                      append={<IressIcon name="keyboard_arrow_down" />}
                      active={teamsMenuOpen}
                      onClick={() => setTeamsMenuOpen(!teamsMenuOpen)}
                    >
                      Teams connected
                    </IressButton>
                  }
                >
                  <IressStack gap="spacing.4">
                    <IressText>
                      Connected to Microsoft Teams as
                      <br />
                      <strong>{ADVISER_EMAIL}</strong>
                    </IressText>
                    <IressInline horizontalAlign="right">
                      <IressButton
                        onClick={() => {
                          setTeamsMenuOpen(false);
                          setShowDisconnect(true);
                        }}
                      >
                        Disconnect
                      </IressButton>
                    </IressInline>
                  </IressStack>
                </IressPopover>
              ) : (
                <IressButton
                  prepend={<IressIcon name="link" />}
                  onClick={connectTeams}
                >
                  Connect Teams
                </IressButton>
              )}
              <IressButton>Manage templates</IressButton>
              <IressPopover
                type="menu"
                contentStyle={{ p: 'none' }}
                align="bottom-end"
                show={createMenuOpen}
                onActivated={() => setCreateMenuOpen(true)}
                onDeactivated={() => setCreateMenuOpen(false)}
                activator={
                  <IressButton
                    mode="primary"
                    prepend={<IressIcon name="add" />}
                    append={<IressIcon name="keyboard_arrow_down" />}
                    active={createMenuOpen}
                    onClick={() => setCreateMenuOpen(!createMenuOpen)}
                  >
                    Create summary
                  </IressButton>
                }
              >
                <IressMenu role="menu">
                  {connected ? (
                    <IressMenuItem
                      onClick={() => {
                        setCreateMenuOpen(false);
                        setShowImport(true);
                      }}
                    >
                      Import Teams transcript
                    </IressMenuItem>
                  ) : (
                    <IressMenuItem onClick={connectTeams}>
                      Connect Teams to import transcript
                    </IressMenuItem>
                  )}
                  <IressMenuItem onClick={() => setCreateMenuOpen(false)}>
                    Upload a transcript
                  </IressMenuItem>
                </IressMenu>
              </IressPopover>
            </IressInline>
          </IressInline>

          <IressRow gutter="spacing.4" rowGap="spacing.6">
            <IressCol span={{ xs: 12, lg: 9 }}>
              <IressTabSet>
                <IressTab label="Pending Finalisation">
                  {summaries.length ? (
                    <IressStack gap="spacing.4">
                      {summaries.map((summary) => (
                        <SummaryRow key={summary.id} summary={summary} />
                      ))}
                    </IressStack>
                  ) : (
                    <IressText color="colour.neutral.70">
                      No pending summaries to finalise
                    </IressText>
                  )}
                </IressTab>
                <IressTab label="Finalised (Last 30 Days)">
                  <IressText color="colour.neutral.70">
                    No summaries finalised in the last 30 days
                  </IressText>
                </IressTab>
              </IressTabSet>
            </IressCol>
            <IressCol span={{ xs: 12, lg: 3 }}>
              <Filters />
            </IressCol>
          </IressRow>
        </IressStack>
      </IressInline>

      <ImportModal
        key={importState}
        show={showImport}
        initialState={importState}
        meetings={meetings}
        onShowChange={setShowImport}
        onImport={importTranscript}
      />

      <IressModal
        status="danger"
        heading="Disconnect Microsoft Teams?"
        show={showDisconnect}
        onShowChange={setShowDisconnect}
        actions={[
          {
            children: 'Cancel',
            mode: 'tertiary',
            onClick: () => setShowDisconnect(false),
          },
          { children: 'Disconnect', onClick: disconnectTeams },
        ]}
      >
        Meeting Assist AI will no longer be able to import transcripts from your
        Teams meetings. Summaries generated from transcripts you have imported
        are kept. You can still upload transcripts manually.
      </IressModal>
    </IressStack>
  );
};

import {
  IressButton,
  IressCol,
  IressDivider,
  IressIcon,
  IressInline,
  IressInput,
  IressPanel,
  IressProgress,
  IressRow,
  IressSideNav,
  IressStack,
  IressTag,
  IressText,
  type IressButtonProps,
  type IressSideNavItem,
} from '@/main';
import { useState, type MouseEvent } from 'react';

interface TranscriptLine {
  time: string;
  speaker: 'Adviser' | 'Client';
  text: string;
}

type IconName = NonNullable<IressButtonProps['icon']>;

interface ToolbarButton {
  key: string;
  label: string;
  icon: IconName;
}

const preventNavigation = (e: MouseEvent) => e.preventDefault();

const NAV_ITEMS: IressSideNavItem[] = (
  [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'hubs', label: 'Hubs', icon: 'hub' },
    { key: 'links', label: 'Links', icon: 'link' },
    { key: 'share', label: 'Share', icon: 'share' },
    { key: 'data', label: 'Data', icon: 'database' },
    { key: 'research', label: 'Research', icon: 'biotech' },
    { key: 'admin', label: 'Admin', icon: 'manage_accounts' },
  ] as Pick<IressSideNavItem, 'key' | 'label' | 'icon'>[]
).map((item) => ({ ...item, href: '#', onClick: preventNavigation }));

const TOOLBAR_GROUPS: ToolbarButton[][] = [
  [
    { key: 'bold', label: 'Bold', icon: 'format_bold' },
    { key: 'italic', label: 'Italic', icon: 'format_italic' },
  ],
  [
    { key: 'h1', label: 'Heading 1', icon: 'format_h1' },
    { key: 'h2', label: 'Heading 2', icon: 'format_h2' },
    { key: 'h3', label: 'Heading 3', icon: 'format_h3' },
    { key: 'h4', label: 'Heading 4', icon: 'format_h4' },
  ],
  [
    { key: 'quote', label: 'Quote', icon: 'format_quote' },
    { key: 'rule', label: 'Horizontal line', icon: 'horizontal_rule' },
    { key: 'bullets', label: 'Bulleted list', icon: 'format_list_bulleted' },
    { key: 'numbers', label: 'Numbered list', icon: 'format_list_numbered' },
  ],
  [
    { key: 'link', label: 'Add link', icon: 'link' },
    { key: 'unlink', label: 'Remove link', icon: 'link_off' },
  ],
  [
    { key: 'undo', label: 'Undo', icon: 'undo' },
    { key: 'redo', label: 'Redo', icon: 'redo' },
  ],
];

const TRANSCRIPT: TranscriptLine[] = [
  {
    time: '0:25',
    speaker: 'Client',
    text: "That's great. I got a promotion in March so my salary is now 115,000.",
  },
  {
    time: '0:33',
    speaker: 'Adviser',
    text: 'Congratulations. That means your employer SG contributions have increased to about 12,650 per year. You still have room to salary sacrifice under the cap.',
  },
  {
    time: '0:43',
    speaker: 'Client',
    text: "I'd like to put in an extra 5,000 this year if that makes sense.",
  },
  {
    time: '0:50',
    speaker: 'Adviser',
    text: "Absolutely. At your marginal tax rate, that would save you roughly 1,625 in tax. I'll prepare the salary sacrifice authority letter.",
  },
  {
    time: '1:01',
    speaker: 'Client',
    text: "What about my mortgage? We've got about 320,000 remaining at 5.4 percent.",
  },
  {
    time: '1:09',
    speaker: 'Adviser',
    text: "I'd suggest keeping your current repayment schedule. With rates likely to ease next year, refinancing could save you 80 to 100 basis points. I'll monitor that for you.",
  },
  {
    time: '1:20',
    speaker: 'Client',
    text: 'And my life insurance — is the 500,000 cover still appropriate?',
  },
  {
    time: '1:28',
    speaker: 'Adviser',
    text: "Given your mortgage and dependants, I'd actually recommend increasing to 750,000. The premium increase is modest and I'll send you a quote.",
  },
];

const HeaderIconButton = ({
  icon,
  label,
}: {
  icon: IconName;
  label: string;
}) => (
  <IressButton icon={icon} mode="secondary" compact>
    {label}
  </IressButton>
);

const AppHeader = () => (
  <IressInline
    bg="colour.primary.fill"
    color="colour.primary.onFill"
    px="spacing.4"
    py="spacing.2"
    gap="spacing.4"
    verticalAlign="middle"
    horizontalAlign="between"
    noWrap
  >
    <IressText
      element="span"
      textStyle="typography.heading.4"
      color="colour.primary.onFill"
    >
      iress
    </IressText>
    <IressInline gap="spacing.3" verticalAlign="middle" noWrap>
      <IressButton
        mode="secondary"
        compact
        append={<IressIcon name="keyboard_arrow_down" />}
        hideBelow="md"
      >
        Shivali Sethi
      </IressButton>
      <IressButton
        mode="secondary"
        compact
        icon="add"
        append={<IressIcon name="keyboard_arrow_down" />}
      >
        Create new
      </IressButton>
      <HeaderIconButton icon="link" label="Links" />
      <HeaderIconButton icon="notifications" label="Notifications" />
      <HeaderIconButton icon="wand_stars" label="AI assistant" />
      <IressInput
        type="search"
        variant="search"
        placeholder="Active Content"
        aria-label="Search active content"
        prepend={<IressIcon name="search" />}
        hideBelow="lg"
      />
    </IressInline>
  </IressInline>
);

const TemplateBar = () => (
  <IressInline
    bg="colour.neutral.10"
    p="spacing.4"
    gap="spacing.4"
    verticalAlign="middle"
    horizontalAlign="between"
    borderRadius="radius.system.layout"
  >
    <IressStack gap="spacing.1">
      <IressText>
        This is using the <strong>New Client</strong> template
      </IressText>
      <IressText
        textStyle="typography.body.sm.regular"
        color="colour.neutral.70"
      >
        Note: AI can be inaccurate, use with caution
      </IressText>
    </IressStack>
    <IressInline gap="spacing.2">
      <IressButton>Change template</IressButton>
      <IressButton>Retry the AI (limit 2)</IressButton>
      <IressButton>Refine the template prompt</IressButton>
    </IressInline>
  </IressInline>
);

const EditorToolbar = ({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (key: string) => void;
}) => (
  <IressInline
    gap="spacing.1"
    verticalAlign="middle"
    role="toolbar"
    aria-label="Formatting"
  >
    {TOOLBAR_GROUPS.map((group, index) => (
      <IressInline key={group[0].key} gap="spacing.1" verticalAlign="middle">
        {index > 0 && <IressDivider vertical mx="spacing.1" />}
        {group.map((button) => (
          <IressButton
            key={button.key}
            icon={button.icon}
            mode="tertiary"
            active={active === button.key}
            onClick={() => onSelect(button.key)}
          >
            {button.label}
          </IressButton>
        ))}
      </IressInline>
    ))}
  </IressInline>
);

const AnalysisPanel = () => {
  const [activeFormat, setActiveFormat] = useState('h3');
  const [note, setNote] = useState('');

  return (
    <IressPanel
      heading={
        <IressText element="h2" textStyle="typography.heading.4">
          AI-Powered Analysis
        </IressText>
      }
      footer={
        <IressInline gap="spacing.2" horizontalAlign="right">
          <IressButton>Keep in draft</IressButton>
          <IressButton mode="primary">Create file note</IressButton>
        </IressInline>
      }
    >
      <IressStack gap="spacing.5">
        <IressStack gap="spacing.3">
          <IressText element="h3" textStyle="typography.heading.5">
            Step 2: Meeting Summary
          </IressText>
          <IressProgress
            value={1}
            max={2}
            sectionTitle="Step 2 of 2: Meeting Summary"
          />
        </IressStack>
        <TemplateBar />
        <EditorToolbar active={activeFormat} onSelect={setActiveFormat} />
        <IressInput
          rows={20}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="File note"
          aria-label="File note"
          width="100%"
        />
      </IressStack>
    </IressPanel>
  );
};

const TranscriptPanel = () => (
  <IressPanel
    heading={
      <IressText element="h2" textStyle="typography.heading.4">
        Transcript
      </IressText>
    }
  >
    <IressStack
      bg="colour.neutral.10"
      p="spacing.4"
      gap="spacing.5"
      borderRadius="radius.system.layout"
      tabIndex={0}
      aria-label="Meeting transcript"
      style={{ maxHeight: 1100, overflowY: 'auto' }}
    >
      {TRANSCRIPT.map((line) => (
        <IressStack key={line.time} gap="spacing.1">
          <IressInline gap="spacing.2" verticalAlign="middle">
            <IressText textStyle="typography.body.sm.strong">
              {line.speaker}
            </IressText>
            <IressText
              element="small"
              textStyle="typography.body.sm.regular"
              color="colour.neutral.70"
            >
              {line.time}
            </IressText>
          </IressInline>
          <IressText textStyle="typography.body.sm.regular">
            {line.text}
          </IressText>
        </IressStack>
      ))}
    </IressStack>
  </IressPanel>
);

export const MeetingSummary = () => (
  <IressStack style={{ minHeight: '100vh' }}>
    <AppHeader />
    <IressInline noWrap verticalAlign="stretch" style={{ flex: 1 }}>
      <IressStack
        py="spacing.4"
        style={{ borderRight: '1px solid var(--iress-colour-neutral-30)' }}
      >
        <IressSideNav
          activeItemKey="home"
          items={NAV_ITEMS}
          aria-label="Main"
        />
      </IressStack>
      <IressStack
        element="main"
        gap="spacing.6"
        p={{ xs: 'spacing.4', md: 'spacing.8' }}
        style={{ flex: 1, minWidth: 0 }}
      >
        <IressStack gap="spacing.4">
          <IressText
            element="h1"
            textStyle="typography.heading.2"
            color="colour.primary.text"
          >
            Meeting Assistant
          </IressText>
          <IressInline gap="spacing.2" verticalAlign="middle">
            <IressText
              element="span"
              textStyle="typography.heading.5"
              color="colour.primary.text"
            >
              Daria Morgendorffer
            </IressText>
            <IressTag mode={90}>New Client</IressTag>
            <IressTag mode={70}>Initial Meeting</IressTag>
            <IressTag mode={50}>Remote - Zoom</IressTag>
          </IressInline>
        </IressStack>
        <IressRow gutter="spacing.4">
          <IressCol span={{ xs: 12, lg: 8 }}>
            <AnalysisPanel />
          </IressCol>
          <IressCol span={{ xs: 12, lg: 4 }}>
            <TranscriptPanel />
          </IressCol>
        </IressRow>
      </IressStack>
    </IressInline>
  </IressStack>
);

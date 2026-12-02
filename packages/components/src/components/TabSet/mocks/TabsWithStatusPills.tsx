import { IressStack, IressTab, IressTabSet, IressText } from '@/main';

export function TabsWithStatusPills() {
  const tabs = [
    { label: 'Overdue', pill: 3, pillMode: 'danger' },
    { label: 'Due soon', pill: 5, pillMode: 'warning' },
    { label: 'Completed', pill: 12, pillMode: 'success' },
    { label: 'Updates', pill: 2, pillMode: 'info' },
    { label: 'All tasks', pill: 22, pillMode: 'neutral' },
  ] as const;

  return (
    <IressStack gap="lg">
      {(['secondary', 'primary'] as const).map((type) => (
        <IressStack gap="xs" key={type}>
          <IressText element="h2" textStyle="typography.heading.4">
            {type === 'secondary' ? 'Secondary tabs' : 'Primary tabs'}
          </IressText>
          <IressTabSet type={type} defaultSelected={0}>
            {tabs.map((tab) => (
              <IressTab
                key={tab.label}
                label={tab.label}
                pill={tab.pill}
                pillMode={tab.pillMode}
              >
                {tab.label} goes here
              </IressTab>
            ))}
          </IressTabSet>
        </IressStack>
      ))}
    </IressStack>
  );
}

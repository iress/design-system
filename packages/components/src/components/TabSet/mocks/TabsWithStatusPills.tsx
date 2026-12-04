import { IressStack, IressTab, IressTabSet, IressText } from '@/main';

export function TabsWithStatusPills() {
  const tabs = [
    { label: 'Overdue', pill: { children: 3, mode: 'danger' } },
    { label: 'Due soon', pill: { children: 5, mode: 'warning' } },
    { label: 'Completed', pill: { children: 12, mode: 'success' } },
    { label: 'Updates', pill: { children: 2, mode: 'info' } },
    { label: 'All tasks', pill: { children: 22, mode: 'neutral' } },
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
              <IressTab key={tab.label} label={tab.label} pill={tab.pill}>
                {tab.label} goes here
              </IressTab>
            ))}
          </IressTabSet>
        </IressStack>
      ))}
    </IressStack>
  );
}

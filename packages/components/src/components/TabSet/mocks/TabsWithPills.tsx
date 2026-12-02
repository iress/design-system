import { IressStack, IressTab, IressTabSet, IressText } from '@/main';

export function TabsWithPills() {
  const tabs = [
    { label: 'Feed' },
    { label: 'Comments', pill: 2 },
    { label: 'Checklist', pill: '3/6' },
    { label: 'Attachments', pill: 2 },
    { label: 'Time taken', pill: 4 },
  ];

  return (
    <IressStack gap="lg">
      {(['secondary', 'primary'] as const).map((type) => (
        <IressStack gap="xs" key={type}>
          <IressText element="h2" textStyle="typography.heading.4">
            {type === 'secondary' ? 'Secondary tabs' : 'Primary tabs'}
          </IressText>
          <IressTabSet type={type} defaultSelected={1}>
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

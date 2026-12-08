import { IressStack, IressTab, IressTabSet, IressText } from '@/main';

export function TabsWithStatusPills() {
  return (
    <IressStack gap="lg">
      <IressStack gap="xs">
        <IressText element="h2" textStyle="typography.heading.4">
          Secondary tabs
        </IressText>
        <IressTabSet type="secondary" defaultSelected={0}>
          <IressTab label="Overdue" pill={{ children: 3, mode: 'danger' }}>
            Overdue goes here
          </IressTab>
          <IressTab label="Due soon" pill={{ children: 5, mode: 'warning' }}>
            Due soon goes here
          </IressTab>
          <IressTab label="Completed" pill={{ children: 12, mode: 'success' }}>
            Completed goes here
          </IressTab>
          <IressTab label="Updates" pill={{ children: 2, mode: 'info' }}>
            Updates goes here
          </IressTab>
          <IressTab label="All tasks" pill={{ children: 22, mode: 'neutral' }}>
            All tasks goes here
          </IressTab>
        </IressTabSet>
      </IressStack>
      <IressStack gap="xs">
        <IressText element="h2" textStyle="typography.heading.4">
          Primary tabs
        </IressText>
        <IressTabSet type="primary" defaultSelected={0}>
          <IressTab label="Overdue" pill={{ children: 3, mode: 'danger' }}>
            Overdue goes here
          </IressTab>
          <IressTab label="Due soon" pill={{ children: 5, mode: 'warning' }}>
            Due soon goes here
          </IressTab>
          <IressTab label="Completed" pill={{ children: 12, mode: 'success' }}>
            Completed goes here
          </IressTab>
          <IressTab label="Updates" pill={{ children: 2, mode: 'info' }}>
            Updates goes here
          </IressTab>
          <IressTab label="All tasks" pill={{ children: 22, mode: 'neutral' }}>
            All tasks goes here
          </IressTab>
        </IressTabSet>
      </IressStack>
    </IressStack>
  );
}

import { IressStack, IressTab, IressTabSet, IressText } from '@/main';

export function TabsWithPills() {
  return (
    <IressStack gap="lg">
      <IressStack gap="xs">
        <IressText element="h2" textStyle="typography.heading.4">
          Secondary tabs
        </IressText>
        <IressTabSet type="secondary" defaultSelected={1}>
          <IressTab label="Feed">Feed goes here</IressTab>
          <IressTab label="Comments" pill={2}>
            Comments goes here
          </IressTab>
          <IressTab label="Checklist" pill="3/6">
            Checklist goes here
          </IressTab>
          <IressTab label="Attachments" pill={2}>
            Attachments goes here
          </IressTab>
          <IressTab label="Time taken" pill={4}>
            Time taken goes here
          </IressTab>
        </IressTabSet>
      </IressStack>
      <IressStack gap="xs">
        <IressText element="h2" textStyle="typography.heading.4">
          Primary tabs
        </IressText>
        <IressTabSet type="primary" defaultSelected={1}>
          <IressTab label="Feed">Feed goes here</IressTab>
          <IressTab label="Comments" pill={2}>
            Comments goes here
          </IressTab>
          <IressTab label="Checklist" pill="3/6">
            Checklist goes here
          </IressTab>
          <IressTab label="Attachments" pill={2}>
            Attachments goes here
          </IressTab>
          <IressTab label="Time taken" pill={4}>
            Time taken goes here
          </IressTab>
        </IressTabSet>
      </IressStack>
    </IressStack>
  );
}

import { IressHide, IressStack, IressText } from '@/main';

export function HideHiddenOn() {
  return (
    <IressStack gap="spacing.1">
      <IressHide hiddenOn={{ xs: true }}>
        <IressText>This text is hidden on xs screens and above.</IressText>
      </IressHide>
      <IressHide hiddenOn={{ md: true }}>
        <IressText color="colour.system.success.text">
          This text is hidden on md screens and above.
        </IressText>
      </IressHide>
      <IressHide hiddenOn={{ xs: true, lg: false }}>
        <IressText color="colour.system.danger.text">
          This text is hidden on md screens and below.
        </IressText>
      </IressHide>
      <IressHide hiddenOn={{ xs: true, sm: false }}>
        <IressText color="colour.system.info.text">
          This text is hidden on xs screens only.
        </IressText>
      </IressHide>
      <IressHide hiddenOn={{ xl: true, xxl: false }}>
        <IressText color="colour.neutral.70">
          This text is hidden on xl screens only.
        </IressText>
      </IressHide>
    </IressStack>
  );
}

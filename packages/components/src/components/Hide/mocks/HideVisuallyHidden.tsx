import { IressHide, IressStack, IressText } from '@/main';

export function HideVisuallyHidden() {
  return (
    <IressStack gap="spacing.1">
      <IressHide visuallyHidden hiddenOn={{ xs: true }}>
        <IressText>
          This text is visually hidden on xs screens and above.
        </IressText>
      </IressHide>
      <IressHide visuallyHidden hiddenOn={{ md: true }}>
        <IressText color="colour.system.success.text">
          This text is visually hidden on md screens and above.
        </IressText>
      </IressHide>
    </IressStack>
  );
}

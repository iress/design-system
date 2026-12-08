import {
  IressCol,
  IressPlaceholder,
  IressRow,
  IressStack,
  IressText,
} from '@/main';

export function ColResponsiveOffset() {
  return (
    <IressStack gap="spacing.4">
      <IressRow>
        <IressCol offset={{ md: 5, lg: 2 }}>
          <IressPlaceholder>
            <IressText textAlign="center">
              offset: {'{'} md: 5, lg: 2 {'}'}
            </IressText>
          </IressPlaceholder>
        </IressCol>
      </IressRow>
    </IressStack>
  );
}

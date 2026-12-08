import {
  IressButton,
  IressField,
  IressFieldGroup,
  IressInput,
  IressSelect,
} from '@/main';

export function FieldGroupJoinSink() {
  return (
    <form>
      <IressFieldGroup label="Full name" inline join>
        <IressField label="Emoji" htmlFor="emoji">
          <IressSelect
            width="2"
            id="emoji"
            options={[
              { label: '🐶', value: 'dog' },
              { label: '🐱', value: 'cat' },
              { label: '🐭', value: 'mouse' },
            ]}
            container={document.body}
          />
        </IressField>

        <IressField label="First name" htmlFor="firstName" required>
          <IressInput id="firstName" required />
        </IressField>

        <IressField label="Last name" htmlFor="lastName" required>
          <IressInput id="lastName" required />
        </IressField>

        <IressButton type="submit">Submit</IressButton>
      </IressFieldGroup>
    </form>
  );
}

import {
  IressButton,
  IressField,
  IressFieldGroup,
  IressIcon,
  IressInput,
  IressPopover,
  IressSelect,
} from '@/main';

export function FieldGroupInlineSink() {
  return (
    <form>
      <IressFieldGroup label="Full name" inline>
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

        <IressField label="Title" htmlFor="title">
          <IressSelect
            native
            width="2"
            id="title"
            options={[
              { label: 'Mr', value: 'mr' },
              { label: 'Mrs', value: 'mrs' },
              { label: 'Miss', value: 'miss' },
            ]}
          />
        </IressField>

        <IressField label="First name" htmlFor="firstName" required>
          <IressInput id="firstName" required />
        </IressField>

        <IressField label="Last name" htmlFor="lastName" required>
          <IressInput id="lastName" required />
        </IressField>

        <IressButton type="submit">Submit</IressButton>

        <IressPopover
          activator={
            <IressButton>
              <IressIcon name="cog" />
            </IressButton>
          }
        >
          Settings goes here
        </IressPopover>
      </IressFieldGroup>
    </form>
  );
}

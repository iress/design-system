import {
  IressButton,
  IressField,
  IressFieldGroup,
  IressIcon,
  IressInput,
  IressPopover,
  IressReadonly,
  IressSelect,
} from '@/main';

export function FieldGroupInlineAndReadonly() {
  return (
    <form>
      <IressFieldGroup label="Full name" inline>
        <IressField label="Title" htmlFor="title">
          <IressSelect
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

        <IressField label="Last name" htmlFor="lastName">
          <IressReadonly id="lastName" value="Skywalker" />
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

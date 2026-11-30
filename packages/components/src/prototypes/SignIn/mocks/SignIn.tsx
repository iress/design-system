import {
  IressButton,
  IressCard,
  IressCheckbox,
  IressDivider,
  IressField,
  IressIcon,
  IressImage,
  IressInline,
  IressInput,
  IressLink,
  IressStack,
  IressText,
} from '@/main';
import { type FormEvent, useState } from 'react';

const ConnectingHeader = () => (
  <IressStack
    bg="colour.neutral.10"
    p="spacing.4"
    gap="spacing.1"
    horizontalAlign="center"
    style={{ borderBottom: '1px solid var(--iress-colour-neutral-30)' }}
  >
    <IressInline gap="spacing.2" verticalAlign="middle">
      <IressText element="h1" textStyle="typography.heading.3">
        Connecting to
      </IressText>
      <IressIcon
        name="apps"
        color="colour.primary.text"
        textStyle="typography.heading.3"
      />
    </IressInline>
    <IressText textStyle="typography.body.sm" color="colour.neutral.70">
      Sign in with your account to access Okta Dashboard
    </IressText>
  </IressStack>
);

export const SignIn = () => {
  const [username, setUsername] = useState('jane.citizen@iress.com');
  const [keepSignedIn, setKeepSignedIn] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <IressStack bg="colour.neutral.20" style={{ minHeight: '100vh' }}>
      <ConnectingHeader />
      <IressStack horizontalAlign="center" px="spacing.4" py="spacing.10">
        <IressCard
          style={{ width: '100%', maxWidth: 480 }}
          media={
            <>
              <IressStack horizontalAlign="center" p="spacing.6">
                <IressImage
                  src="assets/iress-logo.png"
                  alt="Iress"
                  style={{ height: 56 }}
                />
              </IressStack>
              <IressDivider />
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <IressStack gap="spacing.6" p="spacing.5">
              <IressText
                element="h2"
                textStyle="typography.heading.5"
                textAlign="center"
              >
                Sign In with Iress Employee SSO
              </IressText>
              <IressField
                label="Username"
                hint="Your Iress Employee SSO username"
                htmlFor="sign-in-username"
              >
                <IressInput
                  id="sign-in-username"
                  type="email"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  width="100%"
                />
              </IressField>
              <IressCheckbox
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
              >
                Keep me signed in
              </IressCheckbox>
              <IressButton mode="primary" type="submit" fluid mt="spacing.4">
                Next
              </IressButton>
              <IressText>
                <IressLink href="#help" onClick={(e) => e.preventDefault()}>
                  Help
                </IressLink>
              </IressText>
            </IressStack>
          </form>
        </IressCard>
      </IressStack>
    </IressStack>
  );
};

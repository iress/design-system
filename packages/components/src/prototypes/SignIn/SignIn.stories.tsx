import { type Meta, type StoryObj } from '@storybook/react-vite';
import { SignIn } from './mocks/SignIn';

type Story = StoryObj<typeof SignIn>;

export default {
  title: 'Prototypes/Sign In',
  component: SignIn,
  parameters: {
    layout: 'fullscreen',
  },
} as Meta<typeof SignIn>;

/**
 * Design prototype of the Iress Employee SSO sign-in screen, built with IDS
 * components. A "Connecting to" banner sits above a centred card holding the
 * Iress logo, username field, "Keep me signed in" checkbox, Next button and
 * help link.
 */
export const Default: Story = {};

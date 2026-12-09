import { CodeSandbox } from '@iress-oss/ids-storybook-config';
import { type Meta, type StoryObj } from '@storybook/react-vite';
import SandboxHTML from './020-Sandbox.html?raw';
import SandboxTemplate from './020-Sandbox.template.tsx?raw';

type Story = StoryObj<typeof CodeSandbox>;

export default {
  title: 'Sandbox',
  component: CodeSandbox,
  parameters: {
    chromatic: {
      disableSnapshot: true,
    },
    controls: {
      disable: true,
    },
    idsConfig: {
      autodocsTemplate: 'landing',
    },
  },
} as Meta<typeof CodeSandbox>;

export const Sandbox: Story = {
  args: {
    files: {
      'index.html': {
        content: SandboxHTML,
        isBinary: false,
      },
      'index.tsx': {
        content: SandboxTemplate,
        isBinary: false,
      },
      'package.json': {
        content: JSON.stringify(
          {
            dependencies: {
              react: 'latest',
              'react-dom': 'latest',
              radash: 'latest',
              '@iress-oss/ids-tokens': 'latest',
            },
          },
          null,
          2,
        ),
        isBinary: false,
      },
    },
  },
};

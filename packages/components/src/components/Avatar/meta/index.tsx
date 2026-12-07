import { lazy } from 'react';
import type { ComponentMeta } from '@helpers/meta/types';

export default {
  heading: 'Avatar',
  description:
    'Avatars display user identity in a circular frame, with optional badge and type indicators.',
  storybook:
    'https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-avatar--docs',
  tags: ['data-display', 'user', 'profile', 'initials'],
  testMeta: [
    {
      part: 'avatar',
      description:
        'The avatar image, named by its initials or accessible label',
      query: "getByRole('img', { name: /baron-cohen/i })",
      testId: 'avatar',
    },
  ],
  Thumbnail: lazy(() => import('./Thumbnail')),
  import:
    "import { IressAvatar, IressAvatarGroup } from '@iress-oss/ids-components';",
  github: {
    source:
      'https://github.com/iress/design-system/tree/main/packages/components/src/components/Avatar',
    guidelines:
      'https://github.com/iress/design-system/edit/main/apps/guidelines/content/components/avatar.mdx',
    storybook:
      'https://github.com/iress/design-system/edit/main/packages/components/src/components/Avatar/Avatar.stories.tsx',
    reportIssue:
      'https://github.com/iress/design-system/issues/new?template=bug_report.md&labels=avatar&title=[Avatar]+Bug:+',
    requestFeature:
      'https://github.com/iress/design-system/issues/new?template=feature_request.md&labels=avatar,enhancement&title=[Avatar]+Feature:+',
  },
  guidelines: 'https://iress.github.io/design-system/#/components/avatar',
} satisfies ComponentMeta;

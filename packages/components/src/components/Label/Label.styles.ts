import { sva } from '@/styled-system/css';

export const label = sva({
  slots: ['root', 'required', 'text', 'lock'],
  base: {
    root: {
      display: 'block',
      color: 'colour.neutral.80',
    },
    required: {
      color: 'colour.system.danger.text',
      display: 'inline-block',
      position: 'relative',
      textStyle: 'typography.body.sm.medium',
      top: '-spacing.1',
      mr: 'spacing.1',
    },
    text: {
      textStyle: 'typography.body.md.medium',
    },
    lock: {
      mt: '-spacing.1',
      mr: 'spacing.2',
      fontSize: '[.7em]',
    },
  },
  // Declared so the compound variant below can use them as booleans. They
  // add no styles of their own.
  variants: {
    hasAppend: { true: {} },
    hiddenLabel: { true: {} },
  },
  compoundVariants: [
    {
      hasAppend: true,
      hiddenLabel: true,
      css: {
        root: {
          mb: 'spacing.0',
        },
      },
    },
  ],
});

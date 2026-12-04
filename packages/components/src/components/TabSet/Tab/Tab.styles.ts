import { cva } from '@/styled-system/css';

export const tab = cva({
  base: {
    alignItems: 'center',
    borderBottom: '[{sizes.tab.indicator} solid transparent]',
    cursor: 'pointer',
    display: 'inline-flex',
    minHeight: 'input.height',
    position: 'relative',
    py: 'spacing.3',
    textOverflow: 'ellipsis',
    textDecoration: 'none',
    transition: 'all',
    whiteSpace: 'nowrap',
    width: '[auto]',
    borderRadius: 'radius.system.layout',
    borderBottomRadius: 'none',
    focusable: 'inset',

    _hover: {
      bg: 'colour.neutral.20',
    },

    _moreContrast: {
      outline: '[inset 4px transparent]',
    },
  },
  variants: {
    active: {
      true: {
        borderBottomColor: 'colour.neutral.80',
        backgroundColor: 'colour.neutral.30',
        color: 'colour.neutral.80',
      },
    },
    insideTabSet: {
      true: {
        borderBottomWidth: '0px',
        backgroundColor: 'transparent',

        _hover: {
          bg: '[none]',
        },
      },
    },
    tabSetType: {
      primary: {
        textStyle: 'typography.body.md.medium',
        px: 'spacing.4',
      },
      secondary: {
        textStyle: 'typography.body.sm.medium',
        px: 'spacing.3',
      },
    },
  },
  defaultVariants: {
    tabSetType: 'primary',
  },
});

/**
 * The compact count pill shown after a tab label. It keeps the 12px pill text
 * and shrinks the container to 18px, sitting 4px from the label so it reads as
 * part of the tab rather than as its own tab.
 *
 * It is exported so you can style a pill without React. Add the returned class
 * names to your own element, inside an element styled with `tab`. The classes
 * need the design system CSS (`style.css` in `@iress-oss/ids-components`) to be
 * loaded.
 *
 * Variants:
 * - `mode`: `neutral` (default), `danger`, `warning`, `success` or `info`.
 * - `active`: set when the tab is active, so the pill stays readable.
 * - `tabSetType`: `primary` or `secondary`, to match the tab set it is in.
 *
 * @example
 * <button class="${tab({ active: true, tabSetType: 'primary' })}">
 *   Comments <span class="${tabPill({ active: true, tabSetType: 'primary' })}">2</span>
 * </button>
 */
export const tabPill = cva({
  base: {
    display: 'inline-block',
    flexShrink: '[0]',
    ml: 'spacing.1',
    px: 'spacing.1',
    minWidth: 'pill.minWidth',
    borderRadius: 'radius.system.pill',
    textStyle: 'typography.body.sm',
    lineHeight: 1.5,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    bg: 'colour.neutral.40',
    color: 'colour.neutral.80',
    transition: 'all',
  },
  variants: {
    active: {
      true: {},
    },
    tabSetType: {
      primary: {},
      secondary: {},
    },
    mode: {
      neutral: {},
      danger: {
        bg: 'colour.system.danger.fill',
        color: 'colour.system.danger.onFill',
      },
      info: {
        bg: 'colour.system.info.fill',
        color: 'colour.system.info.onFill',
      },
      success: {
        bg: 'colour.system.success.fill',
        color: 'colour.system.success.onFill',
      },
      warning: {
        bg: 'colour.system.warning.fill',
        color: 'colour.system.warning.onFill',
      },
    },
  },
  compoundVariants: [
    {
      // The active primary tab has a neutral.30 background, so the neutral
      // pill switches to neutral.10 to stay distinct from it. Status pills
      // keep their fill, which already contrasts with the active background.
      active: true,
      tabSetType: 'primary',
      mode: 'neutral',
      css: {
        bg: 'colour.neutral.10',
      },
    },
  ],
  defaultVariants: {
    mode: 'neutral',
    tabSetType: 'primary',
  },
});

import { sva } from '@/styled-system/css';

export const field = sva({
  slots: [
    'root',
    'hint',
    'label',
    'horizontalLabelWithHint',
    'footer',
    'footerIcon',
    'supplementary',
    'element',
    'labelContainer',
    'fieldContainer',
  ],
  base: {
    root: {
      display: 'block',
      maxWidth: '12/12',
      position: 'relative',
    },
    element: {
      position: 'relative',
      '& > .ids-radio-group:first-child, & > .ids-checkbox-group:first-child, & > .ids-checkbox:first-child':
        {
          mt: 'spacing.1',
        },
    },
    hint: {
      color: 'colour.neutral.70',
      mb: 'spacing.1',
      textStyle: 'typography.body.sm',
    },
    footer: {
      textStyle: 'typography.body.sm.regular',
      mt: 'spacing.1',
    },
    footerIcon: {
      // `&&` so this wins over IressIcon's own vertical alignment.
      '&&': {
        verticalAlign: '[-1.5px]',
      },
    },
    supplementary: {
      fontSize: 'inherit',
    },
    label: {
      mb: 'spacing.2',
    },
    horizontalLabelWithHint: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'spacing.1',
    },
    labelContainer: {},
    fieldContainer: {
      '& .ids-popover__content': {
        zIndex: '100',
      },
    },
  },
  variants: {
    horizontal: {
      true: {
        root: {
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gridTemplateRows: 'auto auto',
          gridTemplateAreas: '"label field" ". footer"',
          columnGap: 'spacing.2',
          alignItems: 'center',
        },
        labelContainer: {
          gridArea: 'label',
          alignSelf: 'center',
        },
        fieldContainer: {
          gridArea: 'field',
        },
        footer: {
          gridArea: 'footer',
          mt: 'spacing.1',
        },
        label: {
          mb: 'none',
        },
        element: {
          '& > .ids-radio-group:first-child, & > .ids-checkbox-group:first-child, & > .ids-checkbox:first-child':
            {
              mt: 'spacing.0',
            },
        },
      },
    },
    hasError: {
      true: {
        root: {
          _nestedFormElements: {
            '--iress-border-color': '{colors.colour.system.danger.fill}',
          },
        },
      },
    },
    hasHint: {
      true: {
        label: {
          mb: 'spacing.1',
        },
      },
    },
    hiddenLabel: {
      true: {
        label: {
          mb: 'none',
        },
      },
    },
    multipleFields: {
      true: {
        supplementary: {
          position: 'relative',

          _after: {
            content: '""',
            position: 'absolute',
            left: '[0]',
            right: '[0]',
            bottom: '[100%]',
            borderBottom: 'divider',
          },
        },
      },
    },
    removeErrorMargin: {
      true: {
        root: {
          mb: 'none',
        },
        footer: {
          position: 'static',
          mt: 'none',
        },
      },
      false: {
        root: {
          mb: 'field.footer',
        },
        footer: {
          position: 'absolute',
          left: 'spacing.0',
          right: 'spacing.0',
          top: '[100%]',
          mt: 'spacing.1',
        },
      },
    },
  },
});

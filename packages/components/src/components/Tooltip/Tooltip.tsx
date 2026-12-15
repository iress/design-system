import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { cx } from '@/styled-system/css';
import {
  autoPlacement,
  flip,
  shift,
  offset,
  FloatingPortal,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { propagateTestid } from '@helpers/utility/propagateTestid';
import { toArray } from '@helpers/formatting/toArray';
import { idsLogger } from '@/helpers/utility/idsLogger';
import { focusableElements } from '@/helpers/dom/focusableElements';
import { tooltip } from './Tooltip.styles';
import {
  type FloatingUIAligns,
  type FloatingUIContainer,
  type IressStyledProps,
} from '@/types';
import { styled } from '@/styled-system/jsx';
import { GlobalCSSClass } from '@/enums';
import { useTooltipContainer } from './hooks/useTooltipContainer';

export interface IressTooltipProps extends IressStyledProps {
  /**
   * Sets the alignment of the popover relative to the activator element.
   * @default top
   */
  align?: FloatingUIAligns;

  /**
   * The element to add a tooltip to.
   */
  children: ReactNode;

  /**
   * The container element to render the tooltip into.
   * Overrides the container set by `IressTooltipProvider`.
   */
  container?: FloatingUIContainer;

  /**
   * Sets the tooltip display delay in milliseconds.
   * @default 500
   */
  delay?: number;

  /**
   * Only used for internal testing.
   * @default false
   */
  open?: boolean;

  /**
   * Sets the tooltip text. Can accept a string or an array of strings - if given an array, will output each string on a new line.
   */
  tooltipText: string | string[];

  /**
   * Visual variant of the tooltip.
   * - When not set (default): renders plain text, with arrays shown as multiple lines separated by line breaks.
   * - `rich`: Displays structured content with the first line as a prominent name and subsequent lines as muted metadata.
   */
  variant?: 'rich';
}

/**
 * Shows additional contextual information on hover or focus of a trigger element.
 *
 * @example
 * ```tsx
 * import { IressTooltip, IressButton } from '@iress-oss/ids-components';
 *
 * <IressTooltip tooltipText="More info">
 *   <IressButton>Hover me</IressButton>
 * </IressTooltip>
 * ```
 */
export const IressTooltip = ({
  children,
  className,
  align = 'top',
  container,
  delay = 500,
  open = false,
  tooltipText,
  variant,
  'data-testid': testid,
  ...restProps
}: IressTooltipProps) => {
  const classes = tooltip({ variant });
  const isAuto = align === 'auto';
  const { container: providerContainer } = useTooltipContainer();
  const resolvedContainer =
    container !== undefined ? container : providerContainer;
  const [isOpen, setIsOpen] = useState(open);
  const { refs, floatingStyles, context } = useFloating({
    placement: isAuto ? undefined : align,
    open: isOpen,
    onOpenChange: setIsOpen,
    middleware: [offset(5), isAuto ? autoPlacement() : flip(), shift()],
  });
  const hover = useHover(context, {
    move: false,
    restMs: delay,
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'tooltip' });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  useEffect(() => {
    if (!children || !refs.reference.current) return;

    const hasFocusable =
      focusableElements(refs.reference.current as HTMLElement).length > 0;

    if (!hasFocusable) {
      idsLogger(
        `IressTooltip: The content that activates the tooltip is not focusable,
            which is a failure of WCAG Level AA Success Criterion 1.4.13 - Content on Hover or Focus.
            To fix this warning, change the activator to either IressButton, IressMenuItem or another focusable component.`,
        'warn',
      );
    }
  }, [children, refs.reference]);

  const floatingContent = isOpen && (
    <div
      className={classes.content}
      style={floatingStyles}
      data-testid={propagateTestid(testid, 'tooltip-text')}
      // eslint-disable-next-line @typescript-eslint/unbound-method -- Floating UI types refs as methods, but they are stable callbacks that do not use `this`
      ref={refs.setFloating}
      {...getFloatingProps()}
    >
      {variant === 'rich'
        ? toArray(tooltipText).map((line, index) => (
            <span
              key={index}
              className={index === 0 ? classes.richName : classes.richMeta}
            >
              {line}
            </span>
          ))
        : toArray(tooltipText).map((line, index, array) => (
            <Fragment key={index}>
              {line}
              {index < array.length - 1 && <br />}
            </Fragment>
          ))}
    </div>
  );

  return (
    <styled.div
      className={cx(classes.root, className, GlobalCSSClass.Tooltip)}
      {...restProps}
      data-testid={testid}
    >
      <div
        className={classes.activator}
        data-testid={propagateTestid(testid, 'activator')}
        // eslint-disable-next-line @typescript-eslint/unbound-method -- Floating UI types refs as methods, but they are stable callbacks that do not use `this`
        ref={refs.setReference}
        {...getReferenceProps()}
      >
        {children}
      </div>
      {resolvedContainer ? (
        <FloatingPortal root={resolvedContainer}>
          {floatingContent}
        </FloatingPortal>
      ) : (
        floatingContent
      )}
    </styled.div>
  );
};
IressTooltip.displayName = 'IressTooltip';

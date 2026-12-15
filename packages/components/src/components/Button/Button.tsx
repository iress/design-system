import {
  type ComponentPropsWithRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type MouseEvent,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
  forwardRef,
  useCallback,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { IressSpinner } from '../Spinner';
import { GlobalCSSClass } from '@/enums';
import { type Breakpoints } from '@/types';
import { type ButtonGroupItemProps, useButtonGroupItem } from '../ButtonGroup';
import { splitCssProps } from '@/styled-system/jsx';
import { css, cx } from '@/styled-system/css';
import { button } from '@/styled-system/recipes';
import {
  type IressAnalyticsProps,
  type IressCSSProps,
  type IressTestProps,
} from '@/interfaces';
import { getAnalyticsAttribute } from '@/helpers/utility/getAnalyticsAttribute';
import { usePopover } from '../Popover';
import type { MaterialSymbol } from 'material-symbols';
import { IressIcon } from '../Icon';
import { IressTooltip } from '../Tooltip';

export type ButtonElement<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
> = C extends ElementType ? C : THref extends string ? 'a' : 'button';
export type ButtonRef<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
> = ComponentPropsWithRef<ButtonElement<C, THref>>['ref'];
export type ButtonInstance<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
> = Exclude<Parameters<Exclude<ButtonRef<C, THref>, undefined>>[0], null>;

export interface ButtonRenderProps<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
> {
  /**
   * Used to describe the expected action of this button.
   */
  children?: ReactNode;

  /**
   * The classes to be applied to the button.
   */
  className?: string;

  /**
   * Handles the selection of the menu item.
   */
  onClick?: MouseEventHandler<ButtonInstance<C, THref>>;
}

export interface InternalButtonProps<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
>
  extends
    IressCSSProps,
    IressTestProps,
    IressAnalyticsProps,
    ButtonGroupItemProps {
  /**
   * Sets the active state of the button, usually used to indicate the button has activated a modal, popover or slideout.
   */
  active?: boolean;

  /**
   * Content for the append slot.
   */
  append?: ReactNode;

  /**
   * Content is placed between prepend and append if provided. Used to describe the expected action of this button.
   */
  children?: ReactNode;

  /**
   * Makes the button more compact by reducing padding and font size. Used for buttons with icon only or when space is limited.
   */
  compact?: boolean;

  /**
   * **Discouraged: prefer an enabled button with clear feedback.**
   * Disabled buttons do not explain why an action is unavailable or how to proceed.
   *
   * Before using this prop, read the [IDS best practices and alternatives to disabled buttons](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-button--docs#avoid-using-disabled).
   * - Incomplete forms, including long or complex forms: keep submit enabled and use `IressForm` validation on submit.
   * - Actions in progress: use `loading` to communicate progress and prevent duplicate clicks.
   * - Missing permissions or prerequisites: hide unavailable actions or explain what is needed.
   *
   * When true, uses `aria-disabled` rather than native `disabled`. The default button remains keyboard-focusable and available to screen readers, but activation and `onClick` are blocked.
   * If unavoidable, provide visible text adjacent to the button explaining why and what to do next, associated using `aria-describedby`.
   * Do not rely on a tooltip or an `onClick` toast to explain a disabled button.
   */
  disabled?: boolean;

  /**
   * Change the component that will be rendered as the button, used for third-party libraries that require a specific element type.
   * By default, it will render a button or an anchor tag based on the `href` prop.
   */
  element?: C;

  /**
   * If `true`, the button will stretch to fill it's container. The prop is responsive, so you can set the breakpoint(s) at which the button will be fluid.
   *
   * All breakpoints: `fluid={true}`
   * Up to a specific breakpoint: `fluid="md"`
   */
  fluid?: true | Breakpoints;

  /**
   * Contains a URL or a URL fragment that the hyperlink points to.
   * If this property is set, an anchor tag will be rendered.
   */
  href?: THref;

  /**
   * The icon to be displayed in the button. If provided, the icon will be displayed and the `children` will be used as screen reader text (although you can explicitly override this with `aria-label`)
   */
  icon?: MaterialSymbol;

  /**
   * When true, button is in loading state. If provided a string, will be used as the loading text for screen readers.
   */
  loading?: boolean | string;

  /**
   * Style of the button.
   * - Primary: Used for the main action on a page. Usually only used once per screen.
   * - Secondary: Used for secondary actions on a page, often an action on multiple `IressPanel`s. Can used multiple times per screen.
   * - Tertiary: Used for tertiary actions on a page, often the secondary action on multiple `IressPanel`s. Can used multiple times per screen.
   * - Quaternary: Used for less prominent actions, often used for preference toggles (eg. Collapse all).
   * - Muted: Used for less prominent actions, often used inline with headings. They are mainly used with icons only.
   *
   * **Migrating to version 6**
   * - `link` mode has been removed. If it is an action, use the `tertiary` mode. If it is a link inside a paragraph, use the new `IressLink` component instead.
   * - `danger` has been removed. Please use the `status` prop instead.
   * - `positive` and `success` have been removed. Please use the `status` prop instead.
   */
  mode?: 'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'muted';

  /**
   * Emitted when the menu item is clicked.
   */
  onClick?: MouseEventHandler<ButtonInstance<C, THref>>;

  /**
   * Content for the prepend slot.
   */
  prepend?: ReactNode;

  /**
   * Prevents text wrapping if set to true.
   */
  noWrap?: boolean;

  /**
   * An optional status to assign to the button.
   * - `success`: Indicates a successful or positive action.
   * - `danger`: Indicates a dangerous or potentially negative action.
   */
  status?: 'success' | 'danger';
}

export type IressButtonProps<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
> = Omit<
  ComponentPropsWithoutRef<ButtonElement<C, THref>>,
  keyof InternalButtonProps<C, THref>
> &
  InternalButtonProps<C, THref>;

const Button = <
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
>(
  {
    active,
    analytics,
    append,
    children,
    className,
    compact,
    disabled,
    'aria-disabled': ariaDisabled,
    element,
    fluid,
    icon,
    loading = false,
    mode = 'secondary',
    prepend,
    noWrap = false,
    onClick,
    status,
    value: valueProp,
    ...restProps
  }: IressButtonProps<C, THref>,
  ref: Ref<ButtonRef<C, THref>>,
) => {
  const spinnerId = useId();
  const value =
    valueProp ??
    (typeof children === 'string' ||
    typeof children === 'number' ||
    typeof children === 'boolean'
      ? children
      : undefined);
  const popover = usePopover();
  const elementRef = useRef<ButtonInstance<C, THref> | null>(null);
  const buttonGroupItem = useButtonGroupItem({ value });

  // Explicit `compact` prop wins; otherwise inherit from a compact button group.
  const isCompact = compact ?? buttonGroupItem?.compact;

  const buttonMode = useMemo(() => {
    if (!buttonGroupItem) return mode;
    // In a compact (segmented control) group the selected state is rendered as
    // a white "pill" by the button group styles, so keep segments tertiary and
    // avoid the solid primary fill the default toggle uses when active.
    if (buttonGroupItem.compact) return 'tertiary';
    return buttonGroupItem.active ? 'primary' : 'tertiary';
  }, [buttonGroupItem, mode]);

  const styles = button({
    active:
      active ?? popover?.isActiveActivator(elementRef.current as HTMLElement),
    compact: isCompact,
    fluid: fluid === true ? 'true' : fluid,
    inButtonGroup: !!buttonGroupItem,
    mode: buttonMode,
    iconOnly: !!icon,
    disabled: !!loading || !!disabled,
    noWrap,
    status,
  });

  const [styleProps, nonStyleProps] = useMemo(
    () => splitCssProps(restProps),
    [restProps],
  );

  const handleClick = useCallback(
    (e: MouseEvent<ButtonInstance<C, THref>>) => {
      if (disabled) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (loading) return;
      onClick?.(e);
      buttonGroupItem?.toggle();
    },
    [buttonGroupItem, disabled, loading, onClick],
  );

  const renderProps = useMemo<ButtonRenderProps<C, THref>>(
    () => ({
      children: (
        <>
          {prepend && !loading && (
            <span className={styles.prepend}>{prepend}</span>
          )}
          {!!loading && (
            <IressSpinner
              className={styles.spinner}
              id={spinnerId}
              screenreaderText={loading === true ? 'Loading' : loading}
            />
          )}
          {icon ? <IressIcon name={icon} /> : children}
          {append && <span className={styles.append}>{append}</span>}
        </>
      ),
      className: cx(
        className,
        GlobalCSSClass.FormElement,
        GlobalCSSClass.FormElementInner,
        styles.root,
        css(styleProps),
        GlobalCSSClass.Button,
      ),
      onClick: handleClick,
    }),
    [
      append,
      children,
      className,
      handleClick,
      icon,
      loading,
      prepend,
      spinnerId,
      styleProps,
      styles.append,
      styles.prepend,
      styles.root,
      styles.spinner,
    ],
  );

  useImperativeHandle(ref, () => elementRef.current!);

  const Component = useMemo(
    () => element ?? (nonStyleProps.href ? 'a' : 'button'),
    [element, nonStyleProps.href],
  );

  if (icon && children) {
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    const childrenLabel = String(children);

    return (
      <IressTooltip tooltipText={childrenLabel}>
        <Component
          aria-label={childrenLabel}
          aria-describedby={loading ? spinnerId : undefined}
          type={element || !nonStyleProps.href ? 'button' : undefined}
          data-analytics={getAnalyticsAttribute(analytics)}
          {...renderProps}
          {...buttonGroupItem?.props}
          {...nonStyleProps}
          aria-disabled={disabled ? true : ariaDisabled}
          ref={elementRef}
        />
      </IressTooltip>
    );
  }

  return (
    <Component
      aria-describedby={loading ? spinnerId : undefined}
      type={element || !nonStyleProps.href ? 'button' : undefined}
      data-analytics={getAnalyticsAttribute(analytics)}
      {...renderProps}
      {...buttonGroupItem?.props}
      {...nonStyleProps}
      aria-disabled={disabled ? true : ariaDisabled}
      ref={elementRef}
    />
  );
};

/**
 * A clickable element used to perform an action.
 *
 * @example
 * ```tsx
 * import { IressButton } from '@iress-oss/ids-components';
 *
 * <IressButton mode="primary">Submit</IressButton>
 * ```
 */
export const IressButton = forwardRef(Button) as (<
  C extends ElementType | undefined = undefined,
  THref extends string | undefined = undefined,
>(
  props: IressButtonProps<C, THref> & {
    ref?: ButtonRef<C, THref>;
  },
) => ReactElement) & {
  displayName: 'IressButton';
};

IressButton.displayName = 'IressButton';

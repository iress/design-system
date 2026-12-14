import {
  type ForwardedRef,
  forwardRef,
  type ReactNode,
  useContext,
  useRef,
} from 'react';
import { GlobalCSSClass } from '@/enums';
import { propagateTestid } from '@helpers/utility/propagateTestid';
import {
  PopoverActivator,
  type PopoverActivatorProps,
} from './components/PopoverActivator';
import { PopoverContent } from './components/PopoverContent';
import {
  type FloatingUIAligns,
  type FloatingUIContainer,
  type IressStyledProps,
} from '@/types';
import { type OffsetOptions, type OpenChangeReason } from '@floating-ui/react';
import { splitCssProps, styled } from '@/styled-system/jsx';
import { css, cx } from '@/styled-system/css';
import {
  type PopoverRef,
  usePopoverImperativeHandle,
} from './hooks/usePopoverImperativeHandle';
import { popover } from './Popover.styles';
import { type IressCustomiseSlot } from '@/interfaces';
import {
  FloatingPopoverContext,
  type FloatingPopoverHookReturn,
  useFloatingPopover,
} from './hooks/useFloatingPopover';

export interface IressPopoverProps extends IressStyledProps {
  /**
   * Content for an activator element, usually an `IressButton`.
   */
  activator: PopoverActivatorProps['children'];

  /**
   * Sets the alignment of the popover relative to the activator element.
   * @default auto
   */
  align?: FloatingUIAligns;

  /**
   * The content to render within the popover.
   */
  children?: ReactNode;

  /**
   * The container element to render the popover into.
   * By default, the popover will render where its parent is rendered.
   *
   * **Note:** If the `container` doesn’t exist when the popover is mounted, ensure you pass an element directly (not a ref) and specify null as the default value before it is set. This lets it wait for the root to be available. For example, if you reference the parent element of a popover.
   */
  container?: FloatingUIContainer;

  /**
   * Class name of the popover content.
   * @deprecated Use `contentStyle` instead.
   */
  contentClassName?: string;

  /**
   * This allows you to customise the content styling specifically, which is the floating element.
   * It accepts an object with any of the styling properties available on `IressCSSProps`, as well as `className` and `style`.
   */
  contentStyle?: IressCustomiseSlot;

  /**
   * When set to `true` the popover will be visible by default. Use for uncontrolled popovers.
   */
  defaultShow?: boolean;

  /**
   * Sets the display mode of popover.
   * @default overlay
   */
  displayMode?: 'inline' | 'overlay';

  /**
   * Popovers can be fluid, meaning they will take up the full width of their container.
   */
  fluid?: boolean;

  /**
   * Which index to start the focus on when the popover is opened. Only works with `type` listbox and menu.
   * Note: The index must exist in the list of items, otherwise it will not work.
   */
  focusStartIndex?: number;

  /**
   * Sets the popover to match the width of the activator.
   * Note: This only works when `displayMode="overlay"`.
   */
  matchActivatorWidth?: boolean;

  /**
   * The offset of the popover from its default position. This can be a number or an object with `mainAxis` and `crossAxis` properties, which specify the offset in pixels along the main axis (the axis along which the popover is aligned) and the cross axis (the perpendicular axis).
   * @default 5
   */
  offset?: OffsetOptions | number;

  /**
   * Is called when popover is activated.
   */
  onActivated?: (
    e?: Event,
    reason?: OpenChangeReason,
    activeIndex?: number | null,
  ) => void;

  /**
   * Is called when popover is deactivated.
   */
  onDeactivated?: (
    e?: Event,
    reason?: OpenChangeReason,
    activeIndex?: number | null,
  ) => void;

  /**
   * Is called when registered popover items are navigated using arrow keys. Only works with `type` listbox and menu.
   */
  onNavigate?: (activeIndex: number | null) => void;

  /**
   * When set to `true` the modal will be visible. Use for controlled popovers.
   */
  show?: boolean;

  /**
   * Describes the type of content contained in the popover.
   */
  type?: NonNullable<FloatingPopoverHookReturn['type']>;

  /**
   * Whether the focus is virtual (using `aria-activedescendant`).
   * Use this if you need focus to remain on the reference element (such as an input), but allow arrow keys to navigate items.
   * Note: This is only applicable when type is set to: `listbox` or `menu`, and only works out of the box with `IressMenu` and its subcomponents.
   * @default false
   */
  virtualFocus?: boolean;

  /**
   * Whether this popover uses nested navigation (ArrowRight to open, ArrowLeft to close).
   * When not set, this is auto-detected based on whether the popover is inside another popover.
   */
  nested?: boolean;
}

const Popover = (
  {
    activator,
    align = 'auto',
    children,
    className,
    container,
    contentClassName,
    contentStyle = {},
    defaultShow,
    displayMode = 'overlay',
    fluid,
    focusStartIndex,
    matchActivatorWidth: matchActivatorWidthProp,
    offset,
    onActivated,
    onDeactivated,
    onNavigate,
    type,
    show,
    virtualFocus,
    nested: nestedProp,
    ...restProps
  }: IressPopoverProps,
  ref: ForwardedRef<PopoverRef>,
) => {
  const element = useRef<HTMLDivElement>(null);
  const parentPopover = useContext(FloatingPopoverContext);
  const matchActivatorWidth =
    matchActivatorWidthProp && displayMode === 'overlay';
  const classes = popover({ fluid, matchActivatorWidth });
  const styles = popover.raw({ fluid, matchActivatorWidth });

  const [styleContentProps, nonStyleContentProps] = splitCssProps(contentStyle);

  const context = useFloatingPopover({
    align,
    defaultShow,
    focusStartIndex,
    matchActivatorWidth,
    nested: nestedProp ?? !!parentPopover,
    offset,
    onActivated,
    onDeactivated,
    onNavigate,
    show,
    type,
    virtualFocus,
  });

  usePopoverImperativeHandle(ref, context);

  return (
    <FloatingPopoverContext.Provider value={context}>
      <styled.div
        {...restProps}
        className={cx(
          className,
          GlobalCSSClass.FormElement,
          classes.root,
          GlobalCSSClass.Popover,
        )}
        ref={element}
      >
        <PopoverActivator
          className={cx(classes.activator, GlobalCSSClass.PopoverActivator)}
          data-testid={propagateTestid(restProps['data-testid'], 'activator')}
        >
          {activator}
        </PopoverActivator>
        <PopoverContent
          {...nonStyleContentProps}
          className={cx(
            contentClassName,
            contentStyle?.className,
            GlobalCSSClass.PopoverContent,
            css(styles.content, styleContentProps),
          )}
          container={container}
          data-testid={propagateTestid(restProps['data-testid'], 'content')}
          displayMode={displayMode}
          virtualFocus={virtualFocus}
        >
          {children}
        </PopoverContent>
      </styled.div>
    </FloatingPopoverContext.Provider>
  );
};

/**
 * Displays floating content anchored to a trigger element.
 *
 * @example
 * ```tsx
 * import { IressPopover, IressButton } from '@iress-oss/ids-components';
 *
 * <IressPopover activator={<IressButton>Open</IressButton>}>Popover content</IressPopover>
 * ```
 */
export const IressPopover = forwardRef(Popover);

IressPopover.displayName = 'IressPopover';

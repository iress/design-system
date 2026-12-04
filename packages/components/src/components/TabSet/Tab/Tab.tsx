import {
  Children,
  forwardRef,
  type ForwardRefExoticComponent,
  isValidElement,
  type ReactNode,
  type Ref,
  type RefAttributes,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactElement,
  useContext,
  useEffect,
} from 'react';
import { useIdIfNeeded } from '@/hooks';
import { createPortal } from 'react-dom';
import {
  type FormControlValue,
  type IressStyledProps,
  type IressUnstyledProps,
} from '@/types';
import { styled } from '@/styled-system/jsx';
import { tab, tabPill } from './Tab.styles';
import { cx } from '@/styled-system/css';
import { CompositeItem } from '@floating-ui/react';
import { focusableElements } from '@/helpers/dom/focusableElements';
import { GlobalCSSClass } from '@/enums';
import { type ButtonElement } from '@/components/Button';
import { idsLogger } from '@/helpers/utility/idsLogger';
import { TabSetContext } from '../TabSetProvider';

export interface IressTabPillProps {
  /**
   * The short count or text shown in the pill, such as `2` or `3/6`.
   */
  children: ReactNode;

  /**
   * The colour of the pill. Use a status colour when the count needs
   * attention, for example `danger` for overdue items. Make sure the label
   * also says why, as colour alone is not enough.
   * @default 'neutral'
   */
  mode?: 'neutral' | 'danger' | 'info' | 'success' | 'warning';
}

/**
 * `Children.toArray` drops everything React renders as nothing (`null`,
 * `undefined`, booleans and empty arrays), but keeps an empty string. A `0`
 * count is content, so it is kept.
 */
const hasPillContent = (content: ReactNode) =>
  Children.toArray(content).some((child) => child !== '');

/**
 * `pill` accepts a `ReactNode` or an `IressTabPillProps` object. React elements,
 * arrays and portals are also objects, so they are ruled out first.
 */
const isPillProps = (
  pill: ReactNode | IressTabPillProps,
): pill is IressTabPillProps =>
  typeof pill === 'object' &&
  pill !== null &&
  !Array.isArray(pill) &&
  !isValidElement(pill) &&
  !('$$typeof' in pill) &&
  'children' in pill;

export type IressTabProps<THref extends string | undefined = undefined> = Omit<
  IressStyledProps<ButtonElement<undefined, THref>>,
  'value'
> & {
  /**
   * Sets the active styling of the tab.
   */
  active?: boolean;

  /**
   * Text to be displayed inside the tab panel.
   */
  children?: ReactNode;

  /**
   * Contains a URL or a URL fragment that the hyperlink points to.
   * If this property is set, an anchor tag will be rendered.
   *
   * **Note:** This prop should be avoided when using `children`.
   */
  href?: THref;

  /**
   * The label of this tab.
   */
  label: ReactNode;

  /**
   * A short count or status shown in a compact pill after the label, such as
   * the number of items in the tab. The tab styles the pill for each state, so
   * it stays readable when the tab is hovered or active.
   *
   * Pass a number or string for a neutral pill, or an object to configure the
   * pill, for example `{ children: 3, mode: 'danger' }`.
   *
   * Keep it short: a number or a fraction such as `3/6`.
   */
  pill?: ReactNode | IressTabPillProps;

  /**
   * You can provide your own value to allow you to control its active state when used in `IressTabSet`.
   */
  value?: FormControlValue;
};

interface TabInsideTabSetProps extends IressUnstyledProps {
  activate: () => void;
  selected?: boolean;
}

interface TabSetItemRenderProps extends IressUnstyledProps {
  ref?: (instance: HTMLElement | null) => void;
}

/**
 * This function is used to transfer composite props from Floating UI to the focusable element, in this case usually the button.
 * @param element The element to transfer props from (usually the composite item which is a div).
 * @param focusable The focusable element to transfer props to (usually the button).
 * @param htmlProps The renderProps from the composite item.
 * @param selected Whether the item is selected or not.
 */
const transferCompositePropsToFocusableElement = (
  element: HTMLElement,
  focusable: HTMLElement,
  htmlProps: TabSetItemRenderProps,
  selected?: boolean,
) => {
  const elementWithId = element.querySelector('[id]');
  const id = elementWithId?.getAttribute('id');

  elementWithId?.removeAttribute('id');
  element.removeAttribute('tabindex');
  element.removeAttribute('data-active');
  element.removeAttribute('aria-selected');

  htmlProps.ref?.(focusable);
  focusable.tabIndex = selected ? 0 : -1;

  if (selected) {
    focusable.setAttribute('data-active', '');
  } else {
    focusable.removeAttribute('data-active');
  }

  if (id) {
    focusable.setAttribute('id', id);
  }

  focusable.setAttribute('aria-selected', String(selected));
};

const TabInsideTabSet = ({
  activate,
  children,
  selected,
  ...restProps
}: TabInsideTabSetProps) => (
  <CompositeItem
    render={(htmlProps: TabSetItemRenderProps) => (
      <div
        {...restProps}
        {...htmlProps}
        aria-selected={selected}
        onClick={() => activate()}
        onKeyDown={(e) => ['Space', 'Enter'].includes(e.key) && activate()}
        ref={(element) => {
          if (!element) return;

          const focusable = focusableElements(element)[0];
          if (!focusable) return;

          transferCompositePropsToFocusableElement(
            element,
            focusable,
            htmlProps,
            selected,
          );
        }}
      >
        {children}
      </div>
    )}
  />
);

TabInsideTabSet.displayName = 'TabInsideTabSet';

const Tab = <THref extends string | undefined = undefined>(
  {
    active,
    children,
    className: classNameProp,
    'data-testid': dataTestId,
    href,
    label,
    pill,
    type = 'button',
    value,
    ...restProps
  }: IressTabProps<THref>,
  ref: Ref<HTMLElementTagNameMap[ButtonElement<undefined, THref>]>,
) => {
  const id = useIdIfNeeded({ id: restProps.id });
  const element =
    useRef<HTMLElementTagNameMap[ButtonElement<undefined, THref>]>(null);
  const tabSet = useContext(TabSetContext);
  const { register, unregister, setHover } = tabSet ?? {};
  const { onMouseEnter, onMouseLeave } = restProps;

  useImperativeHandle(ref, () => element.current!);

  useLayoutEffect(() => {
    const node = element.current;
    if (node) {
      register?.(node, value);
      return () => unregister?.(node);
    }
  }, [register, unregister, value]);

  const isActive = tabSet ? tabSet.isActive(element.current) : active;

  // Centre this tab within an overflowing tab list when the selection moves to
  // it from another tab (e.g. keyboard navigation). Ignores the initial
  // selection and unrelated tab set updates such as hover. Only the tab list is
  // scrolled horizontally; scrollIntoView would also scroll the page.
  const activeTab = tabSet?.active;
  const previousActiveTab = useRef(activeTab);
  useEffect(() => {
    const previous = previousActiveTab.current;
    previousActiveTab.current = activeTab;

    const node = element.current;
    if (!node || activeTab !== node || !previous || previous === node) return;

    const tabList = node.closest<HTMLElement>('[role="tablist"]');
    if (!tabList || tabList.scrollWidth <= tabList.clientWidth) return;

    const tabRect = node.getBoundingClientRect();
    const tabListRect = tabList.getBoundingClientRect();
    const left =
      tabList.scrollLeft +
      tabRect.left -
      tabListRect.left -
      (tabListRect.width - tabRect.width) / 2;

    // Made optional so it doesnt crash jsdom tests
    tabList.scrollTo?.({ left, behavior: 'smooth' });
  }, [activeTab]);

  const className = cx(
    classNameProp,
    tab({ active: isActive, insideTabSet: !!tabSet, tabSetType: tabSet?.type }),
    GlobalCSSClass.Tab,
  );

  const { children: pillContent, mode: pillMode } = isPillProps(pill)
    ? pill
    : { children: pill, mode: undefined };

  const content = (
    <>
      {label}
      {hasPillContent(pillContent) && (
        <>
          {/* Keeps "Comments 2" readable as the tab's name. A flex item that
              is only a space doesn't render, so it adds no visual gap. */}{' '}
          <span
            className={tabPill({
              active: isActive,
              mode: pillMode,
              tabSetType: tabSet?.type,
            })}
          >
            {pillContent}
          </span>
        </>
      )}
    </>
  );

  const handleMouseEnter = useCallback(
    (
      e: MouseEvent<
        HTMLElementTagNameMap['a'] & HTMLElementTagNameMap['button']
      >,
    ) => {
      onMouseEnter?.(e);
      setHover?.(e.currentTarget);
    },
    [onMouseEnter, setHover],
  );

  const handleMouseLeave = useCallback(
    (
      e: MouseEvent<
        HTMLElementTagNameMap['a'] & HTMLElementTagNameMap['button']
      >,
    ) => {
      onMouseLeave?.(e);
      setHover?.();
    },
    [onMouseLeave, setHover],
  );

  const Component = useMemo(
    () =>
      styled(href ? 'a' : 'button') as unknown as ForwardRefExoticComponent<
        IressStyledProps<ButtonElement<undefined, THref>> &
          RefAttributes<HTMLElementTagNameMap[ButtonElement<undefined, THref>]>
      >,
    [href],
  );

  if (children && href) {
    idsLogger(
      'IressTab: You should not use `children` with `href` prop, as the `children` will be seen before the page navigates.',
    );
  }

  if (tabSet) {
    const showPanel = children && isActive;

    return (
      <>
        <TabInsideTabSet
          activate={() => tabSet.activate(element.current)}
          selected={isActive}
        >
          <Component
            className={className}
            aria-controls={children ? `${id}--panel` : undefined}
            role="tab"
            data-testid={dataTestId}
            {...(restProps as IressStyledProps<
              ButtonElement<undefined, THref>
            >)}
            href={href}
            id={id}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            ref={element}
            type={type}
          >
            {content}
          </Component>
        </TabInsideTabSet>
        {tabSet.panel &&
          createPortal(
            <div
              aria-labelledby={id}
              id={`${id}--panel`}
              role="tabpanel"
              onKeyDown={(e) => {
                // Only stop propagation for arrow keys to allow normal keyboard navigation
                if (
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown'
                ) {
                  e.stopPropagation();
                }
              }}
              hidden={!showPanel}
            >
              {children}
            </div>,
            tabSet.panel,
            `${id}--panel`,
          )}
      </>
    );
  }

  return (
    <Component
      className={className}
      data-testid={dataTestId}
      {...(restProps as IressStyledProps<ButtonElement<undefined, THref>>)}
      href={href}
      id={id}
      ref={element}
      type={type}
    >
      {content}
    </Component>
  );
};

/**
 * A single tab within a tab set, with a label for the tab button and children for the panel content.
 *
 * @example
 * ```tsx
 * import { IressTabSet, IressTab } from '@iress-oss/ids-components';
 *
 * <IressTabSet>
 *   <IressTab label="Details">Panel content</IressTab>
 * </IressTabSet>
 * ```
 */
export const IressTab = forwardRef(Tab) as (<
  THref extends string | undefined = undefined,
>(
  props: IressTabProps<THref> & {
    ref?: Ref<HTMLElementTagNameMap[ButtonElement<undefined, THref>]>;
  },
) => ReactElement) & {
  displayName: 'IressTab';
};

IressTab.displayName = 'IressTab';

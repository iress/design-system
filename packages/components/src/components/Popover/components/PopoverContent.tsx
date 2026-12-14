import {
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingPortal,
  FloatingTree,
  useFloatingNodeId,
  useFloatingParentNodeId,
} from '@floating-ui/react';
import { composePopoverFloatingProps } from '../helpers/composeFloatingProps';
import { type FloatingUIContainer, type IressStyledProps } from '@/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { styled } from '@/styled-system/jsx';
import { usePopover } from '../hooks/usePopover';
import { usePopoverContainer } from '../hooks/usePopoverContainer';

export interface PopoverContentProps extends IressStyledProps {
  /**
   * The container element to render the popover into.
   */
  container?: FloatingUIContainer;

  /**
   * Whether the popover is displayed as an inline element or an overlay.
   */
  displayMode?: 'inline' | 'overlay';

  /**
   * Whether to use virtual focus management to prevent focus traps when using nested popovers.
   */
  virtualFocus?: boolean;
}

const PopoverContentInner = ({
  children,
  displayMode,
  id,
  observerTarget,
  style,
  virtualFocus,
  ...restProps
}: Omit<PopoverContentProps, 'container'> & {
  observerTarget?: Element;
}) => {
  const popover = usePopover();
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Fix accessibility issue with floating-ui focus guards
  // See: https://github.com/floating-ui/floating-ui/issues/2823
  useEffect(() => {
    if (popover?.show) {
      const target = observerTarget ?? document.body;

      const fixFocusGuards = () => {
        const focusGuards = target.querySelectorAll(
          '[data-floating-ui-focus-guard][aria-hidden="true"]',
        );
        focusGuards.forEach((guard) => {
          if (guard instanceof HTMLElement && guard.tabIndex !== -1) {
            guard.tabIndex = -1;
          }
        });
      };

      const handleAddedNode = (node: Node) => {
        if (
          node instanceof HTMLElement &&
          node.hasAttribute('data-floating-ui-focus-guard') &&
          node.getAttribute('aria-hidden') === 'true' &&
          node.tabIndex !== -1
        ) {
          node.tabIndex = -1;
        }
      };

      // Fix focus guards immediately
      const timeoutId = setTimeout(fixFocusGuards, 0);

      // Also observe for dynamically added focus guards
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach(handleAddedNode);
        });
      });

      observer.observe(target, {
        childList: true,
        subtree: true,
      });

      return () => {
        clearTimeout(timeoutId);
        observer.disconnect();
      };
    }
  }, [popover?.show, observerTarget]);

  useEffect(() => {
    if (popover?.show && popover.api.elements.reference) {
      returnFocusRef.current = popover.getFocusableActivator() ?? null;
    }
  }, [popover?.show, popover]);

  const returnFocus = useMemo(
    () => (virtualFocus ? false : returnFocusRef),
    [virtualFocus],
  );

  if (!popover) return null;

  const floatingProps = composePopoverFloatingProps(
    popover,
    displayMode,
    style,
    id,
  );

  return (
    <FloatingList elementsRef={popover.list}>
      <FloatingFocusManager
        context={popover.api.context}
        initialFocus={virtualFocus ? -1 : 0}
        modal={false}
        disabled={!popover?.show}
        returnFocus={returnFocus}
      >
        <styled.div
          {...restProps}
          hidden={!popover?.show}
          // eslint-disable-next-line @typescript-eslint/unbound-method -- Floating UI types refs as methods, but they are stable callbacks that do not use `this`
          ref={popover?.api.refs.setFloating}
          {...floatingProps}
        >
          {children}
        </styled.div>
      </FloatingFocusManager>
    </FloatingList>
  );
};

PopoverContentInner.displayName = 'PopoverContentInner';

const PopoverContentContainer = ({
  container,
  ...restProps
}: PopoverContentProps) => {
  const nodeId = useFloatingNodeId();
  const { container: providerContainer } = usePopoverContainer();
  const defaultContainer =
    restProps.displayMode === 'inline' ? undefined : providerContainer;
  const resolvedContainer =
    container !== undefined ? container : defaultContainer;

  // Resolve the observer target element reactively so that lazily-mounted
  // ref containers trigger a re-render once they become available.
  const [observerTarget, setObserverTarget] = useState<Element | undefined>();

  useEffect(() => {
    if (!resolvedContainer) {
      setObserverTarget(undefined);
      return;
    }
    const target =
      'current' in resolvedContainer
        ? (resolvedContainer.current ?? undefined)
        : (resolvedContainer ?? undefined);
    setObserverTarget(target);
  }, [resolvedContainer]);

  if (resolvedContainer) {
    return (
      <FloatingNode id={nodeId}>
        <FloatingPortal root={resolvedContainer} preserveTabOrder>
          <PopoverContentInner {...restProps} observerTarget={observerTarget} />
        </FloatingPortal>
      </FloatingNode>
    );
  }

  return (
    <FloatingNode id={nodeId}>
      <PopoverContentInner {...restProps} />
    </FloatingNode>
  );
};

PopoverContentContainer.displayName = 'PopoverContentContainer';

export const PopoverContent = (props: PopoverContentProps) => {
  const parentId = useFloatingParentNodeId();

  if (parentId === null) {
    return (
      <FloatingTree>
        <PopoverContentContainer {...props} />
      </FloatingTree>
    );
  }

  return <PopoverContentContainer {...props} />;
};

PopoverContent.displayName = 'PopoverContent';

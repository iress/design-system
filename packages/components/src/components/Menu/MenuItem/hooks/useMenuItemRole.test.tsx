import { renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { useMenuItemRole } from './useMenuItemRole';
import { IressMenu, IressMenuProps } from '../../Menu';
import { IressPopover, IressPopoverProps } from '@/components/Popover';

function renderHookInMenu(wrapperProps: Partial<IressMenuProps> = {}) {
  return renderHook(() => useMenuItemRole(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <IressMenu
        {...wrapperProps}
        id={wrapperProps.id ?? 'test'}
        layout={wrapperProps.layout ?? 'stack'}
        role={wrapperProps.role ?? 'list'}
      >
        {children}
      </IressMenu>
    ),
  });
}

function renderHookInPopover(wrapperProps: Partial<IressPopoverProps> = {}) {
  return renderHook(() => useMenuItemRole(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <IressPopover
        {...wrapperProps}
        activator={wrapperProps.activator ?? <button>Activator</button>}
      >
        {children}
      </IressPopover>
    ),
  });
}

describe('useMenuItemRole', () => {
  it('returns nothing if not in menu', () => {
    const hook = renderHook(() => useMenuItemRole());
    const role = hook.result.current;
    expect(role).toBeUndefined();
  });

  describe('inside menu', () => {
    it.each([
      { menuRole: 'listbox', expected: 'option' },
      { menuRole: 'menu', expected: 'menuitem' },
      { menuRole: 'list', expected: 'listitem' },
    ] as const)(
      'returns $expected if menu role=$menuRole',
      ({ menuRole, expected }) => {
        const hook = renderHookInMenu({ role: menuRole });
        const role = hook.result.current;
        expect(role).toBe(expected);
      },
    );
  });

  describe('inside popover', () => {
    it('returns option if popover type=listbox', () => {
      const hook = renderHookInPopover({ type: 'listbox' });
      const role = hook.result.current;
      expect(role).toBe('option');
    });

    it('returns menuitem if popover type=menu', () => {
      const hook = renderHookInPopover({ type: 'menu' });
      const role = hook.result.current;
      expect(role).toBe('menuitem');
    });
  });
});

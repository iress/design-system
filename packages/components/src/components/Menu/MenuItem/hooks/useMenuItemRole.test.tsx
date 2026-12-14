import { renderHook } from '@testing-library/react';
import { type PropsWithChildren } from 'react';
import { useMenuItemRole } from './useMenuItemRole';
import { type MenuProviderProps } from '../../Menu.types';
import { MenuProvider } from '../../MenuProvider';
import { IressPopover, type IressPopoverProps } from '@/main';

function renderHookInMenu(wrapperProps: Partial<MenuProviderProps> = {}) {
  return renderHook(() => useMenuItemRole(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <MenuProvider
        {...wrapperProps}
        id={wrapperProps.id ?? 'test'}
        layout={wrapperProps.layout ?? 'stack'}
        role={wrapperProps.role ?? 'list'}
      >
        {children}
      </MenuProvider>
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
      const hook = renderHookInPopover({ type: IressPopover.Type.Listbox });
      const role = hook.result.current;
      expect(role).toBe('option');
    });

    it('returns menuitem if popover type=menu', () => {
      const hook = renderHookInPopover({ type: IressPopover.Type.Menu });
      const role = hook.result.current;
      expect(role).toBe('menuitem');
    });
  });
});

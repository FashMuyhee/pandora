import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Lets screens inside the tabs hide the floating dock (e.g. while a selection bar replaces it). */
interface DockVisibilityValue {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}

const DockVisibilityContext = createContext<DockVisibilityValue | null>(null);

/** Provides dock visibility to the tab layout and its screens. */
export function DockVisibilityProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const value = useMemo(() => ({ hidden, setHidden }), [hidden]);
  return <DockVisibilityContext value={value}>{children}</DockVisibilityContext>;
}

/**
 * @returns True while some screen has asked to hide the dock. False outside the provider.
 */
export function useDockHidden(): boolean {
  return use(DockVisibilityContext)?.hidden ?? false;
}

/**
 * Hides the dock while `hide` is true, and shows it again when it turns false or the caller
 * unmounts. No-op outside the tab layout.
 *
 * @param hide - Whether the dock should be hidden right now.
 */
export function useHideDock(hide: boolean): void {
  const setHidden = use(DockVisibilityContext)?.setHidden;
  useEffect(() => {
    if (!setHidden) return;
    setHidden(hide);
    return () => setHidden(false);
  }, [hide, setHidden]);
}

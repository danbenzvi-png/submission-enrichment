import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface NavSlotValue {
  onShare: (() => void) | null;
  onExport: (() => void) | null;
  setActions: (actions: { onShare: () => void; onExport: () => void }) => void;
  clearActions: () => void;
}

const NavSlotContext = createContext<NavSlotValue | null>(null);

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

export function NavSlotProvider({ children }: { children: ReactNode }) {
  const [onShare, setOnShare] = useState<(() => void) | null>(null);
  const [onExport, setOnExport] = useState<(() => void) | null>(null);

  const setActions = useCallback(
    (actions: { onShare: () => void; onExport: () => void }) => {
      setOnShare(() => actions.onShare);
      setOnExport(() => actions.onExport);
    },
    []
  );

  const clearActions = useCallback(() => {
    setOnShare(null);
    setOnExport(null);
  }, []);

  return (
    <NavSlotContext.Provider value={{ onShare, onExport, setActions, clearActions }}>
      {children}
    </NavSlotContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

const NOOP: NavSlotValue = {
  onShare: null,
  onExport: null,
  setActions: () => {},
  clearActions: () => {},
};

export function useNavSlot() {
  const ctx = useContext(NavSlotContext);
  return ctx ?? NOOP;
}

/**
 * Called by pages that want to register Share/Export handlers in the TopNav dropdown.
 * Clears automatically on unmount.
 */
export function useRegisterNavActions(actions: { onShare: () => void; onExport: () => void }) {
  const { setActions, clearActions } = useNavSlot();

  useEffect(() => {
    setActions(actions);
    return () => clearActions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

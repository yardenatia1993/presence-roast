import {
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';
import { NavigationActions, ScreenName } from './navigationTypes';

const NavigationContext = createContext<NavigationActions | null>(null);

export function NavigationProvider({ children }: PropsWithChildren) {
  const [stack, setStack] = useState<ScreenName[]>(['Groups']);
  const route = stack[stack.length - 1] ?? 'Groups';

  const value = useMemo<NavigationActions>(() => ({
    route,
    canGoBack: stack.length > 1,
    navigate: (screen) => setStack((current) => [...current, screen]),
    replace: (screen) => setStack([screen]),
    goBack: () => setStack((current) => (current.length > 1 ? current.slice(0, -1) : current)),
  }), [route, stack]);

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const value = useContext(NavigationContext);

  if (!value) {
    throw new Error('useNavigation must be used inside NavigationProvider.');
  }

  return value;
}

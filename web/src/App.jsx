
import { AppProvider, useApp } from './state/AppContext.jsx';
import { useFadePresence } from './lib/fade.js';
import ShopShell from './components/shop/ShopShell.jsx';
import TestDriveHUD from './components/shop/TestDriveHUD.jsx';

function Router() {
  const { state } = useApp();
  // Linger 100ms after close so the shell's fade-out can play.
  const mounted = useFadePresence(state.open, 100);
  return mounted ? <ShopShell closing={!state.open} /> : null;
}

export default function App() {
  return (
    <AppProvider>
      <Router />
      <TestDriveHUD />
    </AppProvider>
  );
}


import { AnimatePresence } from 'framer-motion';
import { AppProvider, useApp } from './state/AppContext.jsx';
import ShopShell from './components/shop/ShopShell.jsx';
import TestDriveHUD from './components/shop/TestDriveHUD.jsx';

function Router() {
  const { state } = useApp();
  return (
    <AnimatePresence mode="wait">
      {state.open && <ShopShell key="shop" />}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router />
      <TestDriveHUD />
    </AppProvider>
  );
}

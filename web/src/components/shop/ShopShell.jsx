// nex_donatorsystem :: src/components/shop/ShopShell.jsx — NEX Development | wreckzy

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../state/AppContext.jsx';
import Sidebar          from './Sidebar.jsx';
import HomePage         from './pages/HomePage.jsx';
import TutorialPage     from './pages/TutorialPage.jsx';
import RedeemPage       from './pages/RedeemPage.jsx';
import PaymentModal     from './modals/PaymentModal.jsx';
import DealPurchaseModal from './modals/DealPurchaseModal.jsx';
import AdminPanel       from './admin/AdminPanel.jsx';
import Watermark        from '../ui/Watermark.jsx';
import Toasts           from '../ui/Toasts.jsx';

export default function ShopShell() {
  const { state } = useApp();
  const [page, setPage] = useState('home');
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="ox-panel relative w-[1280px] h-[820px] flex overflow-hidden shadow-2xl"
      >
        {state.settings?.bgImage && (
          <div
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              backgroundImage: `url('${state.settings.bgImage}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: parseFloat(state.settings.bgOpacity || '0.15'),
              filter: `blur(${parseInt(state.settings.bgBlur || '0', 10)}px)`,
            }}
          />
        )}

        <div className="relative z-10 flex w-full h-full">
          <Sidebar
            current={page}
            onSwitch={setPage}
            onOpenAdmin={() => setAdminOpen(true)}
          />

          <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col h-full overflow-hidden"
              >
                {page === 'home'     && <HomePage onSelectItem={setSelectedItem} onSelectDeal={setSelectedDeal} />}
                {page === 'tutorial' && <TutorialPage />}
                {page === 'redeem'   && <RedeemPage />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <Watermark />

        <PaymentModal
          open={!!selectedItem}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
        <DealPurchaseModal
          open={!!selectedDeal}
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
        />
        <AdminPanel
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
        />
      </motion.div>

      <Toasts />
    </>
  );
}

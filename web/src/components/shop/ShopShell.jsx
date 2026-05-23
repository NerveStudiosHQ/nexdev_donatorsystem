// nex_donatorsystem :: src/components/shop/ShopShell.jsx — NEX Development | wreckzy
//
// Outer panel: 1608x908 to match the reference layout.  Horizontal TopBar
// up top, content area below, every modal (payment / deal / redeem /
// admin) mounted at the root so they can overlay the whole panel.

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TopBar             from './TopBar.jsx';
import HomePage           from './pages/HomePage.jsx';
import TutorialPage       from './pages/TutorialPage.jsx';
import PaymentModal       from './modals/PaymentModal.jsx';
import DealPurchaseModal  from './modals/DealPurchaseModal.jsx';
import RedeemModal        from './modals/RedeemModal.jsx';
import AdminPanel         from './admin/AdminPanel.jsx';
import Watermark          from '../ui/Watermark.jsx';
import Toasts             from '../ui/Toasts.jsx';

export default function ShopShell() {
  const [page, setPage]             = useState('home');
  const [selectedItem, setSelItem]  = useState(null);
  const [selectedDeal, setSelDeal]  = useState(null);
  const [adminOpen, setAdminOpen]   = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[1608px] h-[908px] flex flex-col gap-6 p-6 bg-[#0d0d0d] rounded-[10px] overflow-hidden border-4 border-solid border-white/[0.10] shadow-2xl"
      >
        <TopBar
          current={page}
          onSwitch={setPage}
          onOpenRedeem={() => setRedeemOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <div className="flex-1 w-full relative overflow-hidden min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col"
            >
              {page === 'home'     && <HomePage onSelectItem={setSelItem} onSelectDeal={setSelDeal} />}
              {page === 'tutorial' && <TutorialPage />}
            </motion.div>
          </AnimatePresence>
        </div>

        <Watermark className="absolute bottom-3 right-5 opacity-70 pointer-events-none" />

        <PaymentModal       open={!!selectedItem} item={selectedItem} onClose={() => setSelItem(null)} />
        <DealPurchaseModal  open={!!selectedDeal} deal={selectedDeal} onClose={() => setSelDeal(null)} />
        <RedeemModal        open={redeemOpen}                          onClose={() => setRedeemOpen(false)} />
        <AdminPanel         open={adminOpen}                           onClose={() => setAdminOpen(false)} />
      </motion.div>

      <Toasts />
    </>
  );
}

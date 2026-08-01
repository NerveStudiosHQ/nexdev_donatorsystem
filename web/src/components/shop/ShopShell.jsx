//
// Outer panel: 1608x908 to match the reference layout.  Horizontal TopBar
// up top, content area below, every modal (payment / deal / redeem /
// admin) mounted at the root so they can overlay the whole panel.

import { useState } from 'react';
import { useModalDepth } from '../../lib/layers.js';
import TopBar             from './TopBar.jsx';
import HomePage           from './pages/HomePage.jsx';
import TutorialPage       from './pages/TutorialPage.jsx';
import PaymentModal       from './modals/PaymentModal.jsx';
import DealPurchaseModal  from './modals/DealPurchaseModal.jsx';
import RedeemModal        from './modals/RedeemModal.jsx';
import AdminPanel         from './admin/AdminPanel.jsx';

export default function ShopShell({ closing = false }) {
  const [page, setPage]             = useState('home');
  const [selectedItem, setSelItem]  = useState(null);
  const [selectedDeal, setSelDeal]  = useState(null);
  const [adminOpen, setAdminOpen]   = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  // Only the topmost layer stays visible: while a dialog is open the shop
  // panel steps aside completely and returns when it closes.
  const modalDepth = useModalDepth();

  return (
    <>
      <div
        style={{ opacity: modalDepth > 0 ? 0 : 1, pointerEvents: modalDepth > 0 || closing ? 'none' : 'auto' }}
        className={`nexdev-glass relative z-10 w-[1608px] h-[908px] flex flex-col gap-6 p-6 rounded-[12px] overflow-hidden ${closing ? 'nexdev-fade-out' : 'nexdev-fade-in'}`}
      >
        <TopBar
          current={page}
          onSwitch={setPage}
          onOpenRedeem={() => setRedeemOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        {/* Full-bleed separator between the header and the page body —
            negative x-margins push it through the panel's 24px padding so
            it runs edge to edge. No vertical margin: the column's gap-6
            gives the header the same 24px below it as the panel padding
            gives above, keeping the header dead centre of its strip. */}
        <div className="h-px bg-[#2c2e33] -mx-6 shrink-0" />

        {/* No overflow-hidden here: pills/search sit flush against this box,
            so clipping it cuts their glows. The panel's own overflow-hidden
            (24px of padding away) is the real boundary. */}
        <div className="flex-1 w-full relative min-h-0">
          {/* key remount + CSS fade-in = the tab transition, without
              framer-motion's per-frame JS cost */}
          <div key={page} className="absolute inset-0 flex flex-col nexdev-fade-in">
            {page === 'home'     && <HomePage onSelectItem={setSelItem} onSelectDeal={setSelDeal} />}
            {page === 'tutorial' && <TutorialPage />}
          </div>
        </div>

        <PaymentModal       open={!!selectedItem} item={selectedItem} onClose={() => setSelItem(null)} />
        <DealPurchaseModal  open={!!selectedDeal} deal={selectedDeal} onClose={() => setSelDeal(null)} />
        <RedeemModal        open={redeemOpen}                          onClose={() => setRedeemOpen(false)} />
        <AdminPanel         open={adminOpen}                           onClose={() => setAdminOpen(false)} />
      </div>
    </>
  );
}

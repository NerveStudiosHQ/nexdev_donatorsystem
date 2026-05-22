// nex_donatorsystem :: src/components/shop/modals/DealPurchaseModal.jsx — NEX Development | wreckzy

import { useState } from 'react';
import { FiZap, FiShoppingBag } from 'react-icons/fi';
import { Modal, Button, Coin } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useCurrency } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2318181b'/></svg>";

export default function DealPurchaseModal({ open, deal, onClose }) {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const [submitting, setSubmitting] = useState(false);

  if (!deal) return null;
  const coinIcon = state.settings?.coinIcon;
  const canAfford = state.coins >= deal.price;

  async function buy() {
    if (submitting || !canAfford) {
      if (!canAfford) notify(`Not enough ${currency}!`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendToLua('purchaseDeal', { dealId: deal.id });
      if (res && res.success) {
        notify(res.message || 'Deal purchased!', 'success');
        onClose();
      } else {
        notify((res && res.message) || 'Purchase failed.', 'error');
      }
    } finally { setSubmitting(false); }
  }

  return (
    <Modal open={open} onClose={onClose} width={620}>
      <div className="px-5 pt-5 pb-4 flex items-start gap-3">
        <div className="w-11 h-11 rounded-ox bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
          <FiZap className="w-5 h-5 text-amber-300" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[18px] font-bold text-white leading-tight">{t('ui_confirm_deal', 'Confirm Deal Purchase')}</h3>
          <p className="text-[12px] text-zinc-400 mt-1">{deal.name}</p>
        </div>
      </div>

      <div className="ox-divider" />

      {deal.image && (
        <div className="relative h-[180px] bg-black/30 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${deal.image}')`, filter: 'blur(8px) brightness(0.6)', transform: 'scale(1.1)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
          <img src={deal.image} alt="" className="relative z-10 h-full w-full object-contain" />
        </div>
      )}

      <div className="px-5 py-4">
        {deal.description && <p className="text-[13px] text-zinc-400 mb-3">{deal.description}</p>}
        <div className="text-[12px] uppercase tracking-wider text-zinc-500 font-semibold mb-2">{t('ui_items_included', 'Items included:')}</div>
        <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto scrollbar-hide">
          {(deal.items || []).map((it) => (
            <div key={it.id} className="flex items-center gap-3 px-3 py-2 rounded-ox-sm bg-white/[0.04] border border-white/[0.06]">
              <img
                src={(it.images && it.images[0]) || PLACEHOLDER}
                alt=""
                className="w-9 h-9 rounded-ox-sm object-contain bg-black/30 p-1"
                onError={(e) => { e.target.src = PLACEHOLDER; }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-white truncate">{it.name}</div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">{it.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ox-divider" />

      <div className="px-5 py-3 flex items-center justify-between">
        <Coin value={deal.price} size="lg" icon={coinIcon} />
        <div className="text-[12px] text-zinc-500">Balance · <Coin value={state.coins} size="sm" icon={coinIcon} /></div>
      </div>

      <div className="ox-divider" />

      <div className="px-5 py-4 flex justify-end gap-2.5">
        <Button onClick={onClose}>{t('ui_cancel', 'Cancel')}</Button>
        <Button variant="primary" icon={FiShoppingBag} onClick={buy} disabled={submitting || !canAfford}>
          {submitting ? 'Processing…' : (canAfford ? t('ui_confirm', 'Confirm') : `Not enough ${currency}`)}
        </Button>
      </div>
    </Modal>
  );
}

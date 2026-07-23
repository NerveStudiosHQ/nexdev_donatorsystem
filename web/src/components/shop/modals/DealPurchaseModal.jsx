
import { useState } from 'react';
import { FiZap, FiShoppingBag } from 'react-icons/fi';
import { Modal, Button, Coin } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useCurrency } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

import { resolveItemImage, handleItemImageError } from '../../../lib/itemImage';
import { useItemImagePath } from '../../../state/AppContext.jsx';

export default function DealPurchaseModal({ open, deal, onClose }) {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const itemImagePath = useItemImagePath();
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
      <div className="px-6 py-4 flex items-start justify-between gap-4 border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-12 h-12 rounded-ox bg-[#2c2e33] border border-[#5c5f66] flex items-center justify-center shrink-0">
            <FiZap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[19px] font-bold text-white leading-tight">{t('ui_confirm_deal', 'Confirm Deal Purchase')}</h3>
            <p className="text-[13px] text-zinc-400 mt-1.5 truncate">{deal.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-ox bg-[#25262b] border border-[#373a40] shrink-0">
          <span className="text-[13px] font-semibold text-[#909296] leading-none whitespace-nowrap">Balance</span>
          <span className="w-px h-5 bg-[#373a40] shrink-0" />
          <Coin value={state.coins} size="sm" icon={coinIcon} />
        </div>
      </div>

      {deal.image && (
        <div className="relative h-[160px] bg-[#141517] overflow-hidden border-y border-[#2c2e33]">
          {/* No CSS blur — large-surface filters are frame killers in
              FiveM's CEF. A dimmed sharp image + gradient reads the same. */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${deal.image}')`, opacity: 0.35 }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
          <img src={deal.image} alt="" className="relative z-10 h-full w-full object-contain px-8 py-4" />
        </div>
      )}

      <div className="px-6 py-5 flex flex-col gap-4">
        {deal.description && <p className="text-[14px] text-zinc-400 leading-relaxed">{deal.description}</p>}

        <div className="flex items-center justify-between">
          <div className="text-[13px] text-zinc-400 font-semibold">{t('ui_items_included', 'Items included:')}</div>
          <Coin value={deal.price} size="lg" icon={coinIcon} />
        </div>

        <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto scrollbar-hide pr-1">
          {(deal.items || []).map((it) => (
            <div key={it.id} className="flex items-center gap-3 px-3 py-2.5 rounded-ox bg-[#25262b] border border-[#373a40]">
              <img
                src={resolveItemImage(it, itemImagePath)}
                alt=""
                className="w-11 h-11 rounded-ox-sm object-contain bg-[#141517] p-1 shrink-0"
                onError={handleItemImageError}
              />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold text-white truncate">{it.name}</div>
                <div className="text-[12px] capitalize text-zinc-500 font-semibold">{it.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ox-divider" />

      <div className="px-6 py-4 flex justify-end gap-2.5">
        <Button onClick={onClose}>{t('ui_cancel', 'Cancel')}</Button>
        <Button variant="primary" icon={FiShoppingBag} onClick={buy} disabled={submitting || !canAfford}>
          {submitting ? 'Processing…' : (canAfford ? t('ui_confirm', 'Confirm') : `Not enough ${currency}`)}
        </Button>
      </div>
    </Modal>
  );
}

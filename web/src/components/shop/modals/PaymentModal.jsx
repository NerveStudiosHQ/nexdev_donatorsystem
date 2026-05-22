// nex_donatorsystem :: src/components/shop/modals/PaymentModal.jsx — NEX Development | wreckzy

import { useEffect, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiShoppingBag, FiPlay } from 'react-icons/fi';
import { Modal, Button, Tag, Coin } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useCurrency } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2318181b'/><rect x='70' y='60' width='60' height='50' rx='4' fill='none' stroke='%2371717a' stroke-width='4'/><circle cx='90' cy='80' r='8' fill='none' stroke='%2371717a' stroke-width='3'/></svg>";

export default function PaymentModal({ open, item, onClose }) {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const [imgIdx, setImgIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setImgIdx(0); }, [item?.id]);

  if (!item) return null;
  const images = (item.images && item.images.length > 0) ? item.images : [PLACEHOLDER];
  const isVehicle = item.category === 'vehicle';
  const canAfford = state.coins >= item.price;

  async function buy() {
    if (submitting || !canAfford) {
      if (!canAfford) notify(`Not enough ${currency}!`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendToLua('purchaseItem', { itemId: item.id });
      if (res && res.success) {
        notify(res.message || 'Purchase successful!', 'success');
        onClose();
      } else {
        notify((res && res.message) || 'Purchase failed.', 'error');
      }
    } finally { setSubmitting(false); }
  }

  async function testDrive() {
    const res = await sendToLua('testDrive', { itemId: item.id });
    if (res && res.success) {
      notify('Test drive started!', 'success');
      onClose();
    } else {
      notify((res && res.message) || 'Test drive failed.', 'error');
    }
  }

  const coinIcon = state.settings?.coinIcon;

  return (
    <Modal open={open} onClose={onClose} width={620}>
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[18px] font-bold text-white leading-tight">{t('ui_confirm_payment', 'Confirm Payment')}</h3>
          <p className="text-[12px] text-zinc-400 mt-1">{t('ui_confirm_question', 'Are you sure you want to confirm it?')}</p>
        </div>
        <div className="px-3 py-1.5 rounded-ox-sm bg-white/[0.06] border border-white/10">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">Balance</div>
          <Coin value={state.coins} size="sm" icon={coinIcon} />
        </div>
      </div>

      <div className="ox-divider" />

      <div className="relative bg-black/40 h-[260px] flex items-center justify-center overflow-hidden">
        <img
          src={images[imgIdx]}
          alt={item.name}
          className="max-h-full max-w-full object-contain"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/10 hover:bg-black/80 hover:border-white/20 flex items-center justify-center text-white transition-colors"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setImgIdx((i) => (i + 1) % images.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/10 hover:bg-black/80 hover:border-white/20 flex items-center justify-center text-white transition-colors"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/30 hover:bg-white/60'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="px-5 py-4 flex flex-col gap-2">
        <h4 className="text-[18px] font-bold text-white">{item.name}</h4>
        {item.description && <p className="text-[13px] text-zinc-400">{item.description}</p>}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {item.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
          </div>
        )}
      </div>

      <div className="ox-divider" />

      <div className="px-5 py-3 flex items-center justify-between">
        <Coin value={item.price} size="lg" icon={coinIcon} />
        {isVehicle && (
          <Button icon={FiPlay} onClick={testDrive}>{t('ui_test_drive', 'Test Drive')}</Button>
        )}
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

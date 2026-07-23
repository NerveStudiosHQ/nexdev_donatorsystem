
import { useEffect, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiShoppingBag, FiPlay } from 'react-icons/fi';
import { Modal, Button, Tag, Coin } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useCurrency } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

import { resolveItemImage, handleItemImageError, sizeImageToNative } from '../../../lib/itemImage';
import { useItemImagePath } from '../../../state/AppContext.jsx';

export default function PaymentModal({ open, item, onClose }) {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const itemImagePath = useItemImagePath();
  const [imgIdx, setImgIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setImgIdx(0); }, [item?.id]);

  if (!item) return null;
  const images = (item.images && item.images.length > 0)
    ? item.images
    : [resolveItemImage(item, itemImagePath)];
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
      <div className="px-6 py-4 flex items-start justify-between gap-4 border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
        <div className="min-w-0">
          <h3 className="text-[19px] font-bold text-white leading-tight">{t('ui_confirm_payment', 'Confirm Payment')}</h3>
          <p className="text-[13px] text-zinc-400 mt-1 font-medium">{t('ui_confirm_question', 'Are you sure you want to confirm it?')}</p>
        </div>
        <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-ox bg-[#25262b] border border-[#373a40] shrink-0">
          <span className="text-[13px] font-semibold text-[#909296] leading-none whitespace-nowrap">Balance</span>
          <span className="w-px h-5 bg-[#373a40] shrink-0" />
          <Coin value={state.coins} size="sm" icon={coinIcon} />
        </div>
      </div>

      <div className="relative bg-[#141517] h-[260px] px-12 py-4 flex items-center justify-center overflow-hidden border-b border-[#2c2e33]">
        <img
          src={images[imgIdx]}
          alt={item.name}
          className="max-h-full max-w-full object-contain"
          onLoad={sizeImageToNative}
          onError={handleItemImageError}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#141517] border border-[#2c2e33] hover:bg-black/80 hover:border-[#5c5f66] flex items-center justify-center text-white transition-colors"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setImgIdx((i) => (i + 1) % images.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#141517] border border-[#2c2e33] hover:bg-black/80 hover:border-[#5c5f66] flex items-center justify-center text-white transition-colors"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-[#5c5f66] hover:bg-white'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="px-6 py-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <h4 className="text-[19px] font-bold text-white leading-tight">{item.name}</h4>
          <Coin value={item.price} size="lg" icon={coinIcon} />
        </div>
        {item.description && <p className="text-[14px] text-zinc-400 leading-relaxed">{item.description}</p>}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
          </div>
        )}
        {isVehicle && (
          <Button icon={FiPlay} onClick={testDrive} className="self-start mt-1">{t('ui_test_drive', 'Test Drive')}</Button>
        )}
      </div>

      <div className="px-6 py-3.5 flex justify-end gap-2.5 border-t border-[#2c2e33] bg-[#141517] rounded-b-[12px] shrink-0">
        <Button onClick={onClose}>{t('ui_cancel', 'Cancel')}</Button>
        <Button variant="primary" icon={FiShoppingBag} onClick={buy} disabled={submitting || !canAfford}>
          {submitting ? 'Processing…' : (canAfford ? t('ui_confirm', 'Confirm') : `Not enough ${currency}`)}
        </Button>
      </div>
    </Modal>
  );
}

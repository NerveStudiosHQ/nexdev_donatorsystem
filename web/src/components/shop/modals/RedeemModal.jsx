
import { useEffect, useState } from 'react';
import { FiGift, FiKey, FiUser, FiUsers, FiExternalLink, FiShoppingBag } from 'react-icons/fi';
import { Modal, ModalFooter, Input, Button, Coin } from '../../ui/Primitives.jsx';
import { useApp, useT, useNotify, useCurrency, useStoreUrl } from '../../../state/AppContext.jsx';
import { sendToLua, openExternalUrl } from '../../../lib/nui';

export default function RedeemModal({ open, onClose }) {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const storeUrl = useStoreUrl();

  const [mode, setMode] = useState('self');
  const [key, setKey] = useState('');
  const [targetId, setTargetId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setMode('self');
      setKey('');
      setTargetId('');
      setSubmitting(false);
    }
  }, [open]);

  async function submit() {
    if (submitting) return;
    const k = key.trim();
    if (!k) { notify('Enter a redeem key!', 'error'); return; }
    if (mode === 'gift' && !targetId.trim()) { notify('Enter a target player ID!', 'error'); return; }

    setSubmitting(true);
    try {
      const res = await sendToLua('redeemCode', { redeemKey: k, targetId: mode === 'gift' ? targetId.trim() : '' });
      if (res && res.success) {
        notify(res.message || 'Redeemed!', 'success');
        onClose();
      } else {
        notify((res && res.message) || 'Redeem failed.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} width={560}>
      <div className="px-6 py-4 flex items-start justify-between gap-4 border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-12 h-12 rounded-ox bg-[#25262b] border border-[#373a40] flex items-center justify-center shrink-0">
            <FiGift className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[19px] font-bold text-white leading-tight">{t('ui_redeem_settings', 'Redeem Settings')}</h3>
            <p className="text-[13px] text-zinc-400 mt-1 font-medium">{t('ui_redeem_desc', 'Enter your Tebex order number to redeem {currency}.')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-ox bg-[#25262b] border border-[#373a40] shrink-0">
          <span className="text-[13px] font-semibold text-[#909296] leading-none whitespace-nowrap">Balance</span>
          <span className="w-px h-5 bg-[#373a40] shrink-0" />
          <Coin value={state.coins} size="sm" />
        </div>
      </div>

      <div className="px-6 py-5 flex flex-col gap-5">
        <div className="relative grid grid-cols-2 p-1 bg-[#1a1b1e] border border-[#2c2e33] rounded-ox">
          <span
            className="absolute top-1 bottom-1 left-1 rounded-[6px] bg-white transition-transform duration-200 ease-out"
            style={{ width: 'calc((100% - 8px) / 2)', transform: `translateX(${mode === 'gift' ? 100 : 0}%)` }}
          />
          <button
            onClick={() => setMode('self')}
            className={`relative z-10 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[6px] text-[14px] font-semibold leading-none transition-colors ${
              mode === 'self' ? 'text-accent-fg' : 'text-[#909296] hover:text-white'
            }`}
          >
            <FiUser className="w-4 h-4" />
            {t('ui_redeem_yourself', 'Redeem Yourself')}
          </button>
          <button
            onClick={() => setMode('gift')}
            className={`relative z-10 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[6px] text-[14px] font-semibold leading-none transition-colors ${
              mode === 'gift' ? 'text-accent-fg' : 'text-[#909296] hover:text-white'
            }`}
          >
            <FiUsers className="w-4 h-4" />
            {t('ui_gift_someone', 'Gift Someone')}
          </button>
        </div>

        {mode === 'gift' && (
          <Input
            label={t('ui_player_id', 'Player ID')}
            placeholder={t('ui_enter_player_id', 'Enter player id ...')}
            value={targetId}
            onChange={(e) => setTargetId(e.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
          />
        )}
        <Input
          label={t('ui_enter_redeem_key', 'Enter Redeem Key')}
          placeholder={t('ui_redeem_placeholder', 'tbx-xxxxxxxxxxxxx-xxxxxx')}
          value={key}
          onChange={(e) => setKey(e.target.value)}
          autoFocus
        />

        {storeUrl && (
          <button
            onClick={async () => {
              // Lua just validates and returns the configured URL; the shop
              // stays open — FiveM's confirmation overlay sits above the NUI.
              const res = await sendToLua('openStore');
              if (res && res.ok === false) return;
              openExternalUrl((res && res.url) || storeUrl);
            }}
            className="self-start inline-flex items-center gap-2 text-[13px] text-zinc-400 hover:text-white transition-colors"
          >
            <FiShoppingBag className="w-3.5 h-3.5" />
            <span>Need more {currency}?</span>
            <FiExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>

      <ModalFooter>
        <Button onClick={onClose}>{t('ui_cancel', 'Cancel')}</Button>
        <Button variant="primary" icon={FiKey} onClick={submit} disabled={submitting}>
          {submitting ? 'Redeeming…' : t('ui_confirm', 'Confirm')}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

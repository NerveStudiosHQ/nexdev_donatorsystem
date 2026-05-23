// nex_donatorsystem :: src/components/shop/pages/RedeemPage.jsx — NEX Development | wreckzy

import { useState } from 'react';
import { FiGift, FiKey, FiUser, FiUsers, FiExternalLink, FiShoppingBag } from 'react-icons/fi';
import { useApp, useT, useNotify, useCurrency, useStoreUrl } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';
import PageHeader from '../PageHeader.jsx';
import { Input, Button } from '../../ui/Primitives.jsx';

export default function RedeemPage() {
  const { state } = useApp();
  const t = useT();
  const notify = useNotify();
  const currency = useCurrency();
  const storeUrl = useStoreUrl();

  const [mode, setMode] = useState('self'); // 'self' | 'gift'
  const [key, setKey] = useState('');
  const [targetId, setTargetId] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
        setKey(''); setTargetId('');
      } else {
        notify((res && res.message) || 'Redeem failed.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PageHeader
        icon={FiGift}
        title={t('ui_redeem_settings', 'Redeem Settings')}
        subtitle={t('ui_redeem_desc', 'Enter your Tebex order number to redeem {currency}.')}
      />

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="px-7 py-6 max-w-[640px] flex flex-col gap-5">
          <div className="ox-card p-6">
            <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-black/30 border border-white/[0.06] rounded-ox">
              <button
                onClick={() => setMode('self')}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-ox-sm text-[13px] font-semibold transition-colors ${
                  mode === 'self' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <FiUser className="w-4 h-4" />
                {t('ui_redeem_yourself', 'Redeem Yourself')}
              </button>
              <button
                onClick={() => setMode('gift')}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-ox-sm text-[13px] font-semibold transition-colors ${
                  mode === 'gift' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <FiUsers className="w-4 h-4" />
                {t('ui_gift_someone', 'Gift Someone')}
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-4">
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

              <div className="flex justify-end gap-2.5 pt-1">
                <Button onClick={() => { setKey(''); setTargetId(''); }}>{t('ui_cancel', 'Cancel')}</Button>
                <Button variant="primary" icon={FiKey} onClick={submit} disabled={submitting}>
                  {submitting ? 'Redeeming…' : t('ui_confirm', 'Confirm')}
                </Button>
              </div>
            </div>
          </div>

          <div className="ox-card p-6">
            <div className="flex items-center gap-2 mb-2">
              <FiKey className="w-4 h-4 text-zinc-300" />
              <h3 className="text-[14px] font-bold text-white">Where do I find my TBX ID?</h3>
            </div>
            <p className="text-[13px] text-zinc-400 leading-relaxed">
              After a successful purchase on your server's Tebex store you'll receive a transaction id that starts with <span className="font-mono text-zinc-200">tbx-</span>. Paste it above to credit {currency.toLowerCase()} to your wallet, or use Gift mode to send them to another online player.
            </p>
          </div>

          {storeUrl && (
            <div className="ox-card p-6 flex items-center justify-between gap-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <FiShoppingBag className="w-4 h-4 text-zinc-300" />
                  <h3 className="text-[14px] font-bold text-white">Need more {currency}?</h3>
                </div>
                <p className="text-[12px] text-zinc-400 leading-relaxed">Grab a {currency.toLowerCase()} package on the store, then come back to redeem.</p>
              </div>
              <button
                onClick={() => sendToLua('openStore')}
                className="ox-btn-primary inline-flex items-center gap-2 h-10 px-5 text-[13px] font-semibold whitespace-nowrap shrink-0"
              >
                <FiExternalLink className="w-3.5 h-3.5" />
                Open Store
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

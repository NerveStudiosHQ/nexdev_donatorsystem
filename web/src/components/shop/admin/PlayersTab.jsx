// nex_donatorsystem :: src/components/shop/admin/PlayersTab.jsx — NEX Development | wreckzy

import { useEffect, useMemo, useState } from 'react';
import { FiSearch, FiRefreshCw, FiGift, FiSliders, FiUsers, FiClock } from 'react-icons/fi';
import { Modal, ModalFooter, Input, Button, SectionTitle, EmptyState, Coin } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useCurrency } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

function CoinPromptModal({ open, onClose, mode, target }) {
  const notify = useNotify();
  const currency = useCurrency();
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setAmount(''); }, [open]);

  if (!open || !target) return null;

  async function submit() {
    const n = parseInt(amount, 10);
    if (isNaN(n)) { notify('Enter a valid amount', 'error'); return; }
    setSubmitting(true);
    try {
      const res = await sendToLua(mode === 'set' ? 'adminSetCoins' : 'adminGiveCoins', {
        targetId: String(target.id),
        amount: n,
      });
      if (res && res.success) { notify(res.message || 'Done', 'success'); onClose(true); }
      else { notify((res && res.message) || 'Failed', 'error'); }
    } finally { setSubmitting(false); }
  }

  return (
    <Modal open={open} onClose={() => onClose(false)} width={420}>
      <div className="px-5 pt-5 pb-3">
        <h3 className="text-[16px] font-bold text-white">{mode === 'set' ? 'Set' : 'Give'} {currency}</h3>
        <p className="text-[12px] text-zinc-400 mt-1">Target: <span className="text-white font-semibold">{target.name}</span> <span className="text-zinc-500">(#{target.id})</span></p>
      </div>
      <div className="ox-divider" />
      <div className="px-5 py-4">
        <Input label="Amount" type="number" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" />
      </div>
      <ModalFooter>
        <Button onClick={() => onClose(false)}>Cancel</Button>
        <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? 'Working…' : 'Apply'}</Button>
      </ModalFooter>
    </Modal>
  );
}

function timeAgo(date) {
  if (!date) return '';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (diff < 60) return diff + 's ago';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return Math.floor(diff / 86400) + 'd ago';
}

export default function PlayersTab() {
  const { state } = useApp();
  const t = useT();
  const currency = useCurrency();
  const coinIcon = state.settings?.coinIcon;
  const [players, setPlayers] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState(null);
  const [mode, setMode] = useState('give');

  async function refreshPlayers() {
    const list = await sendToLua('getOnlinePlayers');
    if (Array.isArray(list)) setPlayers(list);
  }
  async function refreshHistory() {
    const list = await sendToLua('getPurchaseHistory');
    if (Array.isArray(list)) setHistory(list);
  }
  useEffect(() => { refreshPlayers(); refreshHistory(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return players;
    return players.filter((p) => (p.name || '').toLowerCase().includes(q) || String(p.id).includes(q));
  }, [players, search]);

  return (
    <div className="flex flex-col gap-6 px-7 py-6">
      <div>
        <SectionTitle right={
          <button onClick={refreshPlayers} className="text-zinc-400 hover:text-white transition-colors" aria-label="Refresh">
            <FiRefreshCw className="w-3.5 h-3.5" />
          </button>
        }>
          Online Players
        </SectionTitle>

        <div className="flex items-center gap-2.5 h-9 px-3 rounded-ox bg-white/[0.04] border border-white/10 mb-3">
          <FiSearch className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player by ID or name..."
            className="bg-transparent outline-none text-[13px] text-white placeholder-zinc-500 w-full"
          />
        </div>

        <div className="ox-card overflow-hidden">
          <div className="grid grid-cols-[64px_1fr_140px_180px] gap-4 px-5 py-3 bg-white/[0.04] border-b border-white/[0.06]">
            <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-bold">ID</div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-bold">Name</div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-bold text-right">{currency}</div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-bold text-right">Actions</div>
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={FiUsers} title="No players found" />
          ) : (
            <div className="max-h-[280px] overflow-y-auto scrollbar-hide">
              {filtered.map((p) => (
                <div key={p.id} className="grid grid-cols-[64px_1fr_140px_180px] gap-4 items-center px-5 py-3 border-b border-white/[0.04] hover:bg-white/[0.02] last:border-b-0">
                  <div className="text-[13px] font-mono text-white">#{p.id}</div>
                  <div className="text-[13px] font-semibold text-white truncate">{p.name}</div>
                  <div className="text-right"><Coin value={p.coins} size="sm" icon={coinIcon} /></div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => { setMode('give'); setTarget(p); }}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-ox-sm bg-white/[0.06] border border-white/10 text-white text-[12px] font-semibold hover:bg-white/[0.12] hover:border-white/20 transition-colors"
                    >
                      <FiGift className="w-3.5 h-3.5" /> Give
                    </button>
                    <button
                      onClick={() => { setMode('set'); setTarget(p); }}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-ox-sm bg-white/[0.06] border border-white/10 text-white text-[12px] font-semibold hover:bg-white/[0.12] hover:border-white/20 transition-colors"
                    >
                      <FiSliders className="w-3.5 h-3.5" /> Set
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <SectionTitle right={
          <button onClick={refreshHistory} className="text-zinc-400 hover:text-white transition-colors" aria-label="Refresh">
            <FiRefreshCw className="w-3.5 h-3.5" />
          </button>
        }>
          Activity Logs
        </SectionTitle>

        <div className="ox-card p-4 max-h-[260px] overflow-y-auto scrollbar-hide">
          {history.length === 0 ? (
            <EmptyState icon={FiClock} title="No activity yet" />
          ) : (
            <div className="flex flex-col gap-2">
              {history.map((h, i) => (
                <div key={i} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-ox-sm bg-white/[0.02] border border-white/[0.04]">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[9px] uppercase tracking-[0.12em] font-bold px-1.5 py-0.5 rounded-ox-sm ${h.kind === 'redeem' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/[0.08] text-white'}`}>{h.kind}</span>
                      <span className="text-[12px] text-white font-semibold truncate">{h.detail}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">{(h.identifier || '').substring(0, 24)}… · {timeAgo(h.date)}</div>
                  </div>
                  <Coin value={h.price} size="sm" icon={coinIcon} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CoinPromptModal
        open={!!target}
        mode={mode}
        target={target}
        onClose={(refresh) => {
          setTarget(null);
          if (refresh) refreshPlayers();
        }}
      />
    </div>
  );
}

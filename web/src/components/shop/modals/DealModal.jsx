
import { useEffect, useMemo, useState } from 'react';
import { FiZap, FiSearch, FiCheck } from 'react-icons/fi';
import { Modal, ModalFooter, Input, Textarea, Button } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT, useItemImagePath } from '../../../state/AppContext.jsx';
import { resolveItemImage, PLACEHOLDER } from '../../../lib/itemImage';
import { sendToLua } from '../../../lib/nui';

function parseExpiry(str) {
  if (!str) return 0;
  const h = str.match(/(\d+)\s*H/i)?.[1];
  const m = str.match(/(\d+)\s*M/i)?.[1];
  const s = str.match(/(\d+)\s*S/i)?.[1];
  return (parseInt(h || 0) * 3600) + (parseInt(m || 0) * 60) + parseInt(s || 0);
}

export default function DealModal({ open, onClose }) {
  const { state } = useApp();
  const notify = useNotify();
  const itemImagePath = useItemImagePath();
  const t = useT();

  const [form, setForm] = useState({ name: '', description: '', price: '', expires: '12H 00M 00S', image: '' });
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ name: '', description: '', price: '', expires: '12H 00M 00S', image: '' });
      setSelectedIds([]); setSearch('');
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return state.items;
    return state.items.filter((i) => (i.name || '').toLowerCase().includes(q));
  }, [state.items, search]);

  function toggle(id) {
    setSelectedIds((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id);
      if (s.length >= 10) { notify('Max 10 items per deal', 'error'); return s; }
      return [...s, id];
    });
  }

  async function submit() {
    if (!form.name.trim()) { notify('Deal name required', 'error'); return; }
    const priceN = parseInt(form.price, 10);
    if (!priceN || priceN <= 0) { notify('Valid price required', 'error'); return; }
    const expSec = parseExpiry(form.expires);
    if (!expSec || expSec <= 0) { notify('Valid expiry required (e.g. 12H 30M)', 'error'); return; }
    if (selectedIds.length === 0) { notify('Pick at least 1 item', 'error'); return; }

    setSubmitting(true);
    try {
      const res = await sendToLua('adminCreateDeal', {
        name: form.name.trim(),
        description: form.description.trim(),
        price: priceN,
        expiresIn: expSec,
        items: selectedIds,
        image: form.image.trim(),
      });
      if (res && res.success) { notify(res.message || 'Deal created!', 'success'); onClose(); }
      else { notify((res && res.message) || 'Failed to create deal.', 'error'); }
    } finally { setSubmitting(false); }
  }

  return (
    <Modal open={open} onClose={onClose} width={920}>
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-ox bg-white/[0.08] border border-white/20 flex items-center justify-center">
          <FiZap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-[16px] font-bold text-white">Create Special Deal</h3>
          <p className="text-[12px] text-zinc-400">Bundle up to 10 items at a discounted price</p>
        </div>
      </div>
      <div className="ox-divider" />

      <div className="grid grid-cols-2 gap-0 max-h-[60vh]">
        <div className="px-5 py-4 flex flex-col gap-4 border-r border-white/[0.06] overflow-y-auto scrollbar-hide">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label={t('ui_price_coins', 'Price (Coins)')} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="2500" />
            <Input label="Expires In" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} placeholder="12H 30M 00S" />
          </div>
          <Input label="Banner Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        </div>

        <div className="px-5 py-4 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <label className="ox-label !mb-0">Select Items ({selectedIds.length}/10)</label>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-ox-sm bg-black/30 border border-white/[0.06] mb-3">
            <FiSearch className="w-3.5 h-3.5 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items..."
              className="bg-transparent outline-none text-[13px] text-white placeholder-zinc-500 w-full"
            />
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col gap-1">
            {filtered.map((i) => {
              const sel = selectedIds.includes(i.id);
              return (
                <button
                  key={i.id}
                  onClick={() => toggle(i.id)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-ox-sm border transition-colors text-left ${
                    sel ? 'bg-white/[0.10] border-white/25' : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-ox-sm flex items-center justify-center transition-colors ${sel ? 'bg-white' : 'bg-black/40 border border-white/15'}`}>
                    {sel && <FiCheck className="w-3 h-3 text-accent-fg" />}
                  </div>
                  <img src={resolveItemImage(i, itemImagePath)} alt="" className="w-7 h-7 object-contain bg-black/30 rounded-ox-sm" onError={(e) => { e.target.src = PLACEHOLDER; }} />
                  <span className="text-[13px] font-semibold text-white truncate flex-1">{i.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ModalFooter>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? 'Creating…' : 'Create Deal'}</Button>
      </ModalFooter>
    </Modal>
  );
}

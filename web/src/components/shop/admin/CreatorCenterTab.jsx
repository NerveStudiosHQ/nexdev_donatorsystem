// nex_donatorsystem :: src/components/shop/admin/CreatorCenterTab.jsx — NEX Development | wreckzy

import { useState } from 'react';
import { FiPlus, FiTrash2, FiEdit3, FiPackage, FiFolder, FiZap, FiAlertTriangle } from 'react-icons/fi';
import { Button, SectionTitle, EmptyState, Coin, Tag } from '../../ui/Primitives.jsx';
import { useApp, useNotify } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';
import PackageModal   from '../modals/PackageModal.jsx';
import CategoryModal  from '../modals/CategoryModal.jsx';
import DealModal      from '../modals/DealModal.jsx';
import ConfirmModal   from '../modals/ConfirmModal.jsx';

const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2318181b'/></svg>";

export default function CreatorCenterTab() {
  const { state } = useApp();
  const notify = useNotify();
  const coinIcon = state.settings?.coinIcon;

  const [pkgEditing, setPkgEditing] = useState(null);
  const [pkgOpen, setPkgOpen] = useState(false);
  const [catEditing, setCatEditing] = useState(null);
  const [catOpen, setCatOpen] = useState(false);
  const [dealOpen, setDealOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // { type, id, label }
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  function openPackage(item) { setPkgEditing(item || null); setPkgOpen(true); }
  function openCategory(cat) { setCatEditing(cat || null); setCatOpen(true); }

  async function doDelete() {
    if (!confirm) return;
    const { type, id } = confirm;
    let res;
    if (type === 'item')      res = await sendToLua('adminDeleteItem',      { itemId: id });
    if (type === 'category')  res = await sendToLua('adminDeleteCategory',  { categoryId: id });
    if (type === 'deal')      res = await sendToLua('adminDeleteDeal',      { dealId: id });
    if (res && res.success) notify(res.message || 'Deleted', 'success');
    else notify((res && res.message) || 'Delete failed.', 'error');
    setConfirm(null);
  }

  async function doClearAll() {
    const res = await sendToLua('adminClearAll');
    if (res && res.success) notify(res.message || 'All cleared!', 'success');
    else notify((res && res.message) || 'Failed to clear.', 'error');
    setConfirmClearAll(false);
  }

  const customCats = (state.categories || []).filter((c) => !c.type);

  return (
    <div className="flex flex-col gap-6 px-7 py-6">
      <div className="grid grid-cols-3 gap-3">
        <Button variant="primary" icon={FiPlus} onClick={() => openPackage(null)} className="h-10">Create Package</Button>
        <Button icon={FiPlus} onClick={() => openCategory(null)} className="h-10">Create Category</Button>
        <Button icon={FiPlus} onClick={() => setDealOpen(true)} className="h-10">Create Special Deal</Button>
      </div>

      <button
        onClick={() => setConfirmClearAll(true)}
        className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-ox-sm bg-red-500/[0.06] border border-red-500/20 text-red-300 text-[13px] font-semibold hover:bg-red-500/[0.12] hover:border-red-500/35 transition-colors"
      >
        <FiAlertTriangle className="w-4 h-4" />
        Clear All Packages, Categories & Deals
      </button>

      <div>
        <SectionTitle>Custom Categories</SectionTitle>
        {customCats.length === 0 ? (
          <EmptyState icon={FiFolder} title="No custom categories" hint="Create one to group packages under a custom tab." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {customCats.map((c) => (
              <div key={c.id} className="ox-card pl-3 pr-2 py-2 flex items-center gap-2.5">
                {c.icon && <img src={c.icon} alt="" className="w-5 h-5 object-contain" />}
                <span className="text-[13px] font-semibold text-white">{c.name}</span>
                <div className="flex items-center gap-0.5 ml-1">
                  <button onClick={() => openCategory(c)} className="w-7 h-7 rounded-ox-sm flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"><FiEdit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setConfirm({ type: 'category', id: c.id, label: c.name })} className="w-7 h-7 rounded-ox-sm flex items-center justify-center text-zinc-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"><FiTrash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionTitle>Active Deals</SectionTitle>
        {(state.deals || []).length === 0 ? (
          <EmptyState icon={FiZap} title="No active deals" />
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {state.deals.map((d) => (
              <div key={d.id} className="ox-card overflow-hidden flex flex-col">
                {d.image && <div className="h-[88px] bg-cover bg-center" style={{ backgroundImage: `url('${d.image}')` }} />}
                <div className="p-4 flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-white truncate">{d.name}</span>
                    <Coin value={d.price} size="sm" icon={coinIcon} />
                  </div>
                  <div className="text-[11px] text-zinc-500 line-clamp-2 leading-snug flex-1">
                    {(d.items || []).map((i) => i.name).join(', ') || 'No items'}
                  </div>
                  <button
                    onClick={() => setConfirm({ type: 'deal', id: d.id, label: d.name })}
                    className="self-end inline-flex items-center gap-1.5 h-7 px-2.5 rounded-ox-sm text-[11px] font-semibold text-red-300 hover:text-red-200 hover:bg-red-500/10 transition-colors"
                  >
                    <FiTrash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionTitle>Existing Packages</SectionTitle>
        {(state.items || []).length === 0 ? (
          <EmptyState icon={FiPackage} title="No packages yet" hint="Create one above to populate the shop." />
        ) : (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {state.items.map((it) => (
              <div key={it.id} className="ox-card overflow-hidden flex flex-col">
                <div className="aspect-[5/3] bg-black/30 border-b border-white/[0.06] flex items-center justify-center p-4">
                  <img
                    src={(it.images && it.images[0]) || PLACEHOLDER}
                    alt=""
                    className="max-h-full max-w-full object-contain"
                    onError={(e) => { e.target.src = PLACEHOLDER; }}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-bold text-white truncate flex-1">{it.name}</span>
                    {it.trending && <Tag tone="warn">Trending</Tag>}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 font-semibold">{it.category}</div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <Coin value={it.price} size="sm" icon={coinIcon} />
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openPackage(it)} className="w-8 h-8 inline-flex items-center justify-center rounded-ox-sm bg-white/[0.04] border border-white/10 text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors">
                        <FiEdit3 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setConfirm({ type: 'item', id: it.id, label: it.name })} className="w-8 h-8 inline-flex items-center justify-center rounded-ox-sm bg-red-500/[0.06] border border-red-500/20 text-red-300 hover:bg-red-500/[0.12] transition-colors">
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PackageModal open={pkgOpen} onClose={() => setPkgOpen(false)} item={pkgEditing} />
      <CategoryModal open={catOpen} onClose={() => setCatOpen(false)} category={catEditing} />
      <DealModal open={dealOpen} onClose={() => setDealOpen(false)} />
      <ConfirmModal
        open={!!confirm}
        destructive
        title="Confirm Delete"
        message={confirm ? `Delete "${confirm.label}"? This cannot be undone.` : ''}
        confirmLabel="Delete"
        onConfirm={doDelete}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmModal
        open={confirmClearAll}
        destructive
        title="Clear Everything"
        message="This will permanently delete all packages, categories, and deals. This action cannot be undone."
        confirmLabel="Clear All"
        onConfirm={doClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}

// nex_donatorsystem :: src/components/shop/modals/PackageModal.jsx — NEX Development | wreckzy

import { useEffect, useMemo, useState } from 'react';
import { FiPackage, FiTruck, FiCrosshair, FiTool } from 'react-icons/fi';
import { Modal, ModalFooter, Input, Textarea, Button, Dropdown, Toggle } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

const CATEGORY_OPTIONS = [
  { value: 'vehicle', label: 'Vehicle', icon: FiTruck },
  { value: 'item',    label: 'Item',    icon: FiPackage },
  { value: 'weapon',  label: 'Weapon',  icon: FiCrosshair },
  { value: 'tool',    label: 'Tool',    icon: FiTool },
];

export default function PackageModal({ open, onClose, item }) {
  const { state } = useApp();
  const notify = useNotify();
  const t = useT();
  const editing = !!item;

  const customCategoryOptions = useMemo(() => {
    const opts = [{ value: 'none', label: 'None (Default)' }];
    (state.categories || []).filter((c) => !c.type).forEach((c) => opts.push({ value: c.id, label: c.name }));
    return opts;
  }, [state.categories]);

  const blank = {
    name: '', description: '', price: '',
    category: 'item',
    image: '',
    tags: '',
    spawnName: '', itemName: '', itemCount: 1, weaponName: '',
    trending: false,
    customCategory: 'none',
  };
  const [form, setForm] = useState(blank);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (item) {
      setForm({
        name: item.name || '',
        description: item.description || '',
        price: String(item.price ?? ''),
        category: item.category || 'item',
        image: (item.images && item.images[0]) || '',
        tags: (item.tags || []).join(', '),
        spawnName: item.spawnName || '',
        itemName: item.itemName || '',
        itemCount: item.itemCount || 1,
        weaponName: item.weaponName || '',
        trending: !!item.trending,
        customCategory: item.customCategory || 'none',
      });
    } else {
      setForm(blank);
    }
  }, [open, item]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function submit() {
    if (!form.name.trim()) { notify('Name is required', 'error'); return; }
    const priceN = parseInt(form.price, 10);
    if (!priceN || priceN <= 0) { notify('Enter a valid price', 'error'); return; }
    if (form.category === 'vehicle' && !form.spawnName.trim()) { notify('Spawn name required for vehicles', 'error'); return; }
    if ((form.category === 'item' || form.category === 'tool') && !form.itemName.trim()) { notify('Item name required', 'error'); return; }
    if (form.category === 'weapon' && !form.weaponName.trim() && !form.itemName.trim()) { notify('Weapon name or inventory item required', 'error'); return; }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: priceN,
      category: form.category,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      images: form.image.trim() ? [form.image.trim()] : [],
      spawnName: form.category === 'vehicle' ? form.spawnName.trim() : '',
      itemName: (form.category === 'item' || form.category === 'tool') ? form.itemName.trim()
                : (form.category === 'weapon' ? form.itemName.trim() : ''),
      itemCount: (form.category === 'item' || form.category === 'tool') ? parseInt(form.itemCount, 10) || 1 : 1,
      weaponName: form.category === 'weapon' ? form.weaponName.trim() : '',
      trending: !!form.trending,
      customCategory: form.customCategory,
    };

    setSubmitting(true);
    try {
      const res = editing
        ? await sendToLua('adminEditItem', { ...payload, id: item.id })
        : await sendToLua('adminCreateItem', payload);
      if (res && res.success) { notify(res.message || 'Saved!', 'success'); onClose(); }
      else { notify((res && res.message) || 'Save failed.', 'error'); }
    } finally { setSubmitting(false); }
  }

  return (
    <Modal open={open} onClose={onClose} width={720}>
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-ox bg-white/[0.06] border border-white/10 flex items-center justify-center">
          <FiPackage className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-[16px] font-bold text-white">{editing ? 'Edit Package' : 'Create Package'}</h3>
          <p className="text-[12px] text-zinc-400">Configure shop item details</p>
        </div>
      </div>
      <div className="ox-divider" />

      <div className="px-5 py-4 max-h-[60vh] overflow-y-auto scrollbar-hide flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Name" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Truffade Adder" />
          <Input label={t('ui_price_coins', 'Price (Coins)')} type="number" value={form.price} onChange={(e) => set({ price: e.target.value })} placeholder="5000" />
        </div>

        <Textarea label="Description" value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="Short description shown on the card" />

        <div className="grid grid-cols-2 gap-4">
          <Dropdown
            label="Category"
            value={form.category}
            options={CATEGORY_OPTIONS}
            onChange={(v) => set({ category: v })}
          />
          <Dropdown
            label="Custom Category"
            value={form.customCategory}
            options={customCategoryOptions}
            onChange={(v) => set({ customCategory: v })}
          />
        </div>

        <Input label="Image URL" value={form.image} onChange={(e) => set({ image: e.target.value })} placeholder="https://…" />
        <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="supercar, fast, luxury" />

        {form.category === 'vehicle' && (
          <Input label="Spawn Name (GTA model)" value={form.spawnName} onChange={(e) => set({ spawnName: e.target.value })} placeholder="adder" />
        )}

        {(form.category === 'item' || form.category === 'tool') && (
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input label="Item Name (inventory)" value={form.itemName} onChange={(e) => set({ itemName: e.target.value })} placeholder="repairkit" />
            </div>
            <Input label="Count" type="number" value={form.itemCount} onChange={(e) => set({ itemCount: e.target.value })} placeholder="1" />
          </div>
        )}

        {form.category === 'weapon' && (
          <div className="grid grid-cols-2 gap-4">
            <Input label="Weapon Hash" value={form.weaponName} onChange={(e) => set({ weaponName: e.target.value })} placeholder="WEAPON_COMBATPISTOL" />
            <Input label="Inventory Item (optional)" value={form.itemName} onChange={(e) => set({ itemName: e.target.value })} placeholder="weapon_combatpistol" />
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <Toggle value={form.trending} onChange={(v) => set({ trending: v })} label="Mark as Trending Deal" />
        </div>
      </div>

      <ModalFooter>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? 'Saving…' : (editing ? 'Save' : 'Create')}</Button>
      </ModalFooter>
    </Modal>
  );
}

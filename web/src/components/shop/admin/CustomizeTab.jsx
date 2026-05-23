// nex_donatorsystem :: src/components/shop/admin/CustomizeTab.jsx — NEX Development | wreckzy

import { useEffect, useRef, useState } from 'react';
import { FiSave, FiRotateCcw } from 'react-icons/fi';
import { Button, Input, SectionTitle } from '../../ui/Primitives.jsx';
import { useApp, useNotify, useT } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';
import { applyTheme } from '../../../lib/theme';

const DEFAULTS = {
  accentColor: '#abfe08',
  bgColor: '#0d0d0d',
  textColor: '#ffffff',
  errorColor: '#ff6b6b',
  cardBorderColor: '#afafaf33',
  bgImage: '',
  bgOpacity: '0.15',
  bgBlur: '0',
  cardBgOpacity: '0.03',
  cardBorderRadius: '10',
  coinIcon: '',
};

function ColorField({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 min-h-[36px]">
      <label className="text-[13px] text-zinc-300 font-medium">{label}</label>
      <div className="flex items-center gap-2 shrink-0">
        <input type="text" className="w-[120px] h-9 px-2.5 bg-black/30 rounded-ox-sm border border-white/10 text-white text-[12px] font-mono text-center outline-none focus:border-white/25" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        <input type="color" className="w-9 h-9 rounded-ox-sm cursor-pointer border-0 bg-transparent" value={(value || '#000000').substring(0, 7)} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

function RangeField({ label, value, onChange, min = 0, max = 1, step = 0.01, suffix = '' }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-[13px] text-zinc-300 font-medium">{label}</label>
        <span className="text-[12px] text-zinc-300 font-mono tabular-nums">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value || 0} onChange={(e) => onChange(e.target.value)} className="w-full cursor-pointer" />
    </div>
  );
}

export default function CustomizeTab() {
  const { state, update } = useApp();
  const notify = useNotify();
  const t = useT();

  // Snapshot of what's currently saved on the server, used to revert if
  // the admin closes the tab without hitting Save.
  const savedRef = useRef(state.settings || {});

  const [form, setForm] = useState({ ...DEFAULTS, ...(state.settings || {}) });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    savedRef.current = state.settings || {};
    setForm({ ...DEFAULTS, ...(state.settings || {}) });
    setDirty(false);
  }, [state.settings]);

  // Live preview: paint the theme as the admin drags sliders / picks colours.
  useEffect(() => {
    applyTheme(form);
  }, [form]);

  // If the admin walks away without saving, revert to the persisted theme so
  // their tweaks don't bleed into the live shop.
  useEffect(() => {
    return () => {
      if (dirty) applyTheme(savedRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty]);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  };

  async function save() {
    setSaving(true);
    try {
      const res = await sendToLua('adminSaveSettings', form);
      if (res && res.success) {
        notify(res.message || 'Settings saved!', 'success');
        update({ settings: form });
        savedRef.current = form;
        setDirty(false);
      } else {
        notify((res && res.message) || 'Save failed.', 'error');
      }
    } finally { setSaving(false); }
  }

  async function reset() {
    const res = await sendToLua('adminResetSettings');
    if (res && res.success) {
      notify(res.message || 'Theme reset!', 'success');
      setForm({ ...DEFAULTS });
      update({ settings: {} });
      savedRef.current = {};
      setDirty(false);
    } else {
      notify((res && res.message) || 'Reset failed.', 'error');
    }
  }

  return (
    <div className="flex flex-col gap-6 px-7 py-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="ox-card p-5">
          <SectionTitle>Colors</SectionTitle>
          <div className="flex flex-col gap-3">
            <ColorField label="Accent"      value={form.accentColor}     onChange={(v) => set({ accentColor: v })} />
            <ColorField label="Background"  value={form.bgColor}         onChange={(v) => set({ bgColor: v })} />
            <ColorField label="Text"        value={form.textColor}       onChange={(v) => set({ textColor: v })} />
            <ColorField label="Error"       value={form.errorColor}      onChange={(v) => set({ errorColor: v })} />
            <ColorField label="Card Border" value={form.cardBorderColor} onChange={(v) => set({ cardBorderColor: v })} />
          </div>
        </div>

        <div className="ox-card p-5">
          <SectionTitle>Background</SectionTitle>
          <div className="flex flex-col gap-4">
            <Input label="Image URL" value={form.bgImage || ''} onChange={(e) => set({ bgImage: e.target.value })} placeholder="https://…" />
            <RangeField label="Opacity" value={form.bgOpacity} onChange={(v) => set({ bgOpacity: v })} min={0} max={1} step={0.05} />
            <RangeField label="Blur"    value={form.bgBlur}    onChange={(v) => set({ bgBlur: v })}    min={0} max={20} step={1} suffix="px" />
          </div>
        </div>

        <div className="ox-card p-5">
          <SectionTitle>Cards</SectionTitle>
          <div className="flex flex-col gap-4">
            <RangeField label="Background Opacity" value={form.cardBgOpacity}     onChange={(v) => set({ cardBgOpacity: v })}     min={0} max={0.3} step={0.01} />
            <RangeField label="Border Radius"      value={form.cardBorderRadius}  onChange={(v) => set({ cardBorderRadius: v })}  min={0} max={30}  step={1} suffix="px" />
          </div>
        </div>
      </div>

      <div className="ox-card p-5">
        <SectionTitle>{t('ui_coin_icon', 'Coin Icon')}</SectionTitle>
        <div className="flex items-center gap-3">
          {form.coinIcon && (
            <div className="w-12 h-12 rounded-ox-sm bg-black/30 border border-white/[0.06] flex items-center justify-center shrink-0">
              <img src={form.coinIcon} alt="" className="w-7 h-7 object-contain" />
            </div>
          )}
          <Input value={form.coinIcon || ''} onChange={(e) => set({ coinIcon: e.target.value })} placeholder="https://…" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="primary" icon={FiSave}    onClick={save}  disabled={saving} className="h-10 px-5">{saving ? 'Saving…' : 'Save Settings'}</Button>
        <Button                    icon={FiRotateCcw} onClick={reset} className="h-10 px-5">Reset to Defaults</Button>
      </div>
    </div>
  );
}

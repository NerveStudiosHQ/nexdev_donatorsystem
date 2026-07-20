
import { useEffect, useState } from 'react';
import { FiFolder } from 'react-icons/fi';
import { Modal, ModalFooter, Input, Button } from '../../ui/Primitives.jsx';
import { useNotify } from '../../../state/AppContext.jsx';
import { sendToLua } from '../../../lib/nui';

export default function CategoryModal({ open, onClose, category }) {
  const notify = useNotify();
  const editing = !!category;

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(category?.name || '');
    setIcon(category?.icon || '');
  }, [open, category]);

  async function submit() {
    if (!name.trim()) { notify('Name is required', 'error'); return; }
    setSubmitting(true);
    try {
      const res = editing
        ? await sendToLua('adminEditCategory', { id: category.id, name: name.trim(), icon: icon.trim() })
        : await sendToLua('adminCreateCategory', { name: name.trim(), icon: icon.trim() });
      if (res && res.success) { notify(res.message || 'Saved!', 'success'); onClose(); }
      else { notify((res && res.message) || 'Save failed.', 'error'); }
    } finally { setSubmitting(false); }
  }

  return (
    <Modal open={open} onClose={onClose} width={480}>
      <div className="px-5 py-4 flex items-center gap-3 border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
        <div className="w-11 h-11 rounded-ox bg-[#25262b] border border-[#373a40] flex items-center justify-center">
          <FiFolder className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-[19px] font-bold text-white leading-tight">{editing ? 'Edit Category' : 'Create Category'}</h3>
          <p className="text-[13px] text-zinc-400 mt-1 font-medium">Custom category tab in the nav</p>
        </div>
      </div>
      <div className="px-5 py-4 flex flex-col gap-4">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Battle Pass" autoFocus />
        <Input label="Icon URL (data: or https:)" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="data:image/svg+xml;…" />
        {icon && (
          <div className="flex items-center gap-3 p-3 rounded-ox-sm bg-[#141517] border border-[#2c2e33]">
            <img src={icon} alt="" className="w-6 h-6" onError={(e) => { e.target.style.display = 'none'; }} />
            <span className="text-[13px] text-zinc-400">Preview</span>
          </div>
        )}
      </div>
      <ModalFooter>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? 'Saving…' : (editing ? 'Save' : 'Create')}</Button>
      </ModalFooter>
    </Modal>
  );
}

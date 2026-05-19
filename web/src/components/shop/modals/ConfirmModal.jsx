// nex_donatorsystem :: src/components/shop/modals/ConfirmModal.jsx — NEX Development | wreckzy

import { FiAlertTriangle } from 'react-icons/fi';
import { Modal, Button } from '../../ui/Primitives.jsx';

export default function ConfirmModal({ open, title = 'Confirm', message, confirmLabel = 'Confirm', destructive = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} width={420} zIndex={70}>
      <div className="px-5 pt-5 pb-3 flex items-center gap-2.5">
        <div className={`w-9 h-9 rounded-ox flex items-center justify-center ${destructive ? 'bg-red-500/15 border border-red-500/35' : 'bg-white/[0.06] border border-white/10'}`}>
          <FiAlertTriangle className={`w-4 h-4 ${destructive ? 'text-red-300' : 'text-zinc-300'}`} />
        </div>
        <h3 className="text-[15px] font-bold text-white">{title}</h3>
      </div>
      <div className="ox-divider" />
      <div className="px-5 py-4 text-[13px] text-zinc-300 leading-relaxed">{message}</div>
      <div className="ox-divider" />
      <div className="px-5 py-3.5 flex justify-end gap-2.5">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

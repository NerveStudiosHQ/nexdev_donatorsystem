
import { FiAlertTriangle } from 'react-icons/fi';
import { Modal, Button } from '../../ui/Primitives.jsx';

export default function ConfirmModal({ open, title = 'Confirm', message, confirmLabel = 'Confirm', destructive = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} width={420} zIndex={70}>
      <div className="px-5 py-4 flex items-center gap-2.5 border-b border-[#2c2e33] bg-[#141517] rounded-t-[12px] shrink-0">
        <div className={`w-10 h-10 rounded-ox flex items-center justify-center ${destructive ? 'bg-[#2b1d1f] border border-[#4a2a2d]' : 'bg-[#25262b] border border-[#2c2e33]'}`}>
          <FiAlertTriangle className={`w-4 h-4 ${destructive ? 'text-red-300' : 'text-zinc-300'}`} />
        </div>
        <h3 className="text-[16px] font-bold text-white">{title}</h3>
      </div>
      <div className="px-5 py-4 text-[14px] text-zinc-300 leading-relaxed">{message}</div>
      <div className="px-5 py-3.5 flex justify-end gap-2.5 border-t border-[#2c2e33] bg-[#141517] rounded-b-[12px] shrink-0">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

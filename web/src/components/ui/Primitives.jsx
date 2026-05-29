//
// Shared visual primitives following the OX design language: modal,
// button, input, toggle, dropdown, tag, stat card, section title.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronDown, FiCheck, FiX } from 'react-icons/fi';

// ───────────────────────────────────────────────────────────
// Modal
// ───────────────────────────────────────────────────────────
export function Modal({ open, onClose, children, zIndex = 50, width = 540, closeOnBackdrop = true }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute inset-0 bg-black/75 flex items-center justify-center"
          style={{ zIndex }}
          onMouseDown={(e) => closeOnBackdrop && e.target === e.currentTarget && onClose && onClose()}
        >
          {/* Soft accent halo focusing the eye on the dialog */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 620px 520px at 50% 50%, rgb(var(--nex-accent-rgb) / 0.07), transparent 65%)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="ox-panel nex-edge-light max-h-[90%] overflow-visible flex flex-col"
            style={{ width }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ModalHeader({ icon: Icon, title, subtitle, right }) {
  return (
    <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-11 h-11 rounded-ox bg-white/[0.08] border border-white/20 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_20px_-6px_rgb(var(--nex-accent-rgb)/0.5)]">
            <Icon className="w-5 h-5 text-white" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold text-white leading-tight truncate">{title}</h3>
          {subtitle && <p className="text-[12px] text-zinc-400 mt-1 font-medium">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

export function ModalFooter({ children }) {
  return (
    <>
      <div className="ox-divider" />
      <div className="px-5 py-4 flex justify-end gap-2.5">{children}</div>
    </>
  );
}

// ───────────────────────────────────────────────────────────
// Button
// ───────────────────────────────────────────────────────────
export function Button({ variant = 'ghost', className = '', icon: Icon, children, ...props }) {
  const variants = {
    primary: 'ox-btn-primary',
    ghost: 'ox-btn',
    danger: 'ox-btn-danger',
  };
  return (
    <button type="button" className={`${variants[variant] || variants.ghost} ${className}`} {...props}>
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}

// ───────────────────────────────────────────────────────────
// Input
// ───────────────────────────────────────────────────────────
export function Input({ label, className = '', ...props }) {
  return (
    <div>
      {label && <label className="ox-label">{label}</label>}
      <input className={`ox-input ${className}`} {...props} />
    </div>
  );
}

export function Textarea({ label, className = '', rows = 3, ...props }) {
  return (
    <div>
      {label && <label className="ox-label">{label}</label>}
      <textarea rows={rows} className={`ox-input resize-none ${className}`} {...props} />
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Toggle (switch)
// ───────────────────────────────────────────────────────────
export function Toggle({ value, onChange, label }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange && onChange(!value)}
        className={`relative inline-flex items-center shrink-0 w-[46px] h-[26px] rounded-full cursor-pointer transition-colors duration-200 ${
          value ? 'bg-white shadow-[inset_0_1px_2px_rgba(0,0,0,0.15)]' : 'bg-[#1a1a1d] border border-white/[0.10] hover:bg-[#222226]'
        }`}
      >
        <motion.span
          initial={false}
          animate={{ x: value ? 22 : 2 }}
          transition={{ type: 'spring', stiffness: 600, damping: 32 }}
          className={`absolute w-[20px] h-[20px] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.35)] flex items-center justify-center ${
            value ? 'bg-black' : 'bg-zinc-400'
          }`}
          style={{ top: 2, left: 0 }}
        >
          {value ? (
            <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="2,5.5 4.2,7.5 8,3" />
            </svg>
          ) : (
            <svg viewBox="0 0 10 10" className="w-2 h-2 text-zinc-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2.5" y1="2.5" x2="7.5" y2="7.5" />
              <line x1="7.5" y1="2.5" x2="2.5" y2="7.5" />
            </svg>
          )}
        </motion.span>
      </button>
      {label && <span className="text-[13px] text-zinc-300 font-medium">{label}</span>}
    </label>
  );
}

// ───────────────────────────────────────────────────────────
// Dropdown — portal-rendered menu
// ───────────────────────────────────────────────────────────
export function Dropdown({ value, options, onChange, placeholder, fullWidth = true, label }) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const [openUpward, setOpenUpward] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const selected = options.find((o) => o.value === value) || null;

  const computePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const gap = 6;
    const maxMenuHeight = 256;
    const spaceBelow = window.innerHeight - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const upward = spaceBelow < 160 && spaceAbove > spaceBelow;
    setOpenUpward(upward);
    const style = { position: 'fixed', left: Math.max(8, rect.left), width: rect.width, zIndex: 9999 };
    if (upward) {
      style.bottom = window.innerHeight - rect.top + gap;
      style.maxHeight = Math.min(maxMenuHeight, spaceAbove);
    } else {
      style.top = rect.bottom + gap;
      style.maxHeight = Math.min(maxMenuHeight, spaceBelow);
    }
    setMenuStyle(style);
  };

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
    const onScrollOrResize = () => computePosition();
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e) {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && <label className="ox-label">{label}</label>}
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((s) => !s)}
          className="ox-input flex justify-between items-center cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate text-white">
            {selected?.icon && <selected.icon className="w-4 h-4" />}
            <span className={selected ? '' : 'text-zinc-500'}>
              {selected?.label || placeholder || 'Select…'}
            </span>
          </span>
          <FiChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.98 }}
                transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                style={menuStyle}
                className="overflow-y-auto bg-[#141416] border border-white/10 rounded-ox shadow-2xl"
              >
                {options.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => { onChange && onChange(opt.value); setOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3.5 py-2.5 text-[14px] font-medium text-left transition-colors ${
                      opt.value === value ? 'bg-white/[0.08] text-white' : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {opt.value === value ? <FiCheck className="w-4 h-4" /> : <span className="w-4" />}
                    {opt.icon && <opt.icon className="w-4 h-4" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Tag (pill)
// ───────────────────────────────────────────────────────────
export function Tag({ children, onRemove, tone = 'default' }) {
  const tones = {
    default: 'bg-white/[0.08] border-white/10 text-white',
    accent:  'bg-white/15 border-white/25 text-white',
    danger:  'bg-red-500/15 border-red-500/35 text-red-200',
    warn:    'bg-white/15 border-white/30 text-white',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-ox-sm px-2.5 py-1 text-[12px] font-semibold ${tones[tone] || tones.default}`}>
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} className="text-zinc-400 hover:text-white">
          <FiX className="w-3.5 h-3.5" />
        </button>
      )}
    </span>
  );
}

// ───────────────────────────────────────────────────────────
// Stat card
// ───────────────────────────────────────────────────────────
export function StatCard({ icon: Icon, title, value, hint }) {
  return (
    <div className="ox-card p-5 relative overflow-hidden">
      <div className="nex-glow" style={{ width: 180, height: 120, top: -60, right: -30, opacity: 0.10, zIndex: 0 }} />
      <div className="relative flex justify-between items-start mb-4">
        <h3 className="text-[14px] font-semibold text-zinc-300">{title}</h3>
        {Icon && (
          <div className="w-9 h-9 rounded-ox bg-gradient-accent border border-white flex items-center justify-center shadow-glow-accent">
            <Icon className="w-4 h-4 text-accent-fg" />
          </div>
        )}
      </div>
      <div className="relative text-[34px] font-bold font-mono text-white tabular-nums leading-none">{value}</div>
      {hint && <div className="relative text-[13px] text-zinc-500 mt-2">{hint}</div>}
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Section title
// ───────────────────────────────────────────────────────────
export function SectionTitle({ children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="text-[14px] font-semibold text-zinc-300 flex items-center gap-2">
        <span className="w-1 h-3.5 rounded-full bg-gradient-accent shadow-[0_0_8px_rgb(var(--nex-accent-rgb)/0.5)]" />
        {children}
      </div>
      {right}
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Empty state
// ───────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-ox bg-white/[0.04] border border-white/10 flex items-center justify-center mb-3">
          <Icon className="w-5 h-5 text-zinc-400" />
        </div>
      )}
      <div className="text-[14px] font-semibold text-zinc-300">{title}</div>
      {hint && <div className="text-[12px] text-zinc-500 mt-1">{hint}</div>}
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Coin pill (value + icon)
// Falls back to Config.CurrencyIcon (via context) when no `icon` prop
// is passed, then to the bundled default gold-coin SVG.
// ───────────────────────────────────────────────────────────
import { useCurrencyIcon } from '../../state/AppContext.jsx';

const DEFAULT_COIN_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%23FFD700" stroke="%23DAA520" stroke-width="1"/><circle cx="12" cy="12" r="6" fill="none" stroke="%23DAA520" stroke-width="1.5"/></svg>';

export function Coin({ value, size = 'md', tone = 'accent', icon }) {
  const sizes = {
    sm: { icon: 'w-5 h-5',  text: 'text-[14px]', gap: 'gap-1.5' },
    md: { icon: 'w-6 h-6',  text: 'text-[17px]', gap: 'gap-2' },
    lg: { icon: 'w-7 h-7',  text: 'text-[22px]', gap: 'gap-2' },
    xl: { icon: 'w-10 h-10', text: 'text-[32px]', gap: 'gap-2.5' },
  }[size] || { icon: 'w-6 h-6', text: 'text-[17px]', gap: 'gap-2' };

  const tones = {
    accent: 'text-white',
    muted:  'text-zinc-400',
  };

  const configuredIcon = useCurrencyIcon();
  const formatted = typeof value === 'number' ? value.toLocaleString() : value;
  const iconUrl = icon || configuredIcon || DEFAULT_COIN_SVG;

  return (
    <span className={`inline-flex items-center ${sizes.gap} font-mono font-bold tabular-nums`}>
      <img src={iconUrl} className={`${sizes.icon} object-contain shrink-0`} alt="" onError={(e) => { e.target.src = DEFAULT_COIN_SVG; }} />
      <span className={`${sizes.text} ${tones[tone] || tones.accent}`}>{formatted}</span>
    </span>
  );
}

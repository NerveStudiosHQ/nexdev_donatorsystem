// nex_donatorsystem :: src/components/ui/Watermark.jsx — NEX Development | wreckzy
//
// Inline brand credit chip.  Rendered inside the sidebar footer so it
// stays out of the way of the main content area and modal stacks.

const LOGO_URL = 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png';

export default function Watermark({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={LOGO_URL}
        alt=""
        className="w-7 h-7 object-contain opacity-80"
        draggable={false}
      />
      <div className="flex flex-col leading-none min-w-0">
        <span className="text-[9px] uppercase tracking-[0.18em] text-zinc-500 font-semibold">
          Created by
        </span>
        <span className="text-[12px] font-bold text-zinc-100 mt-1 truncate">
          NEX Development
        </span>
      </div>
    </div>
  );
}

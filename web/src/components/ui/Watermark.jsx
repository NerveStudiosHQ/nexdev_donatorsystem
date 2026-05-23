// nex_donatorsystem :: src/components/ui/Watermark.jsx — NEX Development | wreckzy
//
// Inline brand chip.  Position it wherever you mount it; ShopShell drops
// it absolute bottom-right inside the panel.

const LOGO_URL = 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/ZEX-dev-banner-1000x1000-removebg-preview.png';

export default function Watermark({ className = '' }) {
  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      <img
        src={LOGO_URL}
        alt=""
        className="w-5 h-5 object-contain opacity-80"
        draggable={false}
      />
      <div className="leading-none">
        <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Made by</span>
        <div className="text-[11px] font-bold text-zinc-200 mt-0.5">NEX Development</div>
      </div>
    </div>
  );
}

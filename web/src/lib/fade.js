// Presence helper for fast CSS fades. Keeps a node mounted briefly
// after `open` flips false so the .nex-fade-out animation can play,
// then unmounts it. Pair with:
//   const mounted = useFadePresence(open);
//   if (!mounted) return null;
//   <div className={open ? 'nex-fade-in' : 'nex-fade-out'} />
import { useEffect, useRef, useState } from 'react';

export function useFadePresence(open, outMs = 100) {
  const [mounted, setMounted] = useState(open);
  const timer = useRef(null);
  useEffect(() => {
    clearTimeout(timer.current);
    if (open) setMounted(true);
    else timer.current = setTimeout(() => setMounted(false), outMs);
    return () => clearTimeout(timer.current);
  }, [open, outMs]);
  return mounted;
}

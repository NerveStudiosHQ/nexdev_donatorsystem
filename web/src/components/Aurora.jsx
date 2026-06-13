// Full-screen backdrop behind the shop panel. Intentionally CLEAR — the game
// world shows through; we lay down a soft vignette to darken the screen edges
// and draw focus toward the centered panel. pointer-events-none so it never
// eats clicks. The vignette fades in/out with the panel (it lives inside the
// AnimatePresence subtree) so the backdrop never snaps on open/close.
import { motion } from 'framer-motion';

export function Aurora() {
  return (
    <motion.div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 78% 78% at 50% 46%, transparent 38%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0.66) 100%)' }}
      />
    </motion.div>
  );
}

// Full-screen backdrop behind the shop panel. Intentionally CLEAR — the game
// world shows through; we lay down a soft vignette to darken the screen edges
// and draw focus toward the centered panel, plus two slow accent glow blobs
// for a subtle "living" feel. pointer-events-none so it never eats clicks.
import { motion } from 'framer-motion';

export function Aurora() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 78% 78% at 50% 46%, transparent 38%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0.66) 100%)' }}
      />
      {/* Drifting accent glow blobs */}
      <motion.div
        className="nex-glow"
        style={{ width: 520, height: 520, top: '-12%', left: '8%', opacity: 0.12 }}
        animate={{ y: [0, 26, 0], x: [0, 18, 0], opacity: [0.10, 0.16, 0.10] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="nex-glow"
        style={{ width: 460, height: 460, bottom: '-14%', right: '6%', opacity: 0.10 }}
        animate={{ y: [0, -22, 0], x: [0, -16, 0], opacity: [0.08, 0.14, 0.08] }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />
    </div>
  );
}

import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useSpring } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Adapted from React Bits' Magnet for a single link with a stationary hit area.
const reach = 24;
const maxPull = 6;
const spring = { stiffness: 240, damping: 32, mass: 1 };

export default function MagneticLink({ href, children }: { href: string; children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const reduced = useReducedMotion();

  useEffect(() => {
    const anchor = link.current;
    const panel = anchor?.closest<HTMLElement>('.portfolio-panel');
    if (!anchor || !panel || reduced) return;

    const reset = () => { x.set(0); y.set(0); };
    const clear = () => { x.jump(0); y.jump(0); };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || anchor.matches(':focus-visible')) {
        clear();
        return;
      }
      const rect = anchor.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const outside = Math.hypot(Math.max(0, Math.abs(dx) - rect.width / 2), Math.max(0, Math.abs(dy) - rect.height / 2));
      const pull = Math.max(0, 1 - outside / reach) * Math.min(0.16, maxPull / (Math.hypot(dx, dy) || 1));
      x.set(dx * pull);
      y.set(dy * pull);
    };

    panel.addEventListener('pointermove', follow, { passive: true });
    panel.addEventListener('pointerleave', reset);
    panel.addEventListener('scroll', reset, { passive: true });
    anchor.addEventListener('focus', clear);
    window.addEventListener('blur', clear);
    return () => {
      panel.removeEventListener('pointermove', follow);
      panel.removeEventListener('pointerleave', reset);
      panel.removeEventListener('scroll', reset);
      anchor.removeEventListener('focus', clear);
      window.removeEventListener('blur', clear);
      clear();
    };
  }, [reduced, x, y]);

  return (
    <a ref={link} href={href} className="magnetic-link">
      <motion.span className="portfolio-button" style={{ x, y }}>{children}</motion.span>
    </a>
  );
}

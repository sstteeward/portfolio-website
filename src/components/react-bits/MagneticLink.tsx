import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Only the inner span moves. The hit area and focus ring stay put.
export default function MagneticLink({ href, children }: { href: string; children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const anchor = link.current;
    const face = anchor?.querySelector('span');
    if (!anchor || !face || reduced) return;
    const panel = anchor.closest('.portfolio-panel');
    const clear = () => { face.style.removeProperty('transform'); };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || anchor.matches(':focus-visible')) return;
      const rect = anchor.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      const pull = Math.min(.12, 3 / (Math.hypot(x, y) || 1));
      face.style.transform = `translate(${x * pull}px, ${y * pull}px)`;
    };
    anchor.addEventListener('pointermove', follow, { passive: true });
    anchor.addEventListener('pointerleave', clear);
    anchor.addEventListener('focus', clear);
    panel?.addEventListener('scroll', clear, { passive: true });
    window.addEventListener('blur', clear);
    return () => {
      anchor.removeEventListener('pointermove', follow);
      anchor.removeEventListener('pointerleave', clear);
      anchor.removeEventListener('focus', clear);
      panel?.removeEventListener('scroll', clear);
      window.removeEventListener('blur', clear);
      clear();
    };
  }, [reduced]);

  return (
    <a ref={link} href={href} className="magnetic-link">
      <span className="portfolio-button">{children}</span>
    </a>
  );
}

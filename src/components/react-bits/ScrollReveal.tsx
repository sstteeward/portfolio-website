import type { ReactNode } from 'react';

interface ScrollRevealProps {
  as?: 'h1' | 'h2' | 'p';
  id?: string;
  className?: string;
  children: ReactNode;
}

export default function ScrollReveal({ as: Tag = 'p', id, className, children }: ScrollRevealProps) {
  return (
    <Tag id={id} className={className} data-reveal={Tag === 'p' ? 'copy' : 'heading'}>
      {children}
    </Tag>
  );
}

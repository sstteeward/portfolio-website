import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { motion } from 'motion/react';
import { Download } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { findScrollable, useStageGestures } from '../hooks/useStageGestures';
import type { Direction } from '../hooks/useStageGestures';
import ViewerCounter from './ui/ViewerCounter';

export interface Stage {
  id: string;
  label: string;
  anchors?: string[];
  content: ReactNode | ((anchor: string) => ReactNode);
}

interface Selection {
  index: number;
  anchor: string;
  focus: boolean;
}

type HistoryMode = 'push' | 'replace' | 'restore';

const stageDuration = 720;
const crossfadeDuration = 120;
const stageTransition = { duration: stageDuration / 1000, ease: [0.16, 1, 0.3, 1] as const };
const instant = { duration: 0 };

function indexForAnchor(stages: readonly Stage[], anchor: string) {
  return stages.findIndex(stage => stage.id === anchor || stage.anchors?.includes(anchor));
}

export default function Layout({ stages }: { stages: readonly Stage[] }) {
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const moving = useRef(false);
  const pending = useRef<{ anchor: string; historyMode: HistoryMode; focus: boolean } | null>(null);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const [underlineBounds, setUnderlineBounds] = useState<{ x: number; width: number }[]>([]);
  const [selection, setSelection] = useState<Selection>(() => {
    const anchor = window.location.hash.slice(1);
    const index = indexForAnchor(stages, anchor);
    return { index: Math.max(0, index), anchor: index === -1 ? stages[0].id : anchor, focus: false };
  });
  const current = useRef(selection);

  const getPanel = useCallback(() => panels.current[current.current.index], []);

  const isMoving = useCallback(() => moving.current, []);

  const select = useCallback((anchor: string, historyMode: HistoryMode, focus = false) => {
    const index = indexForAnchor(stages, anchor);
    if (index === -1) return;

    // Finish the current pair of layers before honoring the latest explicit destination.
    if (moving.current) {
      if (historyMode !== 'replace') pending.current = { anchor, historyMode, focus };
      return;
    }
    const previous = current.current.index !== index ? current.current.index : null;
    const next = {
      index,
      anchor,
      focus: focus || (index !== current.current.index && !!getPanel()?.contains(document.activeElement)),
    };
    moving.current = previous !== null;
    setOutgoing(previous);
    current.current = next;
    setSelection(next);

    const hash = `#${anchor}`;
    if (historyMode === 'push' && location.hash !== hash) history.pushState(null, '', hash);
    if (historyMode === 'replace' && location.hash !== hash) history.replaceState(null, '', hash);
  }, [getPanel, stages]);

  const duration = reduced ? crossfadeDuration : stageDuration;
  useLayoutEffect(() => {
    if (outgoing === null) return;
    const timer = window.setTimeout(() => {
      moving.current = false;
      setOutgoing(null);
      const destination = pending.current;
      pending.current = null;
      if (destination) select(destination.anchor, destination.historyMode, destination.focus);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [selection, outgoing, duration, select]);

  const step = useCallback((direction: Direction) => {
    const stage = stages[current.current.index + direction];
    if (stage) select(stage.id, 'replace');
  }, [select, stages]);

  useStageGestures(frame, getPanel, step, isMoving);

  useLayoutEffect(() => {
    const nav = navigation.current;
    if (!nav) return;

    const updateBounds = () => {
      setUnderlineBounds(links.current.map(link => ({ x: link?.offsetLeft ?? 0, width: link?.offsetWidth ?? 0 })));
    };
    const observer = new ResizeObserver(updateBounds);
    observer.observe(nav);
    links.current.forEach(link => { if (link) observer.observe(link); });
    updateBounds();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const restore = () => {
      const anchor = window.location.hash.slice(1) || stages[0].id;
      // A history traversal can emit both popstate and hashchange.
      if (anchor !== current.current.anchor || pending.current) select(anchor, 'restore');
    };
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, [select, stages]);

  useLayoutEffect(() => {
    const panel = panels.current[selection.index];
    if (!panel) return;
    const target = document.getElementById(selection.anchor) ?? panel;

    if (target === panel) panel.scrollTop = 0;
    else {
      // Layout coordinates stay stable while the stage is scaled and translated.
      let offset = 0;
      for (let node: HTMLElement | null = target; node && node !== panel; node = node.offsetParent as HTMLElement | null) {
        offset += node.offsetTop;
      }
      panel.scrollTop = offset - 12;
    }
    if (selection.focus) target.focus({ preventScroll: true });
  }, [selection]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (frame.current?.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;

      const navIndex = links.current.findIndex(link => link === event.target);
      const direction = event.key === 'ArrowDown' || event.key === 'PageDown' ? 1
        : event.key === 'ArrowUp' || event.key === 'PageUp' ? -1 : 0;

      if (navIndex !== -1 && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1
          : navIndex + (event.key === 'ArrowLeft' ? -1 : 1);
        event.preventDefault();
        if (event.repeat || !stages[next]) return;
        links.current[next]?.focus({ preventScroll: true });
        select(stages[next].id, 'push');
        return;
      }

      const panel = getPanel();
      if (!direction || !panel) return;
      event.preventDefault();

      if (moving.current) return;
      const scroller = findScrollable(event.target, panel, direction);
      if (scroller) {
        const distance = event.key.startsWith('Page') ? scroller.clientHeight * 0.85 : 48;
        scroller.scrollTop += direction * distance;
      } else if (!event.repeat) {
        step(direction);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [getPanel, select, stages, step]);

  const onLinkClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.hasAttribute('download')) return;
    const anchor = link.hash.slice(1);
    if (indexForAnchor(stages, anchor) === -1) return;
    event.preventDefault();
    select(anchor, 'push', !link.closest('.stage-navigation'));
  };

  const underline = underlineBounds[selection.index];

  return (
    <div ref={frame} className="portfolio-frame" onClick={onLinkClick}
      style={{ '--stage-duration': `${duration}ms` } as CSSProperties}>
      <header className="portfolio-header">
        <motion.div
          className="stage-progress"
          role="progressbar"
          aria-label="Portfolio section"
          aria-valuemin={0}
          aria-valuemax={stages.length}
          aria-valuenow={selection.index + 1}
          initial={false}
          animate={{ transform: `scaleX(${(selection.index + 1) / stages.length})` }}
          transition={reduced ? instant : stageTransition}
        />
        <a
          className="portfolio-skip"
          href={`#${stages[selection.index].id}`}
          onClick={event => {
            event.preventDefault();
            getPanel()?.focus({ preventScroll: true });
          }}
        >
          Skip to content
        </a>
        <div className="portfolio-header-inner">
          <a className="portfolio-brand" href="#home">sstteward<span aria-hidden="true">.</span></a>
          <nav ref={navigation} aria-label="Portfolio stages" className="stage-navigation">
            {stages.map((stage, index) => (
              <a
                key={stage.id}
                ref={element => { links.current[index] = element; }}
                href={`#${stage.id}`}
                aria-current={index === selection.index ? 'location' : undefined}
              >
                <span aria-hidden="true" className="stage-number">{String(index + 1).padStart(2, '0')}</span>
                {stage.label}
              </a>
            ))}
            {underline && (
              <motion.span
                className="stage-underline"
                aria-hidden="true"
                initial={false}
                animate={{ transform: `translate3d(${underline.x}px, 0, 0) scaleX(${underline.width})` }}
                transition={reduced ? instant : stageTransition}
              />
            )}
          </nav>
          <div className="portfolio-header-actions">
            <div className="portfolio-header-counter"><ViewerCounter /></div>
            <a href={`${import.meta.env.BASE_URL}Steward-Humiwat-Resume.pdf`} download="Steward-Humiwat-Resume.pdf" aria-label="Download résumé (PDF)" className="portfolio-resume portfolio-text-link">
              Résumé <Download aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </header>

      <main className="portfolio-main" data-direction={outgoing !== null && selection.index < outgoing ? 'up' : 'down'}>
        {stages.map((stage, index) => {
          const active = index === selection.index;
          return (
            <section
              key={stage.id}
              ref={element => { panels.current[index] = element; }}
              id={stage.id}
              aria-labelledby={`${stage.id}-title`}
              data-active={active}
              data-phase={active && outgoing !== null ? 'enter' : index === outgoing ? 'exit' : undefined}
              inert={!active}
              tabIndex={active ? 0 : -1}
              className="portfolio-panel"
            >
              <div className="portfolio-content">
                {typeof stage.content === 'function' ? stage.content(selection.anchor) : stage.content}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

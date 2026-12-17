import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { findScrollable, useStageGestures } from '../hooks/useStageGestures';
import type { Direction } from '../hooks/useStageGestures';
import ViewerCounter from './ui/ViewerCounter';
import { anchorFromPath, applyPageMeta, pathForAnchor } from '../site';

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
const desktopQuery = '(min-width: 52rem)';

function indexForAnchor(stages: readonly Stage[], anchor: string) {
  return stages.findIndex(stage => stage.id === anchor || stage.anchors?.includes(anchor));
}

export default function Layout({ stages }: { stages: readonly Stage[] }) {
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const mobileLinks = useRef<(HTMLAnchorElement | null)[]>([]);
  const moving = useRef(false);
  const pending = useRef<{ anchor: string; historyMode: HistoryMode; focus: boolean } | null>(null);
  const stageAnchors = useRef<Record<string, string>>({});
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const [underlineBounds, setUnderlineBounds] = useState<{ x: number; width: number }[]>([]);
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(desktopQuery).matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selection, setSelection] = useState<Selection>(() => {
    const hash = window.location.hash.slice(1);
    const hashed = indexForAnchor(stages, hash);
    const anchor = hashed === -1 ? (anchorFromPath(window.location.pathname) ?? stages[0].id) : hash;
    const index = indexForAnchor(stages, anchor);
    const next = { index: Math.max(0, index), anchor: index === -1 ? stages[0].id : anchor, focus: false };
    stageAnchors.current[stages[next.index].id] = next.anchor;
    return next;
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
    stageAnchors.current[stages[index].id] = anchor;
    setSelection(next);

    const path = pathForAnchor(anchor);
    const currentUrl = `${location.pathname}${location.hash}`;
    if (historyMode === 'push' && currentUrl !== path) history.pushState(null, '', path);
    if (historyMode === 'replace' && currentUrl !== path) history.replaceState(null, '', path);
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

  useEffect(() => {
    const mq = window.matchMedia(desktopQuery);
    const sync = (matches: boolean) => {
      setIsDesktop(matches);
      if (matches) setMenuOpen(false);
    };
    sync(mq.matches);
    const onChange = (event: MediaQueryListEvent) => sync(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (!isDesktop) return;
    const nav = navigation.current;
    if (!nav) return;

    let active = true;
    const updateBounds = () => {
      if (!active) return;
      setUnderlineBounds(links.current.map(link => ({ x: link?.offsetLeft ?? 0, width: link?.offsetWidth ?? 0 })));
    };
    const observer = new ResizeObserver(updateBounds);
    observer.observe(nav);
    links.current.forEach(link => { if (link) observer.observe(link); });
    window.addEventListener('resize', updateBounds);
    document.fonts?.ready.then(updateBounds);
    updateBounds();
    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', updateBounds);
    };
  }, [isDesktop]);

  useEffect(() => {
    const path = pathForAnchor(current.current.anchor);
    if (`${location.pathname}${location.hash}` !== path) history.replaceState(null, '', path);
  }, []);

  useEffect(() => {
    applyPageMeta(selection.anchor);
  }, [selection.anchor]);

  useEffect(() => {
    const restore = () => {
      const hash = window.location.hash.slice(1);
      const anchor = indexForAnchor(stages, hash) === -1
        ? (anchorFromPath(window.location.pathname) ?? stages[0].id)
        : hash;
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

      if (menuOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setMenuOpen(false);
          menuButtonRef.current?.focus({ preventScroll: true });
          return;
        }
        const mobileIndex = mobileLinks.current.findIndex(link => link === event.target);
        if (mobileIndex !== -1 && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1
            : mobileIndex + (event.key === 'ArrowUp' ? -1 : 1);
          event.preventDefault();
          if (stages[next]) mobileLinks.current[next]?.focus({ preventScroll: true });
        }
        return;
      }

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
  }, [getPanel, menuOpen, select, stages, step]);

  const onLinkClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank') return;
    let url: URL;
    try {
      url = new URL(link.href, window.location.origin);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const hash = url.hash.slice(1);
    const anchor = indexForAnchor(stages, hash) === -1 ? anchorFromPath(url.pathname) : hash;
    if (!anchor || indexForAnchor(stages, anchor) === -1) return;
    event.preventDefault();
    setMenuOpen(false);
    select(anchor, 'push', !link.closest('.stage-navigation'));
  };

  const underline = underlineBounds[selection.index];

  return (
    <div ref={frame} className="portfolio-frame" data-menu-open={menuOpen || undefined} onClick={onLinkClick}
      style={{ '--stage-duration': `${duration}ms` } as CSSProperties}>
      <header ref={headerRef} className="portfolio-header">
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
            setMenuOpen(false);
            getPanel()?.focus({ preventScroll: true });
          }}
        >
          Skip to content
        </a>
        <div className="portfolio-header-inner">
          <a className="portfolio-brand" href={pathForAnchor('home')} onClick={() => setMenuOpen(false)}>
            sstteward<span aria-hidden="true">.</span>
          </a>

          {isDesktop ? (
            <>
              <nav ref={navigation} aria-label="Portfolio stages" className="stage-navigation">
                {stages.map((stage, index) => (
                  <a
                    key={stage.id}
                    ref={element => { links.current[index] = element; }}
                    href={pathForAnchor(stage.id)}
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
            </>
          ) : (
            <button
              ref={menuButtonRef}
              type="button"
              className="mobile-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-stage-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen(open => !open)}
            >
              {menuOpen ? <X aria-hidden="true" size={18} /> : <Menu aria-hidden="true" size={18} />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          )}
        </div>

        {!isDesktop && (
          <>
            <div
              className="mobile-menu-backdrop"
              data-open={menuOpen}
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
            />
            <div
              id="mobile-stage-menu"
              className="mobile-menu-panel"
              data-open={menuOpen}
              inert={!menuOpen}
              aria-hidden={!menuOpen}
            >
              <div className="mobile-menu-content">
                <nav aria-label="Mobile navigation" className="mobile-menu-nav">
                  {stages.map((stage, index) => (
                    <a
                      key={stage.id}
                      ref={element => { mobileLinks.current[index] = element; }}
                      href={pathForAnchor(stage.id)}
                      className="mobile-menu-link"
                      aria-current={index === selection.index ? 'location' : undefined}
                    >
                      <span className="mobile-menu-link-main">
                        <span aria-hidden="true" className="stage-number">{String(index + 1).padStart(2, '0')}</span>
                        <span>{stage.label}</span>
                      </span>
                      <ArrowUpRight aria-hidden="true" size={16} />
                    </a>
                  ))}
                </nav>
                <div className="mobile-menu-footer">
                  <a
                    href={`${import.meta.env.BASE_URL}Steward-Humiwat-Resume.pdf`}
                    download="Steward-Humiwat-Resume.pdf"
                    aria-label="Download résumé (PDF)"
                    className="portfolio-button mobile-menu-resume"
                    onClick={() => setMenuOpen(false)}
                  >
                    Download Résumé <Download aria-hidden="true" size={15} />
                  </a>
                  <div className="mobile-menu-counter">
                    <ViewerCounter />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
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
              {(active || index === outgoing) && (
                <div className="portfolio-content">
                  {typeof stage.content === 'function'
                    ? stage.content(stageAnchors.current[stage.id] ?? stage.id)
                    : stage.content}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

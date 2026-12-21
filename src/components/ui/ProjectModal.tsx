import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Project } from '../../data/projects';
import ProjectVisual from './ProjectVisual';

interface ProjectModalProps {
  projects: Project[];
  initialProject: Project;
  initiallyExpanded?: boolean;
  onClose: () => void;
}

export function detailLabel(project: Project) {
  return project.problem ? 'Case study' : 'Project details';
}

export default function ProjectModal({ projects, initialProject, initiallyExpanded = true, onClose }: ProjectModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(() => projects.indexOf(initialProject));
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [zoomed, setZoomed] = useState(false);
  const project = projects[index];
  const canBrowse = projects.length > 1;

  useLayoutEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.showModal();
    close.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      if (opener instanceof HTMLElement && opener.isConnected && !opener.closest('[inert]')) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  useLayoutEffect(() => {
    body.current?.scrollTo(0, 0);
    if (zoomed) {
      visual.current?.focus();
      visual.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [index, expanded, zoomed]);

  function browse(step: number) {
    // A screenshot or website link can disappear on the next entry.
    if (body.current?.contains(document.activeElement)) close.current?.focus({ preventScroll: true });
    setZoomed(false);
    setIndex(current => (current + step + projects.length) % projects.length);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // Keep reading keys useful even when focus is in the fixed controls.
    const scroller = body.current;
    if (scroller && event.target !== visual.current) {
      const page = scroller.clientHeight * .85;
      const delta = { ArrowDown: 48, ArrowUp: -48, PageDown: page, PageUp: -page,
        Home: -scroller.scrollHeight, End: scroller.scrollHeight }[event.key];
      if (delta !== undefined) {
        event.preventDefault();
        scroller.scrollTop += delta;
        return;
      }
    }
    if (canBrowse && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      if (zoomed && event.target === visual.current) return;
      event.preventDefault();
      browse(event.key === 'ArrowRight' ? 1 : -1);
    }
    if (event.key !== 'Tab') return;
    // Recalculate both ends on every keypress, including single-project and zoom views.
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button:enabled, a[href], [tabindex="0"]',
    )).filter(item => item.getClientRects().length && !item.closest('[hidden], [inert]'));
    const first = controls[0];
    const last = controls.at(-1);
    if (!controls.includes(document.activeElement as HTMLElement) || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onKeyDown={handleKey}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClose={event => { if (!event.currentTarget.open) onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="project-dialog-content">
        <div className="project-dialog-header">
          <button type="button" ref={close} aria-label="Close dialog" onClick={onClose}>
            <X aria-hidden="true" size={20} /> Close
          </button>
          <div className="viewer-modes" role="group" aria-label="Project view">
            <button type="button" aria-pressed={!expanded} onClick={() => { setExpanded(false); setZoomed(false); }}>
              Preview
            </button>
            <button type="button" aria-pressed={expanded} onClick={() => { setExpanded(true); setZoomed(false); }}>
              {detailLabel(project)}
            </button>
          </div>
          {canBrowse && (
            <div className="project-pager" role="group" aria-label="Browse projects">
              <button type="button" aria-label="Previous project" aria-keyshortcuts="ArrowLeft" onClick={() => browse(-1)}>
                <ArrowLeft size={19} aria-hidden="true" />
              </button>
              <span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
              <button type="button" aria-label="Next project" aria-keyshortcuts="ArrowRight" onClick={() => browse(1)}>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        <div className="viewer-body" ref={body} data-study={expanded} data-zoomed={zoomed} tabIndex={-1}>
          <h2 id="project-dialog-title" aria-live="polite" aria-atomic="true">{project.title}</h2>
          <div className="viewer-media">
            <div
              key={project.title}
              ref={visual}
              className={zoomed ? 'project-visual zoomed' : 'project-visual'}
              role={zoomed ? 'region' : undefined}
              aria-label={zoomed ? 'Zoomed screenshot. Use arrow keys or scroll to pan.' : undefined}
              tabIndex={zoomed ? 0 : undefined}
              onTouchStart={event => {
                const touch = event.touches[0];
                swipe.current = canBrowse && !zoomed && event.touches.length === 1
                  ? { x: touch.clientX, y: touch.clientY } : null;
              }}
              onTouchCancel={() => { swipe.current = null; }}
              onTouchEnd={event => {
                const start = swipe.current;
                swipe.current = null;
                if (!start || event.touches.length) return;
                const touch = event.changedTouches[0];
                const dx = touch.clientX - start.x;
                if (Math.abs(dx) > Math.max(50, 1.5 * Math.abs(touch.clientY - start.y))) {
                  browse(dx < 0 ? 1 : -1);
                }
              }}
            >
              <ProjectVisual project={project} />
            </div>
            {project.image && (
              <button type="button" aria-label="Zoom screenshot" title={zoomed ? 'Fit screenshot' : 'Zoom screenshot'}
                aria-pressed={zoomed} className="zoom-button" onClick={() => setZoomed(value => !value)}>
                {zoomed ? <ZoomOut size={19} aria-hidden="true" /> : <ZoomIn size={19} aria-hidden="true" />}
              </button>
            )}
          </div>
          <div className="viewer-details">
            {expanded ? (
              <>
                <dl className="study-facts">
                  {project.role && <div><dt>Role</dt><dd>{project.role}</dd></div>}
                  <div><dt>Tools</dt><dd>{project.tech.join(' · ')}</dd></div>
                </dl>
                {project.problem && <><h3>Problem</h3><p>{project.problem}</p></>}
                <h3>{project.problem ? 'Solution' : 'Overview'}</h3>
                <p>{project.desc}</p>
              </>
            ) : <p>{project.summary}</p>}
            {(project.github !== '#' || project.link !== '#') && (
              <div className="project-dialog-links">
                {project.github !== '#' && (
                  <a href={project.github} className="portfolio-text-link" target="_blank" rel="noopener noreferrer">
                    Source code <ArrowUpRight aria-hidden="true" size={16} />
                  </a>
                )}
                {project.link !== '#' && (
                  <a href={project.link} className="portfolio-button" target="_blank" rel="noopener noreferrer">
                    Visit website <ArrowUpRight aria-hidden="true" size={16} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

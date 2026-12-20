import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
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
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [index]);

  function browse(step: number) {
    setZoomed(false);
    setIndex(current => (current + step + projects.length) % projects.length);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (canBrowse && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      if (event.target instanceof Element && event.target.closest('.zoomed')) return;
      event.preventDefault();
      // Only the pager, close button and disclosure persist across every entry.
      if (event.target instanceof Element && event.target.closest('a, .zoom-button')) close.current?.focus();
      browse(event.key === 'ArrowRight' ? 1 : -1);
    }
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.target === event.currentTarget || (event.shiftKey ? event.target === first : event.target === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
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
          {canBrowse ? (
            <div className="project-pager" role="group" aria-label="Browse projects">
              <button type="button" aria-label="Previous project" onClick={() => browse(-1)}>
                <ArrowLeft size={19} aria-hidden="true" />
              </button>
              <span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
              <button type="button" aria-label="Next project" onClick={() => browse(1)}>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
          ) : <span>{project.category === 'Works' ? 'Client work' : 'Project'}</span>}
          <div className="viewer-actions">
            {project.image && (
              <button type="button" aria-label="Zoom screenshot" title={zoomed ? 'Fit screenshot' : 'Zoom screenshot'}
                aria-pressed={zoomed} className="zoom-button" onClick={() => setZoomed(value => !value)}>
                {zoomed ? <ZoomOut size={19} aria-hidden="true" /> : <ZoomIn size={19} aria-hidden="true" />}
              </button>
            )}
            <button type="button" ref={close} aria-label="Close dialog" onClick={onClose}>
              <X aria-hidden="true" size={21} />
            </button>
          </div>
        </div>
        <h2 id="project-dialog-title" aria-live="polite" aria-atomic="true">{project.title}</h2>
        <div
          key={project.title}
          className={zoomed ? 'project-visual zoomed' : 'project-visual'}
          role={zoomed ? 'region' : undefined}
          aria-label={zoomed ? 'Zoomed screenshot. Use arrow keys or scroll to pan.' : undefined}
          tabIndex={zoomed ? 0 : undefined}
        >
          <ProjectVisual project={project} />
        </div>
        {!expanded && <p className="portfolio-description project-caption">{project.summary}</p>}
        <h3>
          <button
            type="button"
            className="study-toggle"
            aria-expanded={expanded}
            aria-controls="study-content"
            onClick={() => setExpanded(open => !open)}
          >
            {detailLabel(project)}
            {expanded ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
          </button>
        </h3>
        <div id="study-content" hidden={!expanded}>
          <dl className="study-facts">
            {project.role && <div><dt>Role</dt><dd>{project.role}</dd></div>}
            <div><dt>Tools</dt><dd>{project.tech.join(' · ')}</dd></div>
          </dl>
          {project.problem && <><h4>Problem</h4><p>{project.problem}</p></>}
          <h4>{project.problem ? 'Solution' : 'Overview'}</h4>
          <p>{project.desc}</p>
        </div>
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
    </dialog>
  );
}

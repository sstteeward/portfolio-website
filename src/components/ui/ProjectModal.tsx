import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../../data/projects';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (project && !element.open) {
      element.scrollTop = 0;
      element.showModal();
    } else if (!project && element.open) {
      element.close();
    }
  }, [project]);

  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {project && (
        <div className="project-dialog-content">
          <div className="project-dialog-header">
            <h2 id="project-dialog-title">{project.title}</h2>
            <button type="button" autoFocus aria-label="Close modal" onClick={() => dialog.current?.close()}>
              <X aria-hidden="true" size={22} />
            </button>
          </div>

          {project.image && (
            <img
              src={project.image}
              alt={`Screenshot of ${project.title}`}
              width={project.imageWidth}
              height={project.imageHeight}
            />
          )}
          <h3>About the Project</h3>
          {project.role && <p><strong>{project.role}</strong></p>}
          <p className="portfolio-description">{project.desc}</p>
          <h3>Technologies Used</h3>
          <ul className="work-technologies">
            {project.tech.map(technology => <li key={technology}>{technology}</li>)}
          </ul>
          {(project.github !== '#' || project.link !== '#') && (
            <div className="project-dialog-links">
              {project.github !== '#' && (
                <a href={project.github} className="portfolio-text-link" target="_blank" rel="noopener noreferrer">
                  Source Code <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              )}
              {project.link !== '#' && (
                <a href={project.link} className="portfolio-button" target="_blank" rel="noopener noreferrer">
                  Visit {project.title} <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import type { Project } from '../data/projects';
import ProjectModal from '../components/ui/ProjectModal';
import WorkBreadcrumbs, { type WorkFilter } from '../components/ui/WorkBreadcrumbs';
import ScrollReveal from '../components/react-bits/ScrollReveal';

const categories = ['All', 'Projects', 'Works'] as const;
const projectsByCategory = {
  All: PROJECTS,
  Projects: PROJECTS.filter(project => project.category === 'Projects'),
  Works: PROJECTS.filter(project => project.category === 'Works'),
};

function ProjectPreview({ project }: { project: Project }) {
  return (
    <>
      {project.image && (
        <div className="work-image">
          <img
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            width={project.imageWidth}
            height={project.imageHeight}
            loading="lazy"
          />
        </div>
      )}
      <ul className="work-technologies" aria-label="Technologies Used">
        {project.tech.map(technology => <li key={technology}>{technology}</li>)}
      </ul>
      {project.role && <p><strong>{project.role}</strong></p>}
      <p className="portfolio-description">{project.desc}</p>
      {project.link !== '#' && (
        <a className="portfolio-text-link" href={project.link} target="_blank" rel="noopener noreferrer">
          Visit {project.title} <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      )}
    </>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<WorkFilter>('All');
  const [preview, setPreview] = useState(PROJECTS[0]);
  const [selected, setSelected] = useState<Project | null>(null);
  const visibleProjects = projectsByCategory[filter];

  function showCategory(category: WorkFilter) {
    setSelected(null);
    setFilter(category);
    setPreview(projectsByCategory[category][0]);
  }

  return (
    <div className="work-stage">
      <div className="portfolio-heading">
        <WorkBreadcrumbs filter={filter} onNavigate={showCategory} />
        <ScrollReveal as="h1" id="projects-title">Projects &amp; Works</ScrollReveal>
      </div>
      <div className="work-filters" role="group" aria-label="Filter portfolio" data-reveal="copy">
        {categories.map(category => (
          <button
            key={category}
            type="button"
            aria-pressed={category === filter}
            onClick={() => showCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="work-layout">
        <ol className="work-list">
          {visibleProjects.map((project, index) => (
            <li key={project.title} className="work-item" data-previewed={project === preview}>
              <button
                type="button"
                className="work-row"
                data-reveal="detail"
                style={{ animationDelay: `${(3 + index) * 55}ms` }}
                aria-haspopup="dialog"
                onMouseEnter={() => setPreview(project)}
                onFocus={() => setPreview(project)}
                onClick={event => {
                  event.currentTarget.focus({ preventScroll: true });
                  setSelected(project);
                }}
              >
                <span aria-hidden="true" className="work-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{project.title}</span>
                <ArrowUpRight aria-hidden="true" size={18} />
              </button>
              <div className="work-inline-preview" data-reveal="media"><ProjectPreview project={project} /></div>
            </li>
          ))}
        </ol>

        <div className="work-featured" data-reveal="media">
          {visibleProjects.map(project => (
            <div key={project.title} inert={project !== preview}>
              <ProjectPreview project={project} />
            </div>
          ))}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

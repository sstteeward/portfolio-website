import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, ChevronDown, Expand, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { PROJECTS, type Project } from '../data/projects';
import ProjectModal, { detailLabel } from '../components/ui/ProjectModal';
import ProjectVisual from '../components/ui/ProjectVisual';
import WorkBreadcrumbs, { type WorkFilter } from '../components/ui/WorkBreadcrumbs';
import ScrollReveal from '../components/react-bits/ScrollReveal';

const categories = ['All', 'Projects', 'Works'] as const;
const tools = [...new Set(PROJECTS.flatMap(project => project.tech))].sort();
type Viewer = { project: Project; expanded: boolean };

function PreviewImage({ project, open }: { project: Project; open: (button: HTMLButtonElement) => void }) {
  return (
    <div className="preview-media">
      <ProjectVisual project={project} />
      <button
        type="button"
        aria-label={`Open preview of ${project.title}`}
        title="Open project preview"
        aria-haspopup="dialog"
        onClick={event => open(event.currentTarget)}
      >
        <Expand size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<WorkFilter>('All');
  const [tool, setTool] = useState('');
  const [preview, setPreview] = useState(PROJECTS[0]);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const filters = useRef<HTMLDivElement>(null);
  const matches = PROJECTS.filter(project => !tool || project.tech.includes(tool));
  const forCategory = (category: WorkFilter) => matches.filter(project => category === 'All' || project.category === category);
  const visibleProjects = forCategory(filter);
  const current = visibleProjects.includes(preview) ? preview : visibleProjects[0];
  const filtered = !!tool || filter !== 'All';

  function changeFilters(category: WorkFilter, technology: string) {
    setFilter(category);
    setTool(technology);
    const panel = filters.current?.closest('.portfolio-panel');
    const heading = panel?.querySelector<HTMLElement>('.portfolio-heading');
    if (panel && heading) panel.scrollTop = Math.min(panel.scrollTop, heading.offsetTop + heading.offsetHeight);
  }

  function resetFilters() {
    changeFilters('All', '');
    filters.current?.querySelector('button')?.focus({ preventScroll: true });
  }

  function openViewer(button: HTMLButtonElement, project: Project, expanded: boolean) {
    button.focus({ preventScroll: true });
    setPreview(project);
    setViewer({ project, expanded });
  }

  function movePreview(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const destination = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: visibleProjects.length - 1,
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    const buttons = event.currentTarget.closest('ol')?.querySelectorAll<HTMLButtonElement>('.work-picker');
    buttons?.[destination]?.focus();
  }

  return (
    <div className="work-stage">
      <div className="portfolio-heading">
        <WorkBreadcrumbs filter={filter} onNavigate={() => changeFilters('All', '')} />
        <ScrollReveal as="h1" id="projects-title">Projects <em>&amp; Works</em></ScrollReveal>
      </div>
      <div className="project-filters" ref={filters}>
        <div className="category-options" role="group" aria-label="Filter portfolio">
          {categories.map(category => (
            <button
              key={category}
              type="button"
              aria-pressed={category === filter}
              onClick={() => changeFilters(category, tool)}
            >
              {category} <span aria-hidden="true">{forCategory(category).length}</span>
            </button>
          ))}
        </div>
        <div className="filter-tools">
          <div className="tool-select">
            <SlidersHorizontal size={16} aria-hidden="true" />
            <select aria-label="Filter by tool" value={tool} onChange={event => changeFilters(filter, event.target.value)}>
              <option value="">All tools</option>
              {tools.map(item => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
          {filtered && (
            <button type="button" className="filter-reset" aria-label="Reset filters" onClick={resetFilters}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          )}
        </div>
        <span className="sr-only" role="status" aria-atomic="true">
          {visibleProjects.length} {visibleProjects.length === 1 ? 'entry' : 'entries'} shown in {filter}{tool && ` using ${tool}`}.
        </span>
      </div>

      {!current ? (
        <div className="filter-empty">
          <h2>No {filter.toLowerCase()} use {tool}.</h2>
          <button className="portfolio-text-link" type="button" onClick={resetFilters}>Show all entries</button>
        </div>
      ) : (
        <div className="work-layout">
          <ol className="work-list" aria-label="Filtered portfolio">
            {visibleProjects.map((project, index) => (
              <li
                key={project.title}
                className="work-item"
                data-previewed={project === current}
                style={{ animationDelay: `${index < 5 ? index * 20 : 0}ms` }}
                onPointerMove={event => {
                  if (event.pointerType === 'mouse' && current !== project) setPreview(project);
                }}
                onFocus={() => setPreview(project)}
              >
                <div className="work-inline-preview">
                  <PreviewImage project={project} open={button => openViewer(button, project, false)} />
                </div>
                <div className="work-info">
                  <h2>{project.title}</h2>
                  <p className="work-meta">
                    {project.role && <><strong>{project.role}</strong> · </>}{project.tech.join(', ')}
                  </p>
                  <p id={`work-summary-${index}`} className="work-summary">{project.summary}</p>
                  <button
                    className="work-picker"
                    type="button"
                    aria-label={`Preview ${project.title}`}
                    aria-pressed={current === project}
                    aria-controls="project-preview"
                    aria-describedby={`work-summary-${index}`}
                    onKeyDown={event => movePreview(event, index)}
                    onClick={() => setPreview(project)}
                  />
                </div>
                <div className="work-actions">
                  <button
                    type="button"
                    className="work-row"
                    aria-label={`${detailLabel(project)} for ${project.title}`}
                    aria-haspopup="dialog"
                    onClick={event => openViewer(event.currentTarget, project, true)}
                  >
                    {detailLabel(project)} <Plus size={16} aria-hidden="true" />
                  </button>
                  {project.link !== '#' && (
                    <a
                      href={project.link}
                      aria-label={`Visit website for ${project.title} (new tab)`}
                      title="Visit website in a new tab"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Visit website</span> <ArrowUpRight size={19} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <aside className="work-featured" id="project-preview" aria-label="Project preview">
            <PreviewImage project={current} open={button => openViewer(button, current, false)} />
            <div className="preview-captions">
              {visibleProjects.map(project => (
                <div key={project.title} inert={project !== current}>
                  <h2>{project.title}</h2>
                  <p className="portfolio-description">{project.summary}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {viewer && (
        <ProjectModal
          projects={visibleProjects}
          initialProject={viewer.project}
          initiallyExpanded={viewer.expanded}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
}

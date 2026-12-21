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

function categoryName(category: WorkFilter) {
  return category === 'Works' ? 'Client work' : category;
}

function PreviewLabel() {
  return (
    <span className="preview-label" aria-hidden="true">
      <Expand size={16} /> Preview
    </span>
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
    const first = PROJECTS.find(project => (category === 'All' || project.category === category)
      && (!technology || project.tech.includes(technology)));
    if (first) setPreview(first);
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
    const next = buttons?.[(destination + visibleProjects.length) % visibleProjects.length];
    next?.focus({ preventScroll: true });
    next?.closest('li')?.scrollIntoView({ block: 'nearest' });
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
              {categoryName(category)} <span>{forCategory(category).length}</span>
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
          <button type="button" className="filter-reset" aria-label="Reset filters" disabled={!filtered} onClick={resetFilters}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>
        <span className="sr-only" role="status" aria-atomic="true">
          {visibleProjects.length} {visibleProjects.length === 1 ? 'entry' : 'entries'} shown in {categoryName(filter)}{tool && ` using ${tool}`}.
        </span>
      </div>

      {!current ? (
        <div className="filter-empty">
          <h2>No matches for {tool} in {categoryName(filter).toLowerCase()}.</h2>
          <button className="portfolio-text-link" type="button" onClick={resetFilters}>Show all entries</button>
        </div>
      ) : (
        <div className="work-layout">
          <ol className="work-list" aria-label="Filtered portfolio" aria-describedby="preview-help">
            {visibleProjects.map((project, index) => (
              <li
                key={project.title}
                className="work-item"
                data-previewed={project === current}
                onPointerMove={event => {
                  if (event.pointerType === 'mouse' && current !== project) setPreview(project);
                }}
                onFocus={() => setPreview(project)}
              >
                <div className="work-inline-preview" aria-hidden="true">
                  <ProjectVisual project={project} />
                  <PreviewLabel />
                </div>
                <span className="work-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div className="work-info">
                  <h2>
                    <button
                      className="work-picker"
                      type="button"
                      aria-label={`Open preview of ${project.title}`}
                      aria-haspopup="dialog"
                      aria-describedby={`work-summary-${index}`}
                      onKeyDown={event => movePreview(event, index)}
                      onClick={event => openViewer(event.currentTarget, project, false)}
                    >
                      {project.title}
                    </button>
                  </h2>
                  <p className="work-meta">
                    {project.role && <><strong>{project.role}</strong> · </>}{project.tech.join(', ')}
                  </p>
                  <p id={`work-summary-${index}`} className="work-summary">{project.summary}</p>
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

          <aside className="work-featured" aria-label="Project preview">
            <button className="preview-media" type="button" aria-haspopup="dialog"
              aria-label={`Enlarge preview of ${current.title}`}
              onClick={event => openViewer(event.currentTarget, current, false)}>
              <ProjectVisual key={current.title} project={current} />
              <PreviewLabel />
            </button>
            <div className="preview-captions">
              {visibleProjects.map(project => (
                <div key={project.title} inert={project !== current}>
                  <h2>{project.title}</h2>
                  <p className="portfolio-description">{project.summary}</p>
                </div>
              ))}
            </div>
            <p id="preview-help">Hover or use <kbd>↑</kbd> <kbd>↓</kbd> on a title to preview. Select it to open.</p>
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

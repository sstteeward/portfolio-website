import { ChevronRight } from 'lucide-react';
import type { Project } from '../../data/projects';

export type WorkFilter = 'All' | Project['category'];

interface WorkBreadcrumbsProps {
  filter: WorkFilter;
  onNavigate: (filter: WorkFilter) => void;
}

export default function WorkBreadcrumbs({ filter, onNavigate }: WorkBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="work-breadcrumbs" data-reveal="eyebrow">
      <a href="/">Home</a>
      <ChevronRight size={13} aria-hidden="true" />
      {filter === 'All' ? (
        <span aria-current="page">Portfolio</span>
      ) : (
        <>
          <a href="/projects" onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onNavigate('All');
          }}>Portfolio</a>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{filter === 'Works' ? 'Client work' : filter}</span>
        </>
      )}
    </nav>
  );
}

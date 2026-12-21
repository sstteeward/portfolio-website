import { Images, Search } from 'lucide-react';
import type { Project } from '../../data/projects';

export default function ProjectVisual({ project }: { project: Project }) {
  return (
    <span className="work-image">
      {project.image ? (
        <img
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          width={project.imageWidth}
          height={project.imageHeight}
          decoding="async"
          loading="lazy"
        />
      ) : (
        <span className="snap-art" role="img" aria-label="SnapSort illustration of searchable, stacked screenshots">
          <span className="snap-stack" aria-hidden="true">
            <Images strokeWidth={1.25} />
            <Search strokeWidth={2} />
          </span>
          <span>Snap<em>Sort</em></span>
        </span>
      )}
    </span>
  );
}

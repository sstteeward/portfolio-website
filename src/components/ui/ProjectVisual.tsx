import { Images, Search } from 'lucide-react';
import type { Project } from '../../data/projects';

export default function ProjectVisual({ project }: { project: Project }) {
  return (
    <div className="work-image">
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
        <div className="snap-art" role="img" aria-label="SnapSort illustration of searchable, stacked screenshots">
          <div className="snap-stack" aria-hidden="true">
            <Images strokeWidth={1.25} />
            <Search strokeWidth={2} />
          </div>
          <span>Snap<em>Sort</em></span>
        </div>
      )}
    </div>
  );
}

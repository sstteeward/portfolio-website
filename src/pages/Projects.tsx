import { useState } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { motion } from 'motion/react';
import { PROJECTS } from '../data/projects';
import type { Project } from '../data/projects';
import ProjectModal from '../components/ui/ProjectModal';
import ScrollReveal from '../components/react-bits/ScrollReveal';
import { useReducedMotion } from '../hooks/useReducedMotion';

function ProjectPreview({ project }: { project: Project }) {
  return (
    <>
      <div className="work-image">
        {project.image ? <img src={project.image} alt={`${project.title} preview`} loading="lazy" /> : <Code2 aria-hidden="true" />}
      </div>
      <ul className="work-technologies" aria-label="Technologies Used">
        {project.tech.map(technology => <li key={technology}>{technology}</li>)}
      </ul>
      <p className="portfolio-description">{project.desc}</p>
    </>
  );
}

export default function Projects() {
  const [preview, setPreview] = useState(PROJECTS[0]);
  const [selected, setSelected] = useState<Project | null>(null);
  const reduced = useReducedMotion();

  return (
    <div className="work-stage">
      <div className="portfolio-heading">
        <p className="portfolio-eyebrow" data-reveal="eyebrow">Portfolio</p>
        <ScrollReveal as="h2" id="projects-title">Selected Works</ScrollReveal>
        <ScrollReveal>A showcase of things I've built. From web apps to interactive UI designs.</ScrollReveal>
      </div>

      <div className="work-layout">
        <ol className="work-list">
          {PROJECTS.map((project, index) => (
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
          <motion.div
            key={preview.title}
            initial={reduced ? false : { opacity: 0.65, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.18, ease: 'easeOut' }}
          >
            <ProjectPreview project={preview} />
          </motion.div>
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

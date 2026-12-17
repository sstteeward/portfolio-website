import ScrollReveal from '../components/react-bits/ScrollReveal';
import { CERTIFICATIONS } from '../data/certifications';
import { EDUCATION } from '../data/education';
import { EXPERIENCE } from '../data/experience';
import { TECH_STACK } from '../data/techStack';
import { pathForAnchor } from '../site';

const sections = [
  { id: 'education', label: 'Academic History', content: AcademicHistory },
  { id: 'skills-experience', label: 'Work History', content: WorkHistory },
  { id: 'certifications', label: 'Certifications & Credentials', content: Credentials },
  { id: 'tech-stack', label: 'Tech Stack', content: TechStack },
];

export const aboutAnchors = sections.map(section => section.id);

export default function AboutStage({ anchor }: { anchor: string }) {
  const current = sections.find(section => section.id === anchor) ?? sections[0];
  const Content = current.content;

  return (
    <div className="about-stage">
      <div className="portfolio-heading">
        <ScrollReveal as="h1" id="about-title">About Me</ScrollReveal>
      </div>
      <nav className="work-filters about-sections" aria-label="About sections">
        {sections.map(section => (
          <a
            key={section.id}
            href={pathForAnchor(section.id)}
            aria-current={current === section ? 'location' : undefined}
          >
            {section.label}
          </a>
        ))}
      </nav>
      <h3 className="sr-only">{current.label}</h3>
      <Content />
    </div>
  );
}

function WorkHistory() {
  return (
    <ul className="about-records">
      {EXPERIENCE.map(item => (
        <li key={item.role}>
          <p className="portfolio-meta">{item.date}</p>
          <h4>{item.role}</h4>
          <p>{item.company} · {item.location}</p>
          <ul>
            {item.description.map(description => <li key={description}>{description}</li>)}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function TechStack() {
  return (
    <div className="about-stack">
      {TECH_STACK.map(category => (
        <div key={category.title}>
          <h4>{category.title}</h4>
          <ul className="about-tech-list">
            {category.items.map(item => (
              <li key={item.name}>
                <span>{item.name}</span>
                {item.yearsOfExperience && <small>{item.yearsOfExperience}</small>}
                {item.proficiency !== undefined && (
                  <meter min={0} max={100} value={item.proficiency} aria-label={`${item.name} proficiency`} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function AcademicHistory() {
  return (
    <ul className="about-records">
      {EDUCATION.map(item => (
        <li key={item.program}>
          {item.years && <p className="portfolio-meta">{item.years}</p>}
          <h4>{item.school}</h4>
          <p>{item.program}</p>
          <p className="portfolio-meta">
            {item.status === 'current' ? item.statusLabel.replace('\uFFFD', '·') : 'Graduated'}
          </p>
        </li>
      ))}
    </ul>
  );
}

function Credentials() {
  return (
    <ul className="about-records">
      {CERTIFICATIONS.map(group => (
        <li key={group.category}>
          <h4>{group.category}</h4>
          <ul className="about-certificates">
            {group.items.map(item => (
              <li key={item.title}>
                {item.title}{item.issuer && <span className="portfolio-meta"> {item.issuer}</span>}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

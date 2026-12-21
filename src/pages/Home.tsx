import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowUpRight, BookOpen, MapPin, Minus, Plus, Search, X } from 'lucide-react';
import ScrollReveal from '../components/react-bits/ScrollReveal';
import ProjectModal from '../components/ui/ProjectModal';
import { CERTIFICATIONS } from '../data/certifications';
import { EDUCATION } from '../data/education';
import { EXPERIENCE } from '../data/experience';
import { PROJECTS, type Project } from '../data/projects';
import { TECH_STACK } from '../data/techStack';
import { pathForAnchor } from '../site';

const sections = [
  { id: 'education', label: 'Education', content: AcademicHistory },
  { id: 'skills-experience', label: 'Work History', content: WorkHistory },
  { id: 'certifications', label: 'Certifications', content: Credentials },
  { id: 'tech-stack', label: 'Tech Stack', content: TechStack },
];

export const aboutAnchors = sections.map(section => section.id);

function moveSection(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: sections.length - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const links = event.currentTarget.closest('nav')?.querySelectorAll('a');
  if (links) links[(next + links.length) % links.length].focus();
}

function examplesFor(tool: string) {
  return PROJECTS.filter(project => project.tech.includes(tool));
}

export default function AboutStage({ anchor }: { anchor: string }) {
  const current = sections.find(section => section.id === anchor) ?? sections[0];
  const Content = current.content;
  const [examples, setExamples] = useState<Project[] | null>(null);

  function toolLink(tool: string) {
    const projects = examplesFor(tool);
    if (!projects.length) return tool;
    return (
      <button type="button" className="about-tool" aria-haspopup="dialog"
        aria-label={`${tool} project examples`} title={`See work using ${tool}`}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setExamples(projects);
        }}>
        {tool}
      </button>
    );
  }

  return (
    <div className="about-stage">
      <div className="about-profile portfolio-heading">
        <p className="portfolio-eyebrow">Steward S. Humiwat</p>
        <ScrollReveal as="h1" id="about-title">About <em>me</em></ScrollReveal>
        <p className="portfolio-description">
          I’m a web and mobile developer studying Information Technology at Asian College in Dumaguete City.
        </p>
        <p className="portfolio-description">
          At Sites at Scale, I managed client websites in {toolLink('WordPress')} and {toolLink('Webflow')}. I also build apps with {toolLink('React')} and {toolLink('React Native')} and explore AI-powered automation.
        </p>
        <p className="intro-location"><MapPin size={17} aria-hidden="true" /> Bacong, Philippines</p>
        <a className="portfolio-text-link" href={pathForAnchor('contact')}>
          Get in touch <ArrowUpRight aria-hidden="true" size={17} />
        </a>
      </div>
      <div className="about-history">
        <nav className="work-filters about-sections" aria-label="About sections">
          {sections.map((section, index) => (
            <a
              key={section.id}
              href={pathForAnchor(section.id)}
              onKeyDown={event => moveSection(event, index)}
              aria-current={current === section ? 'location' : undefined}
            >
              {section.label}
            </a>
          ))}
        </nav>
        <div key={current.id} className="about-section" data-reveal="detail">
          <h2 className="sr-only">{current.label}</h2>
          <Content onExamples={setExamples} />
        </div>
      </div>
      {examples && <ProjectModal projects={examples} initialProject={examples[0]} onClose={() => setExamples(null)} />}
    </div>
  );
}

interface RecordEntry {
  title: string;
  meta: string;
  details: ReactNode;
}

function Timeline({ entries }: { entries: RecordEntry[] }) {
  const [expanded, setExpanded] = useState([0]);
  const allOpen = expanded.length === entries.length;

  return (
    <>
      <div className="record-controls">
        <span>{expanded.length} of {entries.length} expanded</span>
        <button type="button" onClick={() => setExpanded(allOpen ? [] : entries.map((_, index) => index))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <ul className="about-records">
        {entries.map(({ title, meta, details }, index) => {
          const open = expanded.includes(index);
          return (
            <li key={title} data-open={open}>
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`record-${index}`}
                  onClick={() => setExpanded(previous => previous.includes(index)
                    ? previous.filter(value => value !== index)
                    : [...previous, index])}
                >
                  <span><span className="portfolio-meta">{meta}</span>{title}</span>
                  {open ? <Minus size={19} aria-hidden="true" /> : <Plus size={19} aria-hidden="true" />}
                </button>
              </h3>
              <div id={`record-${index}`} hidden={!open}>
                {open && <div className="record-content">{details}</div>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function WorkHistory() {
  return <Timeline entries={EXPERIENCE.map(item => ({
    title: item.role,
    meta: `${item.date} · ${item.company}`,
    details: <>
      <p>{item.location}</p>
      <ul>{item.description.map(line => <li key={line}>{line}</li>)}</ul>
    </>,
  }))} />;
}

function AcademicHistory() {
  return <Timeline entries={EDUCATION.map(item => ({
    title: item.program,
    meta: item.years,
    details: <>
      <p>{item.school}</p>
      <p className="study-status">{item.status === 'current' ? item.statusLabel : 'Graduated'}</p>
    </>,
  }))} />;
}

function Credentials() {
  return <Timeline entries={CERTIFICATIONS.map(group => ({
    title: group.category,
    meta: `${group.items.length} certificates`,
    details: (
      <ul className="about-certificates">
        {group.items.map(item => (
          <li key={item.title}>
            {item.title}{item.issuer && <span className="portfolio-meta"> {item.issuer}</span>}
          </li>
        ))}
      </ul>
    ),
  }))} />;
}

// Link skills only to projects whose documented stack explicitly lists that tool.
const skillGroups = TECH_STACK.map(group => ({
  ...group,
  items: group.items.map(item => ({
    ...item,
    examples: examplesFor(item.name),
  })),
}));

function TechStack({ onExamples }: { onExamples: (projects: Project[]) => void }) {
  const [query, setQuery] = useState('');
  const [withExamples, setWithExamples] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const groups = skillGroups.map(group => ({
    ...group,
    items: group.items.filter(item => (!withExamples || item.examples.length > 0)
      && `${group.title} ${item.name}`.toLowerCase().includes(term)),
  })).filter(group => group.items.length);
  const count = groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <>
      <div className="skill-controls">
        <div className="skill-search">
          <Search size={18} aria-hidden="true" />
          <input
            ref={search}
            type="search"
            aria-label="Search skills or categories"
            placeholder="Search skills or categories"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => { setQuery(''); search.current?.focus(); }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        <label>
          <input type="checkbox" checked={withExamples} onChange={event => setWithExamples(event.target.checked)} />
          With project examples
        </label>
        <span role="status" aria-atomic="true">{count} {count === 1 ? 'skill' : 'skills'}</span>
      </div>
      {!count && (
        <div className="filter-empty">
          <h2>No matching skills</h2>
          <button type="button" className="portfolio-text-link" onClick={() => {
            setQuery('');
            setWithExamples(false);
            search.current?.focus();
          }}>Show all skills</button>
        </div>
      )}
      <div className="about-stack">
        {groups.map(group => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul className="about-tech-list">
              {group.items.map(item => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  {item.yearsOfExperience && <small>{item.yearsOfExperience}</small>}
                  {item.proficiency !== undefined && (
                    <meter min={0} max={100} value={item.proficiency} aria-label={`${item.name} proficiency`} />
                  )}
                  {item.examples.length > 0 && (
                    <button
                      type="button"
                      className="skill-examples"
                      aria-label={`${item.examples.length} ${item.examples.length === 1 ? 'example' : 'examples'} using ${item.name}`}
                      aria-haspopup="dialog"
                      onClick={event => {
                        event.currentTarget.focus({ preventScroll: true });
                        onExamples(item.examples);
                      }}
                    >
                      <BookOpen size={16} aria-hidden="true" />
                      {item.examples.length} {item.examples.length === 1 ? 'example' : 'examples'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

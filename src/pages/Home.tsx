import { ArrowDown } from 'lucide-react';
import ScrollReveal from '../components/react-bits/ScrollReveal';
import { ACHIEVEMENTS } from '../data/achievements';
import { CERTIFICATIONS } from '../data/certifications';
import { EDUCATION } from '../data/education';
import { EXPERIENCE } from '../data/experience';
import { TECH_STACK } from '../data/techStack';

export default function AboutStage() {
  return (
    <div className="about-stage">
      <div className="portfolio-heading">
        <p className="portfolio-eyebrow" data-reveal="eyebrow">About Me</p>
        <ScrollReveal as="h2" id="about-title">Who I Am</ScrollReveal>
        <ScrollReveal>Get to know the person behind the code.</ScrollReveal>
        <nav className="portfolio-inline-nav" aria-label="About sections">
          <a href="#skills-experience" className="portfolio-text-link">
            Skills &amp; Experience <ArrowDown aria-hidden="true" size={15} />
          </a>
          <a href="#education" className="portfolio-text-link">
            Education <ArrowDown aria-hidden="true" size={15} />
          </a>
        </nav>
      </div>

      <div className="about-overview">
        <div className="about-bio" data-reveal="detail">
          <p>
            I'm <strong>Steward S. Humiwat</strong>, a web developer studying Information Technology at Asian College of Science and Technology in Dumaguete City.
          </p>
          <p>
            At <strong>Sites at Scale</strong>, I went from intern to full-time junior web developer managing WordPress and Webflow sites. My projects include an internship monitoring platform for my college and SnapSort, a mobile screenshot organizer.
          </p>
          <p>
            At <strong>Outlier AI</strong>, I piloted browser trajectories for the Bubble Tea project. At Remotasks, I annotated data for the OD5 and Traffic Sign projects. I'm also interested in workflow automation.
          </p>
        </div>

        <section className="about-milestones" data-reveal="media">
          <p className="portfolio-eyebrow">Milestones</p>
          <h3>Achievements in Numbers</h3>
          <p className="portfolio-description">Quantifying my journey as a developer so far.</p>
          <ul className="about-metrics">
            {ACHIEVEMENTS.map(item => (
              <li key={item.label}>
                <strong>{item.value}{item.suffix}</strong>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="portfolio-subsection" id="skills-experience" tabIndex={-1}>
        <div className="portfolio-heading portfolio-heading-secondary">
          <p className="portfolio-eyebrow">What I Know</p>
          <h3>Skills &amp; Experience</h3>
          <p>Technologies I work with and the professional experiences that have shaped my career.</p>
        </div>
        <div className="about-columns">
          <div>
            <h4 className="about-group-title">Tech Stack</h4>
            <div className="about-stack">
              {TECH_STACK.map(category => (
                <div key={category.title}>
                  <h5>{category.title}</h5>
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
          </div>
          <div>
            <h4 className="about-group-title">Work History</h4>
            <ul className="about-records">
              {EXPERIENCE.map(item => (
                <li key={item.role}>
                  <p className="portfolio-meta">{item.date}</p>
                  <h5>{item.role}</h5>
                  <p>{item.company} · {item.location}</p>
                  <ul>
                    {item.description.map(description => <li key={description}>{description}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="portfolio-subsection" id="education" tabIndex={-1}>
        <div className="portfolio-heading portfolio-heading-secondary">
          <p className="portfolio-eyebrow">Education &amp; Credentials</p>
          <h3>Academic Background &amp; Certifications</h3>
          <p>My formal education in Information Technology along with my professional certifications and achievements.</p>
        </div>
        <div className="about-columns">
          <div>
            <h4 className="about-group-title">Academic History</h4>
            <ul className="about-records">
              {EDUCATION.map(item => (
                <li key={item.program}>
                  {item.years && <p className="portfolio-meta">{item.years}</p>}
                  <h5>{item.school}</h5>
                  <p>{item.program}</p>
                  <p className="portfolio-meta">
                    {item.status === 'current' ? item.statusLabel.replace('\uFFFD', '·') : 'Graduated'}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="about-group-title">Certifications &amp; Credentials</h4>
            <ul className="about-records">
              {CERTIFICATIONS.map(group => (
                <li key={group.category}>
                  <h5>{group.category}</h5>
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
          </div>
        </div>
      </section>
    </div>
  );
}
